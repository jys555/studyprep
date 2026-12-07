let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-ms-style'))return;_si=true;const s=document.createElement('style');s.id='sp-ms-style';s.textContent=`
@keyframes msP{0%{transform:scale(.75);opacity:.5}100%{transform:scale(1);opacity:1}}
.ms-c{aspect-ratio:1/1;border-radius:9px;font-weight:800;font-size:.85rem;display:flex;align-items:center;justify-content:center;transition:background .15s}
.ms-r{animation:msP .16s ease}`;document.head.appendChild(s);}

const N=8,MINES=10;
const NC={1:'text-sky-500',2:'text-emerald-500',3:'text-rose-500',4:'text-indigo-500',5:'text-amber-500',6:'text-teal-500',7:'text-purple-500',8:'text-slate-400'};
let _el=null,_ctx=null,_st=null;

function nbrs(i){const r=Math.floor(i/N),c=i%N,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const nr=r+dr,nc=c+dc;if(nr>=0&&nr<N&&nc>=0&&nc<N)o.push(nr*N+nc);}return o;}
function place(safe){const z=new Set([safe,...nbrs(safe)]),m=new Set();while(m.size<MINES){const p=Math.floor(Math.random()*N*N);if(!z.has(p))m.add(p);}_st.mines=m;_st.cnt=Array.from({length:N*N},(_,i)=>nbrs(i).filter(k=>m.has(k)).length);}

function initGame(){
  _st={mines:null,cnt:Array(N*N).fill(0),rev:new Set(),flg:new Set(),fm:false,clicks:0,over:false};
  _ctx?.setMetric(0);
  render();
}

function reveal(i){
  if(_st.over||_st.flg.has(i)||_st.rev.has(i))return;
  if(!_st.mines)place(i);
  _st.clicks++;_ctx.setMetric(_st.clicks);
  if(_st.mines.has(i)){
    _st.over=true;_st.mines.forEach(m=>_st.rev.add(m));render();
    setTimeout(()=>_ctx.fail('Minaga tushdingiz!','Barcha minalar ochildi — qayta urinib ko‘ring.','💣'),320);
    return;
  }
  const q=[i];
  while(q.length){const cur=q.shift();if(_st.rev.has(cur)||_st.flg.has(cur))continue;_st.rev.add(cur);if(_st.cnt[cur]===0)nbrs(cur).forEach(k=>{if(!_st.rev.has(k))q.push(k);});}
  render();
  if(_st.rev.size===N*N-MINES){
    _st.over=true;
    setTimeout(()=>_ctx.win({gridSize:N,minesCount:MINES,clicks:_st.clicks},_st.clicks,'Bosish'),260);
  }
}

function toggleF(i){if(_st.over||_st.rev.has(i))return;if(_st.flg.has(i))_st.flg.delete(i);else if(_st.flg.size<MINES)_st.flg.add(i);render();}

function render(){
  if(!_el)return;
  const cells=Array.from({length:N*N},(_,i)=>{
    if(_st.rev.has(i)){
      if(_st.mines?.has(i))return `<div class="ms-c ms-r bg-rose-500/25 border border-rose-400/60">💣</div>`;
      const c=_st.cnt[i];return `<div class="ms-c ms-r bg-slate-100/80 dark:bg-slate-900/60 ${NC[c]||''}">${c||''}</div>`;
    }
    return `<button type="button" data-i="${i}" class="ms-c glass-sub hover:border-violet-400">${_st.flg.has(i)?'🚩':''}</button>`;
  }).join('');
  _el.innerHTML=`<div class="max-w-[320px] mx-auto space-y-3">
    <div class="flex items-center justify-between"><div class="inline-flex p-1 rounded-xl glass-sub"><button id="ms-d" type="button" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${!_st.fm?'bg-violet-600 text-white':'text-slate-500'}">⛏ Ochish</button><button id="ms-f" type="button" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${_st.fm?'bg-amber-500 text-white':'text-slate-500'}">🚩 Bayroq</button></div><span class="text-xs font-extrabold text-slate-500">🚩 ${_st.flg.size}/${MINES}</span></div>
    <div class="grid grid-cols-8 gap-1.5">${cells}</div>
  </div>`;
  _el.querySelector('#ms-d')?.addEventListener('click',()=>{_st.fm=false;render();});
  _el.querySelector('#ms-f')?.addEventListener('click',()=>{_st.fm=true;render();});
  _el.querySelectorAll('[data-i]').forEach(b=>{const k=Number(b.dataset.i);b.addEventListener('click',()=>_st.fm?toggleF(k):reveal(k));b.addEventListener('contextmenu',e=>{e.preventDefault();toggleF(k);});});
}

export default {
  id:'minesweeper',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  newBoard(){initGame();},
  destroy(){_el=null;_ctx=null;}
};
