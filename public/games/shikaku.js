const BOARDS=[{"clues": [[3, 0, 7], [2, 1, 5], [3, 2, 5], [0, 3, 4], [1, 5, 4], [1, 6, 4], [2, 3, 4], [5, 4, 6], [4, 6, 4], [5, 2, 2], [6, 1, 2], [6, 6, 2]]}, {"clues": [[0, 2, 8], [0, 4, 3], [1, 5, 2], [1, 6, 6], [2, 5, 6], [4, 1, 4], [3, 5, 8], [6, 0, 8], [5, 4, 2], [6, 5, 2]]}, {"clues": [[0, 0, 2], [0, 1, 4], [0, 4, 8], [2, 1, 8], [5, 5, 8], [3, 6, 2], [4, 0, 4], [6, 6, 3], [5, 0, 2], [5, 3, 4], [6, 1, 2], [6, 5, 2]]}, {"clues": [[0, 0, 2], [0, 3, 8], [1, 6, 2], [2, 0, 8], [2, 2, 4], [3, 6, 2], [3, 3, 4], [4, 3, 3], [5, 5, 6], [5, 1, 5], [6, 2, 3], [6, 3, 2]]}];
const TINTS=['bg-violet-500/25 border-violet-400','bg-sky-500/25 border-sky-400','bg-emerald-500/25 border-emerald-400','bg-amber-500/25 border-amber-400','bg-cyan-500/25 border-cyan-400','bg-fuchsia-500/25 border-fuchsia-400','bg-lime-500/25 border-lime-400','bg-indigo-500/25 border-indigo-400'];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],clueMap=new Map();
  B.clues.forEach(([r,c,a])=>clueMap.set(`${r},${c}`,a));
  _st={B,clueMap,rects:[],start:null,moves:0,over:false};
  _ctx?.setMetric('0 / 49');
  render();
}

function analyze(){
  const occ=Array.from({length:7},()=>Array(7).fill(-1));
  const rectValid=_st.rects.map(([r0,c0,r1,c1],idx)=>{
    let cluesIn=0,clueVal=0,overlap=false;
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      if(occ[r][c]!==-1)overlap=true;
      occ[r][c]=idx;
      const v=_st.clueMap.get(`${r},${c}`);
      if(v){cluesIn++;clueVal=v;}
    }
    const area=(r1-r0+1)*(c1-c0+1);
    return !overlap&&cluesIn===1&&area===clueVal;
  });
  const covered=occ.flat().filter(x=>x!==-1).length;
  return {occ,rectValid,covered,won:covered===49&&rectValid.every(Boolean)};
}

function tap(r,c){
  if(_st.over)return;
  if(!_st.start){
    // Tap existing rectangle to remove it
    const idx=_st.rects.findIndex(([r0,c0,r1,c1])=>r>=r0&&r<=r1&&c>=c0&&c<=c1);
    if(idx!==-1){_st.rects.splice(idx,1);_ctx.setMetric(`${analyze().covered} / 49`);render();return;}
    _st.start=[r,c];render();return;
  }
  const r0=Math.min(_st.start[0],r),c0=Math.min(_st.start[1],c),r1=Math.max(_st.start[0],r),c1=Math.max(_st.start[1],c);
  _st.start=null;
  // Remove any overlapping existing rectangles cleanly
  _st.rects=_st.rects.filter(([a,b,cc,d])=>a>r1||cc<r0||b>c1||d<c0);
  _st.rects.push([r0,c0,r1,c1]);
  _st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.covered} / 49`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:_st.B.clues.length},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{occ,rectValid}=analyze(),cells=[];
  for(let r=0;r<7;r++)for(let c=0;c<7;c++){
    const cl=_st.clueMap.get(`${r},${c}`),ow=occ[r][c],isS=_st.start&&_st.start[0]===r&&_st.start[1]===c;
    const cls=isS?'ring-2 ring-violet-500 bg-violet-500/20':ow>=0?(rectValid[ow]?TINTS[ow%TINTS.length]:'bg-rose-500/30 border-rose-500'):'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-md border border-slate-300/35 dark:border-white/10 font-extrabold text-xs flex items-center justify-center ${cls}">${cl||''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-7 gap-1 max-w-[330px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'shikaku',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
