let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-sdk-style'))return;_si=true;const s=document.createElement('style');s.id='sp-sdk-style';s.textContent=`
@keyframes sdkPop{0%{transform:scale(.75)}65%{transform:scale(1.1)}100%{transform:scale(1)}}
.sdk-c{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;border-radius:10px;transition:background .14s,transform .12s}
.sdk-p{animation:sdkPop .18s ease}`;document.head.appendChild(s);}

const BASE=[[1,2,3,4,5,6],[4,5,6,1,2,3],[2,3,1,5,6,4],[5,6,4,2,3,1],[3,1,2,6,4,5],[6,4,5,3,1,2]];
const MAX_LIVES = 3;
const shuf=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};

function gen(){
  const d=shuf([1,2,3,4,5,6]),ro=[],co=[];
  shuf([0,1,2]).forEach(b=>ro.push(...(Math.random()<.5?[b*2,b*2+1]:[b*2+1,b*2])));
  (Math.random()<.5?[0,1]:[1,0]).forEach(st=>co.push(...shuf([st*3,st*3+1,st*3+2])));
  const sol=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)sol.push(d[BASE[ro[r]][co[c]]-1]);
  const p=[...sol],idx=shuf(Array.from({length:36},(_,i)=>i));
  for(let i=0;i<17;i++)p[idx[i]]=0;
  return{p,sol};
}

let _el=null,_ctx=null,_st=null;
function conflict(g,idx){
  const v=g[idx];if(!v)return false;
  const r=Math.floor(idx/6),c=idx%6,br=Math.floor(r/2)*2,bc=Math.floor(c/3)*3;
  for(let i=0;i<6;i++){if(i!==c&&g[r*6+i]===v)return true;if(i!==r&&g[i*6+c]===v)return true;}
  for(let dr=0;dr<2;dr++)for(let dc=0;dc<3;dc++){const k=(br+dr)*6+(bc+dc);if(k!==idx&&g[k]===v)return true;}
  return false;
}
function solved(g){if(g.some(v=>v<1||v>6))return false;for(let i=0;i<36;i++)if(conflict(g,i))return false;return true;}

function initGame(keep=false){
  const g=keep&&_st?{p:[..._st.initial],sol:_st.sol}:gen();
  _st={initial:[...g.p],grid:[...g.p],sol:g.sol,sel:null,moves:0,mistakes:0,last:null,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function put(val){
  if(_st.over||_st.sel===null)return;
  const i=_st.sel;if(_st.initial[i]!==0)return;
  _st.grid[i]=val;_st.last=i;
  if(val!==0){
    _st.moves++;
    if(conflict(_st.grid,i)){
      _st.mistakes++;
      const rem=Math.max(0,MAX_LIVES-_st.mistakes);
      _ctx.setMetric('❤️'.repeat(rem)+'🖤'.repeat(Math.min(MAX_LIVES,_st.mistakes)));
      render();
      if(_st.mistakes>=MAX_LIVES){
        _st.over=true;
        setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri raqam qo‘yildi.','💔'),240);
      }
      return;
    }
  }
  render();
  if(solved(_st.grid)){
    _st.over=true;
    setTimeout(()=>_ctx.win({initial:_st.initial,grid:_st.grid,movesCount:_st.moves},_st.moves,'Harakat'),260);
  }
}

function render(){
  if(!_el)return;
  const cells=_st.grid.map((v,i)=>{
    const r=Math.floor(i/6),c=i%6,giv=_st.initial[i]!==0,sel=_st.sel===i,err=v!==0&&conflict(_st.grid,i);
    const cls=err?'bg-rose-500/20 text-rose-500 border border-rose-400':sel?'bg-violet-600 text-white ring-2 ring-violet-400/60':giv?'bg-slate-200/75 dark:bg-slate-800/90 text-slate-900 dark:text-white':'glass-sub text-violet-600 dark:text-violet-300';
    return `<button type="button" data-i="${i}" class="sdk-c ${cls} ${(r===1||r===3)?'mb-1.5':''} ${c===2?'mr-1.5':''} ${_st.last===i?'sdk-p':''}">${v||''}</button>`;
  }).join('');
  const pad=[1,2,3,4,5,6].map(n=>`<button type="button" data-n="${n}" class="py-2.5 rounded-xl glass-sub text-sm font-extrabold text-slate-900 dark:text-white hover:bg-violet-600 hover:text-white transition">${n}</button>`).join('');
  _el.innerHTML=`<div class="max-w-[330px] mx-auto space-y-4"><div class="grid grid-cols-6 gap-1.5">${cells}</div><div class="grid grid-cols-7 gap-1.5">${pad}<button type="button" data-n="0" class="py-2.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-extrabold">✕</button></div></div>`;
  _el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{const k=Number(b.dataset.i);if(_st.initial[k]===0&&!_st.over){_st.sel=k;render();}}));
  _el.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.n))));
}

export default {
  id:'sudoku-6x6',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
