"""Reconcile the frozen Studio IDs against local source, without editing the registry."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
from xml.etree import ElementTree

STUDIO = Path(__file__).resolve().parent
GAME = STUDIO.parents[1]
MOUNTAIN_FAMILIES = {
    "Tiên Sơn": 100, "Linh Dực Tiên Đảo": 124, "Linh Thạch Tịnh Đài": 105,
    "Vô Danh Yêu Trủng": 96, "Thế Ngoại Huyễn Cảnh": 91, "Tiên Linh Bí Động": 108,
}


def read_json(relative):
    return json.loads((GAME / relative).read_text())


def json_export(file, symbol):
    source = (GAME / file).read_text()
    match = re.search(rf"^export const {symbol}\s*=\s*(.+);\s*$", source, re.M)
    if not match:
        raise ValueError(f"Missing JSON export {file}:{symbol}")
    return json.loads(match[1])


def source_ids():
    d02 = read_json("docs/D02_TROOP_DESIGN_BASELINE.json")
    d04 = read_json("docs/D04_08_R7_ITEM_ACCESS_LEGACY_FINALIZATION.json")
    d05 = read_json("docs/D05_02_BUILDING_TECH_LEVELS_FINAL.json")
    d07 = read_json("docs/D07_01_QUEST_PER_ID_DESIGN.json")
    trees = json_export("src/combat/artifact-evolution-data.js", "ARTIFACT_TREES")
    world_file = "src/d06-world-data.js"
    world = {
        group: json_export(world_file, "D06_" + group)
        for group in ("CAPITAL", "CITIES", "MOUNTAINS", "STRONGPOINTS", "FIELDS", "LAND_ROWS")
    }
    groups = {
        "HERO": d02["heroes"], "TROOP": d02["troops"], "ITEM": d04["records"],
        "LEGACY_MOUNTAIN": d04["legacy"], "BUILDING": d05["buildings"],
        "TECH": d05["technologies"], "QUEST": d07["rows"], "ARTIFACT": trees,
        "CITY": world["CITIES"], "MOUNTAIN": world["MOUNTAINS"],
        "STRONGPOINT": world["STRONGPOINTS"], "FIELD": world["FIELDS"],
        "ARTIFACT_NODE": [
            {"id": f'{tree["id"]}/{branch["key"]}/{node["tier"]}'}
            for tree in trees for branch in tree["branches"] for node in branch["nodes"]
        ],
        "LAND_LEVEL": [{"id": row["level"]} for row in world["LAND_ROWS"]],
    }
    # The authored skill block is JS, so read its literal IDs without evaluating it.
    catalog = (GAME / "src/catalog.js").read_text()
    skill_block = catalog.split("export const HERO_SKILLS", 1)[1].split("export const ", 1)[0]
    groups["SKILL"] = [{"id": value} for value in sorted(set(re.findall(r"['\"](skill-[\w-]+)['\"]", skill_block)))]
    return groups, world


def audit():
    registry = read_json("docs/visual-u16/MASTER_ASSET_REGISTRY.json")
    mockups = read_json("docs/visual-u16/MOCKUP_CATALOGUE.json")["rows"]
    groups, world = source_ids()
    expected = {key: {str(x["id"]) for x in values} for key, values in groups.items()}
    footprints = {
        (key, str(row["id"])): row["design"]
        for key, group in (("CITY", "CITIES"), ("MOUNTAIN", "MOUNTAINS"),
                           ("STRONGPOINT", "STRONGPOINTS"), ("FIELD", "FIELDS"))
        for row in world[group]
    }
    snapshot = read_json("docs/art-production/art03-world-map-studio/D06_ART03_WORLD_SNAPSHOT.json")
    observed_families = Counter(x["name"] for x in world["MOUNTAINS"])
    snapshot_mismatches = []
    for group in ("CITIES", "MOUNTAINS", "STRONGPOINTS", "FIELDS"):
        rows = [[x["id"], x["name"], *(x["design"][k] for k in ("x", "y", "w", "h"))] for x in world[group]]
        if snapshot[group.lower()] != rows:
            snapshot_mismatches.append(group)
    if snapshot["capital"] != [["capital", "Kinh đô", *(world["CAPITAL"][k] for k in ("x", "y", "w", "h"))]]:
        snapshot_mismatches.append("CAPITAL")
    files = {}
    keys = set()
    rows = []
    for row in registry["rows"]:
        key, namespace, identity = row["key"], row["namespace"], row["id"]
        if key in keys or key != f"{namespace}/{identity}":
            raise ValueError(f"Duplicate or malformed key {key}")
        keys.add(key)
        assets = []
        for ref in row.get("existing", []):
            path = ref["path"]
            if path not in files:
                resolved = (GAME / path).resolve()
                if not resolved.is_relative_to(GAME) or not resolved.is_file():
                    files[path] = None
                else:
                    files[path] = hashlib.sha256(resolved.read_bytes()).hexdigest()
            digest = files[path]
            status = "AVAILABLE" if digest and digest == ref["sha256"] else (
                "HASH_MISMATCH" if digest else "MISSING_FILE")
            assets.append({"path": path, "status": status})
        source_match = str(identity) in expected.get(namespace, set())
        if (namespace, str(identity)) in footprints:
            source_match &= row.get("footprint") == footprints[namespace, str(identity)]
        rows.append({"key": key, "sourceMatch": source_match, "references": assets})
    screens = []
    for row in mockups:
        path = STUDIO / row["path"]
        svg = ElementTree.parse(path).getroot()
        actual = [svg.get("width"), svg.get("height")]
        expected_size = [str(n) for n in row["dimensions"]]
        if actual != expected_size:
            raise ValueError(f'{row["id"]}: {actual} vs {expected_size}')
        screens.append({"id": row["id"], "status": row["status"], "path": row["path"],
                        "missingLinkedArtwork": [x for x in row["artwork"] if not (GAME / x).is_file()]})
    if (len(rows) != 5757 or len(screens) != 80 or len({s["id"] for s in screens}) != 80
            or dict(Counter(x["namespace"] for x in registry["rows"])) != registry["counts"]):
        raise ValueError("Registry or mockup count differs from the frozen design")
    if snapshot_mismatches or observed_families != MOUNTAIN_FAMILIES:
        raise ValueError(f"World snapshot drift: {snapshot_mismatches}, {observed_families}")
    return {
        "registryIDs": len(rows), "sourceMatches": sum(row["sourceMatch"] for row in rows),
        "linkedFileCounts": dict(Counter(asset["status"] for row in rows for asset in row["references"])),
        "rowsWithAvailableCandidate": sum(any(a["status"] == "AVAILABLE" for a in row["references"]) for row in rows),
        "rows": rows, "mockups": screens,
        "world": {key: len(snapshot[key]) for key in ("capital", "cities", "mountains", "strongpoints", "fields")},
        "mountainFamilies": MOUNTAIN_FAMILIES,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    report = audit()
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k not in ("rows", "mockups")}, ensure_ascii=False))
    print("Source gaps:", [r["key"] for r in report["rows"] if not r["sourceMatch"]][:20])
