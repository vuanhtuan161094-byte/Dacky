// MAP02: presentation only. Canonical node coordinates and actions are unchanged.
export const MAP02_TILES = [];
export function map02Terrain(tiles,url,chapter,nodes=[]){
  if(!tiles.length)return '';
  const W=1440,H=864,TW=120,TH=72,STEP=36;
  const season=String((Math.floor((Date.now()+7*3600000)/86400000)%4+4)%4);
  const pool=tiles.filter(t=>t.season===season);
  const ground=pool.filter(t=>t.role==='ground'),surface=pool.filter(t=>t.role==='surface'),forest=pool.filter(t=>t.role==='forest');
  if(!ground.length)return '';
  const hash=(x,y,s)=>{let n=Math.imul(x+500,374761393)^Math.imul(y+500,668265263)^Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
  const size=t=>[TW*t.width/ground[0].width,TW*t.height/ground[0].width];
  const defs=pool.map(t=>{let [w,h]=t.role==='ground'?[TW+1,TH+1]:size(t);return '<image id="map02-'+t.role+'-'+t.index+'" href="'+url(t.path)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'}).join('');
  const use=(t,x,y)=>'<use href="#map02-'+t.role+'-'+t.index+'" x="'+x+'" y="'+y+'"/>';
  const base=[],detail=[],trees=[];
  const nearNode=(x,y)=>nodes.some(n=>Math.hypot((n.x/100*W-x)/TW,(n.y/100*H-y)/TH)<1.15);
  for(let r=-3;r<=Math.ceil(H/STEP)+2;r++)for(let c=-3;c<=Math.ceil(W/TW)+2;c++){
    const x=c*TW+((r&1)?TW/2:0),y=r*STEP;
    const a=hash(c,r,chapter+11),b=hash(c,r,chapter+23),zone=hash(Math.floor(c/3),Math.floor(r/5),chapter+51);
    const g=ground[Math.floor(a*ground.length)];base.push(use(g,x-.5,y-.5));
    if(surface.length&&b<.46){
      const t=surface[Math.floor((zone*.7+a*.3)*surface.length)];const [w,h]=size(t);
      detail.push(use(t,x+TW/2-w/2,y+TH/2-h/2));
    }
    if(forest.length&&zone>.56&&a<.35&&!nearNode(x+TW/2,y+TH/2)){
      const t=forest[Math.floor(b*forest.length)];const [w,h]=size(t);
      trees.push(use(t,x+TW/2-w/2,y+TH*.84-h));
    }
  }
  return '<svg class="map02-ground" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs>'+defs+'</defs><rect width="'+W+'" height="'+H+'" fill="'+['#6c8a3a','#6f8c3c','#8a8a44','#c9cdc8'][Number(season)]+'"/><g>'+base.join('')+'</g><g>'+detail.join('')+'</g><g>'+trees.join('')+'</g></svg>';
}
