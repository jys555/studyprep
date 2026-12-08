const BOARDS=[{"path": [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [1, 3], [1, 2], [1, 1], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 4], [3, 3], [3, 2], [3, 1], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]], "stops": [0, 4, 9, 14, 19, 24]}, {"path": [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [4, 3], [3, 3], [2, 3], [1, 3], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4]], "stops": [0, 5, 12, 17, 21, 24]}, {"path": [[2, 2], [2, 3], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [2, 4], [1, 4], [0, 4], [0, 3], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]], "stops": [0, 4, 8, 12, 16, 20, 24]}, {"path": [[0, 0], [0, 1], [1, 1], [1, 0], [2, 0], [2, 1], [3, 1], [3, 0], [4, 0], [4, 1], [4, 2], [3, 2], [2, 2], [1, 2], [0, 2], [0, 3], [0, 4], [1, 4], [1, 3], [2, 3], [2, 4], [3, 4], [3, 3], [4, 3], [4, 4]], "stops": [0, 4, 8, 14, 19, 24]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],wp=new Map();
  B.stops.forEach((pIdx,k)=>wp.set(`${B.path[pIdx][0]},${B.path[pIdx][1]}`,k+1));
  const start=B.path[0];
  _st={wp,maxWp:B.stops.length,trail:[start],vis:new Set([`${start[0]},${start[1]}`]),nextWp:2,over:false};
  _ctx?.setMetric('1 / 25');
  render();
}

function nbs(r,c){
  return[[-1,0],[1,0],[0,-1],[0,1]].map(([dr,dc])=>[r+dr,c+dc]).filter(([nr,nc])=>nr>=0&&nr<5&&nc>=0&&nc<5&&!_st.vis.has(`${nr},${nc}`));
}

function tap(r,c){
  if(_st.over)return;
  const[lr,lc]=_st.trail[_st.trail.length-1],k=`${r},${c}`;
  if(Math.abs(r-lr)+Math.abs(c-lc)!==1||_st.vis.has(k))return;
  const w=_st.wp.get(k);
  if(w&&w!==_st.nextWp){
    _st.over=true;render();
    setTimeout(()=>_ctx.fail('Tartib buzildi!',`Keyingi raqam ${_st.nextWp} bo‘lishi kerak edi.`,'🔗'),220);
    return;
  }
  if(w===_st.nextWp)_st.nextWp++;
  _st.trail.push([r,c]);_st.vis.add(k);
  _ctx.setMetric(`${_st.trail.length} / 25`);
  render();
  if(_st.trail.length===25&&_st.nextWp>_st.maxWp){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:24,par:24},24,'Qadam'),220);
  }else if(_st.trail.length<25&&nbs(r,c).length===0){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Yo‘l berkildi!',`${_st.trail.length}/25 katak o‘tildi, boshqa yo‘l qolmadi.`,'🔗'),240);
  }
}

function render(){
  if(!_el)return;
  const[lr,lc]=_st.trail[_st.trail.length-1];
  const cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const k=`${r},${c}`,w=_st.wp.get(k),inT=_st.vis.has(k),isH=r===lr&&c===lc;
    const isAdj=!inT&&Math.abs(r-lr)+Math.abs(c-lc)===1;
    const cls=isH?'bg-violet-600 text-white shadow-md':inT?'bg-violet-500/30 border-violet-400 text-violet-900 dark:text-white':isAdj?'bg-emerald-500/15 border-emerald-400/60':'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-xl border border-slate-300/35 dark:border-white/10 font-extrabold text-sm flex items-center justify-center ${cls}">${w?`<span class="w-6 h-6 rounded-full ${inT?'bg-white/25':'bg-violet-600 text-white'} flex items-center justify-center text-xs">${w}</span>`:inT?'•':''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-5 gap-1.5 max-w-[300px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'zip',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
