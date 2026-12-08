let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-hn-style'))return;_si=true;const s=document.createElement('style');s.id='sp-hn-style';s.textContent=`
@keyframes hnDrop{0%{transform:translateY(-20px) scale(1.04)}65%{transform:translateY(2px)}100%{transform:translateY(0)}}
@keyframes hnShk{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.hn-d{height:22px;border-radius:9999px;box-shadow:inset 0 2px 4px rgba(255,255,255,.55),0 4px 10px -2px rgba(15,23,42,.3);transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.hn-up{transform:translateY(-14px) scale(1.05)}.hn-dn{animation:hnDrop .26s cubic-bezier(.34,1.56,.64,1)}.hn-shk{animation:hnShk .26s ease}`;document.head.appendChild(s);}

const N=5,MAX_MOVES=31;
const DS={
  1:{w:'32%',bg:'linear-gradient(135deg,#f472b6,#db2777)'},
  2:{w:'46%',bg:'linear-gradient(135deg,#fbbf24,#d97706)'},
  3:{w:'60%',bg:'linear-gradient(135deg,#34d399,#059669)'},
  4:{w:'76%',bg:'linear-gradient(135deg,#38bdf8,#2563eb)'},
  5:{w:'92%',bg:'linear-gradient(135deg,#a78bfa,#6d28d9)'}
};
let _el=null,_ctx=null,_st=null;

function initGame(){
  _st={pegs:[[5,4,3,2,1],[],[]],picked:null,moves:[],used:0,drop:null,shk:null,over:false};
  _ctx?.setMetric(`0 / ${MAX_MOVES}`);
  render();
}

function tap(pIdx){
  if(_st.over)return;
  _st.drop=null;_st.shk=null;
  if(_st.picked===null){
    if(!_st.pegs[pIdx].length)return;
    _st.picked=pIdx;render();return;
  }
  const f=_st.picked;_st.picked=null;
  if(f===pIdx){render();return;}
  const d=_st.pegs[f][_st.pegs[f].length-1],top=_st.pegs[pIdx][_st.pegs[pIdx].length-1];
  if(top!==undefined&&d>top){_st.shk=pIdx;render();setTimeout(()=>{_st.shk=null;},280);return;}
  _st.pegs[f].pop();_st.pegs[pIdx].push(d);
  _st.moves.push({from:f,to:pIdx});_st.used++;_st.drop=d;
  _ctx.setMetric(`${_st.used} / ${MAX_MOVES}`);
  render();
  if(_st.pegs[2].length===N){
    _st.over=true;
    setTimeout(()=>_ctx.win({moves:_st.moves},_st.used,'Harakat'),260);
  }else if(_st.used>=MAX_MOVES){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Aniq optimal ${MAX_MOVES} harakatda 5 halqa 3-ustunga ko‘chirilmadi.`,'🗼'),260);
  }
}

function render(){
  if(!_el)return;
  const cols=[0,1,2].map(p=>{
    const pk=_st.picked===p,sh=_st.shk===p;
    const ds=_st.pegs[p].map((d,i)=>{
      const isTop=i===_st.pegs[p].length-1;
      return `<div class="hn-d ${pk&&isTop?'hn-up':''} ${_st.drop===d&&isTop?'hn-dn':''}" style="width:${DS[d].w};background:${DS[d].bg}"></div>`;
    }).join('');
    return `<button type="button" data-p="${p}" class="relative flex flex-col items-center justify-end h-44 pt-4 pb-2 px-1 rounded-2xl transition ${pk?'bg-violet-500/15 ring-2 ring-violet-500':p===2?'bg-emerald-500/10 border border-emerald-400/35':'glass-sub'} ${sh?'hn-shk ring-2 ring-rose-500':''}">
      <div class="absolute bottom-7 top-5 w-2 rounded-full bg-slate-400/35 dark:bg-slate-600/60"></div>
      <div class="relative z-10 w-full flex flex-col-reverse items-center gap-1 mb-1">${ds}</div>
      <div class="w-full h-2 rounded-full bg-slate-400/55 dark:bg-slate-600"></div>
      <span class="text-[11px] font-extrabold mt-1 ${p===2?'text-emerald-600 dark:text-emerald-400':'text-slate-500'}">${p+1}${p===2?' ★':''}</span>
    </button>`;
  }).join('');
  _el.innerHTML=`<div class="grid grid-cols-3 gap-2.5 max-w-md mx-auto py-1">${cols}</div>`;
  _el.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.p))));
}

export default {
  id:'hanoi',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  destroy(){_el=null;_ctx=null;}
};
