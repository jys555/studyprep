let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-kt-style'))return;_si=true;const s=document.createElement('style');s.id='sp-kt-style';s.textContent=`
@keyframes ktPop{0%{transform:scale(.5)}65%{transform:scale(1.16)}100%{transform:scale(1)}}
.kt-c{aspect-ratio:1/1;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:800;transition:transform .12s,background .15s}
.kt-k{animation:ktPop .22s cubic-bezier(.34,1.56,.64,1);font-size:1.2rem}`;document.head.appendChild(s);}

const N=6,STARTS=[[0,0],[0,5],[5,0],[5,5],[2,2],[3,3]];
const KM=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
let _el=null,_ctx=null,_st=null,_sIdx=0;

function legalMoves(r,c,vis){
  return KM.map(([dr,dc])=>[r+dr,c+dc]).filter(([nr,nc])=>nr>=0&&nr<N&&nc>=0&&nc<N&&!vis[nr*N+nc]);
}

function initGame(keep=false){
  if(!keep)_sIdx=(_sIdx+1)%STARTS.length;
  const [sr,sc]=STARTS[_sIdx];
  const vis=Array(N*N).fill(0);vis[sr*N+sc]=1;
  _st={r:sr,c:sc,vis,step:1,over:false};
  _ctx?.setMetric(`1 / ${N*N}`);
  render();
}

function tap(r,c){
  if(_st.over)return;
  const leg=legalMoves(_st.r,_st.c,_st.vis);
  if(!leg.some(([lr,lc])=>lr===r&&lc===c))return;
  _st.step++;_st.r=r;_st.c=c;_st.vis[r*N+c]=_st.step;
  _ctx.setMetric(`${_st.step} / ${N*N}`);
  render();
  if(_st.step===N*N){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:35,par:35},35,'Yurish'),220);
  }else if(legalMoves(r,c,_st.vis).length===0){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Yo‘l berkildi!',`36 katakdan ${_st.step} tasi bosib o‘tildi, boshqa yurish qolmadi.`,'♞'),240);
  }
}

function render(){
  if(!_el)return;
  const leg=new Set(legalMoves(_st.r,_st.c,_st.vis).map(([r,c])=>r*N+c));
  const cells=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const idx=r*N+c,v=_st.vis[idx],isCur=r===_st.r&&c===_st.c,isLeg=leg.has(idx),dk=(r+c)%2===1;
    const cls=isCur?'bg-violet-600 text-white shadow-md':isLeg?'bg-emerald-500/20 border-2 border-emerald-400 text-emerald-700 dark:text-emerald-300 cursor-pointer':v?'bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px]':dk?'bg-slate-200/70 dark:bg-slate-800/80':'glass-sub';
    cells.push(`<button type="button" data-r="${r}" data-c="${c}" class="kt-c ${cls}">${isCur?'<span class="kt-k">♞</span>':v?v:isLeg?'•':''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-6 gap-1.5 max-w-[320px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.r),Number(b.dataset.c))));
}

export default {
  id:'knights-tour',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
