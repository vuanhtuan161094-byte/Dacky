// MAP02: presentation only. World node coordinates and action IDs remain canonical.
export const MAP02_TILES = [];
export function map02Terrain(tiles, url, chapter) {
  if (!tiles.length) return '';
  const W=1440,H=800,TW=144,TH=72,STEP=36;
  const ground=tiles.filter(t=>t.role==='ground');
  if(!ground.length)return '';
  const selected=ground.filter(t=>t.season===ground[(chapter-1)%ground.length].season);
  const pool=selected.length?selected:ground;
  const defs=pool.map((t,i)=>'<image id="map02-t'+i+'" href="'+url(t.path)+'" width="'+TW+'" height="'+TH+'" preserveAspectRatio="none"/>').join('');
  const cells=[];
  for(let r=-2;r<=Math.ceil(H/STEP)+1;r++){
    for(let c=-2;c<=Math.ceil(W/TW)+1;c++){
      const x=c*TW+(r%2===0?0:TW/2),y=r*STEP;
      const h=((Math.imul(c+128,73856093)^Math.imul(r+128,19349663)^chapter)>>>0);
      cells.push('<use href="#map02-t'+(h%pool.length)+'" x="'+x+'" y="'+y+'"/>');
    }
  }
  return '<svg class="map02-ground" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs>'+defs+'</defs>'+cells.join('')+'</svg>';
}
