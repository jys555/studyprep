const BOARDS=[{"path": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [0, 3], [0, 4], [0, 5], [1, 5], [1, 4], [2, 4], [2, 5], [3, 5], [3, 4], [4, 4], [5, 4], [5, 5], [4, 5]], "stops": [0, 6, 12, 18, 24, 30, 35], "walls": [[3, 5, 4, 5], [4, 0, 4, 1], [5, 1, 5, 2], [4, 1, 4, 2], [3, 3, 3, 4], [1, 3, 1, 4], [2, 1, 2, 2], [3, 2, 3, 3]]}, {"path": [[2, 2], [2, 1], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2], [4, 1], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [4, 3], [3, 3], [2, 3], [2, 4], [3, 4], [4, 4], [5, 4], [5, 5], [4, 5], [3, 5], [2, 5], [1, 5], [0, 5], [0, 4], [1, 4], [1, 3], [0, 3], [0, 2], [1, 2], [1, 1], [0, 1], [0, 0], [1, 0]], "stops": [0, 6, 12, 18, 24, 30, 35], "walls": [[2, 2, 3, 2], [4, 4, 4, 5], [1, 4, 2, 4], [1, 4, 1, 5], [1, 0, 1, 1], [1, 3, 2, 3], [4, 1, 5, 1], [3, 4, 3, 5]]}, {"path": [[2, 2], [1, 2], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [2, 1], [1, 1], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [5, 1], [4, 1], [4, 2], [5, 2], [5, 3], [4, 3], [4, 4], [5, 4], [5, 5], [4, 5], [3, 5], [3, 4], [2, 4], [2, 5], [1, 5], [0, 5], [0, 4], [1, 4]], "stops": [0, 6, 12, 18, 24, 30, 35], "walls": [[2, 3, 2, 4], [1, 2, 1, 3], [2, 2, 2, 3], [2, 2, 3, 2], [3, 2, 4, 2], [2, 5, 3, 5], [1, 1, 1, 2], [4, 0, 4, 1]]}, {"path": [[0, 5], [0, 4], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [5, 4], [4, 4], [3, 4], [2, 4], [2, 3], [3, 3], [4, 3], [5, 3], [5, 2], [4, 2], [3, 2], [2, 2], [2, 1], [2, 0], [3, 0], [3, 1], [4, 1], [4, 0], [5, 0], [5, 1]], "stops": [0, 6, 12, 18, 24, 30, 35], "walls": [[0, 4, 1, 4], [1, 3, 2, 3], [4, 2, 4, 3], [1, 0, 2, 0], [0, 5, 1, 5], [2, 4, 2, 5], [1, 4, 2, 4], [0, 1, 1, 1]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function wallKey(r1,c1,r2,c2){
  return r1<r2||(r1===r2&&c1<c2)?`${r1},${c1}-${r2},${c2}`:`${r2},${c2}-${r1},${c1}`;
}

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],wp=new Map(),walls=new Set();
  B.stops.forEach((pIdx,k)=>wp.set(`${B.path[pIdx][0]},${B.path[pIdx][1]}`,k+1));
  B.walls.forEach(([r1,c1,r2,c2])=>walls.add(wallKey(r1,c1,r2,c2)));
  const start=B.path[0];
  _st={wp,walls,maxWp:B.stops.length,trail:[start],vis:new Set([`${start[0]},${start[1]}`]),nextWp:2,moves:0,over:false};
  _ctx?.setMetric('1 / 36');
  render();
}

function tap(r,c){
  if(_st.over)return;
  const len=_st.trail.length;
  // Backtrack if tapping previous cell in trail
  if(len>=2&&_st.trail[len-2][0]===r&&_st.trail[len-2][1]===c){
    const[pr,pc]=_st.trail.pop(),pk=`${pr},${pc}`;
    _st.vis.delete(pk);
    const pw=_st.wp.get(pk);
    if(pw&&pw===_st.nextWp-1)_st.nextWp--;
    _ctx.setMetric(`${_st.trail.length} / 36`);
    render();return;
  }
  const[lr,lc]=_st.trail[len-1],k=`${r},${c}`;
  if(Math.abs(r-lr)+Math.abs(c-lc)!==1||_st.vis.has(k))return;
  if(_st.walls.has(wallKey(lr,lc,r,c)))return;
  const w=_st.wp.get(k);
  if(w&&w!==_st.nextWp){
    _st.over=true;render();
    setTimeout(()=>_ctx.fail('Tartib buzildi!',`Keyingi raqam ${_st.nextWp} bo‘lishi kerak edi.`,'🔗'),220);
    return;
  }
  if(w===_st.nextWp)_st.nextWp++;
  _st.trail.push([r,c]);_st.vis.add(k);_st.moves++;
  _ctx.setMetric(`${_st.trail.length} / 36`);
  render();
  if(_st.trail.length===36&&_st.nextWp>_st.maxWp){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:35},_st.moves,'Qadam'),220);
  }
}

function render(){
  if(!_el)return;
  const[lr,lc]=_st.trail[_st.trail.length-1];
  const prev=_st.trail.length>=2?_st.trail[_st.trail.length-2]:null;
  const cells=[];
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
    const k=`${r},${c}`,w=_st.wp.get(k),inT=_st.vis.has(k),isH=r===lr&&c===lc;
    const isPrev=prev&&prev[0]===r&&prev[1]===c;
    const isAdj=!inT&&Math.abs(r-lr)+Math.abs(c-lc)===1&&!_st.walls.has(wallKey(lr,lc,r,c));
    const wR=c<5&&_st.walls.has(wallKey(r,c,r,c+1))?'border-r-[3px] border-r-amber-400':'';
    const wB=r<5&&_st.walls.has(wallKey(r,c,r+1,c))?'border-b-[3px] border-b-amber-400':'';
    const wL=c>0&&_st.walls.has(wallKey(r,c-1,r,c))?'border-l-[3px] border-l-amber-400':'';
    const wT=r>0&&_st.walls.has(wallKey(r-1,c,r,c))?'border-t-[3px] border-t-amber-400':'';
    const cls=isH?'bg-violet-600 text-white shadow-md':isPrev?'bg-violet-500/45 text-white':inT?'bg-violet-500/25 text-violet-900 dark:text-white':isAdj?'bg-emerald-500/15':'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 font-extrabold text-xs flex items-center justify-center transition ${cls} ${wR} ${wB} ${wL} ${wT}">${w?`<span class="w-5 h-5 rounded-full ${inT?'bg-white/25':'bg-violet-600 text-white'} flex items-center justify-center text-[11px]">${w}</span>`:inT?'•':''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-6 gap-1 max-w-[315px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'zip',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
