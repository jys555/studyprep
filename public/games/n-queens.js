let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-nq-style'))return;_si=true;const s=document.createElement('style');s.id='sp-nq-style';s.textContent=`
@keyframes nqP{0%{transform:scale(.4) rotate(-12deg)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
.nq-c{aspect-ratio:1/1;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:1.05rem;transition:background .15s,border-color .15s}
.nq-q{animation:nqP .22s cubic-bezier(.34,1.56,.64,1)}`;document.head.appendChild(s);}

const N=8,MAX_PLACES=8;
let _el=null,_ctx=null,_st=null;
function att(qs,r,c){for(const[qr,qc]of qs){if(qr===r&&qc===c)continue;if(qr===r||qc===c||Math.abs(qr-r)===Math.abs(qc-c))return true;}return false;}

function initGame(){
  _st={qs:[],used:0,over:false};
  _ctx?.setMetric(`0 / ${MAX_PLACES}`);
  render();
}

function tap(r,c){
  if(_st.over)return;
  const i=_st.qs.findIndex(([qr,qc])=>qr===r&&qc===c);
  if(i!==-1){_st.qs.splice(i,1);render();return;}
  if(_st.qs.length>=N)return;
  _st.qs.push([r,c]);_st.used++;
  _ctx.setMetric(`${_st.used} / ${MAX_PLACES}`);
  const bad=_st.qs.filter(([qr,qc])=>att(_st.qs,qr,qc)).length;
  render();
  if(_st.qs.length===N&&bad===0){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:8},_st.used,'Harakat'),260);
  }else if(_st.used>=MAX_PLACES){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Urinishlar tugadi!',`Aniq ${MAX_PLACES} qo‘yishda to‘qnashuvsiz 8 malika joylashtirilmadi.`,'👑'),260);
  }
}

function render(){
  if(!_el)return;
  const out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const has=_st.qs.some(([qr,qc])=>qr===r&&qc===c),bad=has&&att(_st.qs,r,c),dk=(r+c)%2===1;
    const cls=bad?'bg-rose-500/25 border-2 border-rose-500':has?'bg-violet-600/20 border-2 border-violet-500':dk?'bg-slate-200/70 dark:bg-slate-800/80':'glass-sub';
    out.push(`<button type="button" data-r="${r}" data-c="${c}" class="nq-c ${cls}">${has?'<span class="nq-q">👑</span>':''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-8 gap-1 max-w-[330px] mx-auto">${out.join('')}</div>`;
  _el.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.r),Number(b.dataset.c))));
}

export default {
  id:'n-queens',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  destroy(){_el=null;_ctx=null;}
};
