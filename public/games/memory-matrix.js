let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-mem-style'))return;_si=true;const s=document.createElement('style');s.id='sp-mem-style';s.textContent=`
@keyframes memFlip{0%{transform:rotateY(90deg) scale(.85)}100%{transform:rotateY(0) scale(1)}}
@keyframes memErr{0%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}
.mem-c{aspect-ratio:1/1;border-radius:13px;transition:background .18s,transform .12s}
.mem-i{background:rgba(148,163,184,.2);border:1px solid rgba(148,163,184,.32)}
.dark .mem-i{background:rgba(30,41,59,.7);border:1px solid rgba(255,255,255,.1)}
.mem-l{background:linear-gradient(145deg,#a78bfa,#6366f1);box-shadow:0 0 16px rgba(124,58,237,.55);animation:memFlip .24s ease}
.mem-h{background:linear-gradient(145deg,#34d399,#059669);box-shadow:0 0 14px rgba(16,185,129,.5);animation:memFlip .2s ease}
.mem-m{background:linear-gradient(145deg,#fb7185,#e11d48);animation:memErr .26s ease}`;document.head.appendChild(s);}

const ROUNDS=[{g:3,c:4,ms:1450},{g:4,c:5,ms:1650},{g:4,c:6,ms:1800},{g:5,c:7,ms:1950},{g:5,c:8,ms:2100}];
const MAX_LIVES = 3;
let _el=null,_ctx=null,_tmo=null,_st=null;
function clr(){if(_tmo){clearTimeout(_tmo);_tmo=null;}}

function startR(idx){
  clr();const cfg=ROUNDS[idx],t=new Set();
  while(t.size<cfg.c)t.add(Math.floor(Math.random()*cfg.g*cfg.g));
  _st.round=idx;_st.g=cfg.g;_st.targets=t;_st.found=new Set();_st.missed=new Set();_st.phase='pre';
  _ctx.setMetric(`${idx+1}/5`);
  render();
  _tmo=setTimeout(()=>{if(_st){_st.phase='play';render();}},cfg.ms);
}

function initGame(){clr();_st={round:0,g:3,targets:new Set(),found:new Set(),missed:new Set(),mistakes:0,phase:'pre',over:false};startR(0);}

function tap(i){
  if(!_st||_st.over||_st.phase!=='play'||_st.found.has(i)||_st.missed.has(i))return;
  if(_st.targets.has(i)){
    _st.found.add(i);render();
    if(_st.found.size===_st.targets.size){
      _st.phase='wait';
      if(_st.round+1>=ROUNDS.length){
        _st.over=true;
        setTimeout(()=>_ctx.win({roundsCompleted:ROUNDS.length,mistakes:_st.mistakes},_st.mistakes,'Xato'),300);
      }else _tmo=setTimeout(()=>startR(_st.round+1),580);
    }
  }else{
    _st.missed.add(i);_st.mistakes++;render();
    if(_st.mistakes>=MAX_LIVES){
      _st.over=true;clr();
      setTimeout(()=>_ctx.fail('Jonlar tugadi!',`${MAX_LIVES} ta xato qildingiz (${_st.round+1}-bosqich).`,'💔'),260);
    }
  }
}

function render(){
  if(!_el||!_st)return;
  const n=_st.g,hearts='❤️'.repeat(Math.max(0,MAX_LIVES-_st.mistakes))+'🖤'.repeat(Math.min(MAX_LIVES,_st.mistakes));
  const dots=ROUNDS.map((_,i)=>`<span class="h-1.5 flex-1 rounded-full ${i<_st.round?'bg-emerald-500':i===_st.round?'bg-violet-600':'bg-slate-200 dark:bg-slate-700'}"></span>`).join('');
  const cells=Array.from({length:n*n},(_,i)=>{
    let cls='mem-i';
    if(_st.phase==='pre'&&_st.targets.has(i))cls='mem-l';
    else if(_st.found.has(i))cls='mem-h';
    else if(_st.missed.has(i))cls='mem-m';
    return `<button type="button" data-i="${i}" class="mem-c ${cls}"></button>`;
  }).join('');
  _el.innerHTML=`<div class="max-w-[310px] mx-auto space-y-3.5">
    <div class="flex items-center justify-between gap-3"><div class="flex flex-1 gap-1.5">${dots}</div><span class="text-xs shrink-0">${hearts}</span></div>
    <div class="grid gap-2" style="grid-template-columns:repeat(${n},minmax(0,1fr));perspective:600px">${cells}</div>
  </div>`;
  _el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.i))));
}

export default {
  id:'memory-matrix',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  newBoard(){initGame();},
  destroy(){clr();_el=null;_ctx=null;_st=null;}
};
