"""Stage supplied art in a review atlas. Accept only locked ID and role bindings."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile

from PIL import Image

from art_inventory import MOUNTAIN_FAMILIES, read_json

GUTTER = 4
ATLAS_SIZE = 2048


def integer_tuple(value, size, label):
    if not isinstance(value, list) or len(value) != size or any(type(v) is not int for v in value):
        raise ValueError(f"{label} must contain {size} integers")
    return value


def source_image(directory, entry):
    path = (directory / entry["file"]).resolve(strict=True)
    if not path.is_relative_to(directory):
        raise ValueError(f"Sprite outside the input directory: {entry['file']}")
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    if entry.get("sha256") != digest:
        raise ValueError(f"Source SHA-256 differs: {entry['file']}")
    with Image.open(path) as raw:
        if raw.format not in ("PNG", "WEBP") or getattr(raw, "n_frames", 1) != 1:
            raise ValueError("Supply individual PNG/WebP sprites or specify sheet cells in rect")
        rgba = raw.convert("RGBA")
    x, y, w, h = integer_tuple(entry.get("rect", [0, 0, *rgba.size]), 4, "rect")
    if min(x, y) < 0 or min(w, h) < 1 or x + w > rgba.width or y + h > rgba.height:
        raise ValueError(f"Sheet rect outside {path.name}")
    cell = rgba.crop((x, y, x + w, y + h))
    return cell, digest, [x, y, w, h]


def normalize(image, entry, canvas_size, canvas_anchor):
    ax, ay = integer_tuple(entry["anchor"], 2, "anchor")
    if not (0 <= ax <= image.width and 0 <= ay <= image.height):
        raise ValueError(f'Anchor outside {entry["key"]}')
    alpha = image.getchannel("A")
    bbox = alpha.getbbox()
    if not bbox or alpha.getextrema()[0] != 0:
        raise ValueError(f'{entry["key"]} requires a nonempty sprite with transparency')
    x0, y0, x1, y1 = bbox
    x, y = canvas_anchor[0] + x0 - ax, canvas_anchor[1] + y0 - ay
    if min(x, y) < 0 or x + x1 - x0 > canvas_size[0] or y + y1 - y0 > canvas_size[1]:
        raise ValueError(f'{entry["key"]} exceeds the normalized canvas at its authored anchor')
    canvas = Image.new("RGBA", tuple(canvas_size))
    canvas.paste(image.crop(bbox), (x, y))
    return canvas, list(bbox)


def stage(manifest_file, output):
    spec = json.loads(manifest_file.read_text())
    atlas_name = spec["atlas"]
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,48}", atlas_name):
        raise ValueError("Invalid atlas name")
    if output.exists():
        raise FileExistsError(output)
    registry = read_json("docs/visual-u16/MASTER_ASSET_REGISTRY.json")
    registry_by_key = {row["key"]: row for row in registry["rows"]}
    size = integer_tuple(spec["canvas"], 2, "canvas")
    anchor = integer_tuple(spec["canvasAnchor"], 2, "canvasAnchor")
    if any(n < 1 or n + 2 * GUTTER > ATLAS_SIZE for n in size) or any(not 0 <= a <= n for a, n in zip(anchor, size)):
        raise ValueError("Canvas size or anchor outside the atlas contract")
    entries = spec["entries"]
    if not entries:
        raise ValueError("No sprites supplied")
    world = atlas_name == "WORLD03-R3"
    family_keys = set()
    family_pixels = set()
    keys = set()
    prepared = []
    for entry in entries:
        key, role = entry["key"], entry["role"]
        row = registry_by_key.get(key)
        if not row or row.get("hold") or role not in row["roles"] or (key, role) in keys:
            raise ValueError(f"Unknown, held, duplicate, or incompatible binding {key} / {role}")
        keys.add((key, role))
        if not str(entry.get("provenance", "")).strip():
            raise ValueError(f"Missing provenance for {key}")
        if world:
            family = row["name"]
            if row["namespace"] != "MOUNTAIN" or role != "world" or family not in MOUNTAIN_FAMILIES or family in family_keys:
                raise ValueError(f"Expected one world sprite per exact Tiên Sơn family: {key}")
            family_keys.add(family)
        source, digest, rect = source_image(manifest_file.parent, entry)
        normalized, bbox = normalize(source, entry, size, anchor)
        if world:
            crop = source.crop(bbox)
            fingerprint = (crop.size, hashlib.sha256(crop.tobytes()).digest())
            if fingerprint in family_pixels:
                raise ValueError(f"Identical sprite reused for WORLD03 family {row['name']}")
            family_pixels.add(fingerprint)
        prepared.append((normalized, {
            "key": key, "role": role, "sourceRect": rect, "sourceSha256": digest,
            "sourceAnchor": entry["anchor"], "alphaBounds": bbox, "anchor": anchor,
            "footprint": row.get("footprint"), "provenance": entry["provenance"],
            "appliesTo": [item["key"] for item in registry["rows"]
                          if item["namespace"] == "MOUNTAIN" and item["name"] == row["name"]] if world else [key],
        }))
    if world and family_keys != set(MOUNTAIN_FAMILIES):
        raise ValueError(f"Missing WORLD03 families: {', '.join(sorted(set(MOUNTAIN_FAMILIES) - family_keys))}")

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as workspace:
        folder = Path(workspace) / "payload"
        folder.mkdir()
        atlas_pages = []
        stride_x, stride_y = (n + 2 * GUTTER for n in size)
        cols, rows = ATLAS_SIZE // stride_x, ATLAS_SIZE // stride_y
        for start in range(0, len(prepared), cols * rows):
            batch = prepared[start:start + cols * rows]
            page = Image.new("RGBA", (cols * stride_x, ((len(batch) + cols - 1) // cols) * stride_y))
            filename = f"{atlas_name}-{len(atlas_pages) + 1:02}.png"
            for i, (sprite, metadata) in enumerate(batch):
                x, y = (i % cols) * stride_x + GUTTER, (i // cols) * stride_y + GUTTER
                page.paste(sprite, (x, y))
                sprite_file = f"sprite-{start + i + 1:04}.webp"
                sprite.save(folder / sprite_file, lossless=True, exact=True)
                metadata.update({"file": sprite_file, "atlas": filename, "atlasRect": [x, y, *size]})
            page.save(folder / filename)
            atlas_pages.append({"path": filename, "size": list(page.size),
                                "sha256": hashlib.sha256((folder / filename).read_bytes()).hexdigest()})
        result = {"schema": 1, "atlas": atlas_name, "state": "PENDING_OWNER_APPROVAL",
                  "canvas": size, "atlases": atlas_pages, "entries": [row for _, row in prepared]}
        (folder / "manifest.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
        folder.rename(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    stage(args.manifest.resolve(), args.output.resolve())
