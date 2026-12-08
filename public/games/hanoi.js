let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-hn-style'))return;_si=true;const s=document.createElement('style');s.id='sp-hn-style';s.textContent=`
@keyframes hnDrop{0%{transform:translateY(-20px) scale(1.04)}65%{transform:translateY(2px)}100%{transform:translateY(0)}}
@keyframes hnShk{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.hn-d{height:24px;border-radius:9999px;box-shadow:inset 0 2px 4px rgba(255,255,255,.55),0 4px 10px -2px rgba(15,23,42,.3);transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.hn-up{transform:translateY(-14px) scale(1.05)}.hn-dn{animation:hnDrop .26s cubic-bezier(.34,1.56,.64,1)}.hn-shk{animation:hnShk .26s ease}`;document.head.appendChild(s);}

const DS={1:{w:'36%',bg:'linear-gradient(135deg,#f472b6,#db2777)'},2:{w:'54%',bg:'linear-gradient(135deg,#fbbf24,#d97706)'},3:{w:'72%',bg:'linear-gradient(135deg,#38bdf8,#2563eb)'},4:{w:'92%',bg:'linear-gradient(135deg,#a78bfa,#6d28d9)'}};
const MAX_MOVES = 15; // Exact mathematical optimal 2^4 - 1 = 15!
let _el=null,_ctx=null,_st=null;

function initGame(){
  _st={pegs:[[5,4,3,2,1],[],[]],picked:null,moves:[],used:0,drop:null,shk:null,over:false};
  _ctx?.setMetric(`0 / ${MAX_MOVES}`);
  render();
}

function tap(pIdx){
  if(_st.over)return;
  _st.drop=null;_st.shk=null;
  if(_st.picked===null){if(!_st.pegs[pIdx].length)return;_st.picked=pIdx;render();return;}
  if(_st.picked===pIdx){_st.picked=null;render();return;}
  const from=_st.pegs[_st.picked],to=_st.pegs[pIdx],d=from[from.length-1],top=to[to.length-1];
  if(top!==undefined&&d>top){_st.shk=pIdx;render();return;}
  from.pop();to.push(d);_st.moves.push({from:_st.picked,to:pIdx});_st.used++;_st.drop={p:pIdx,d};_st.picked=null;
  _ctx.setMetric(`${_st.used} / ${MAX_MOVES}`);
  render();
  if(_st.pegs[2].length===4){
    _st.over=true;
    setTimeout(()=>_ctx.win({moves:_st.moves},_st.used,'Harakat'),260);
  }else if(_st.used>=MAX_MOVES){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Limit tugadi!',`Optimal 15 harakat ichida barcha halqalar 3-ustunga o‘tmadi.`,'🗼'),260);
  }
}

function render(){
  if(!_el)return;
  const html=_st.pegs.map((stk,pi)=>{
    const ds=[...stk].reverse().map((d,ri)=>`<div class="hn-d ${_st.picked===pi&&ri===0?'hn-up':''} ${_st.drop&&_st.drop.p===pi&&_st.drop.d===d?'hn-dn':''} mx-auto flex items-center justify-center text-[10px] font-extrabold text-white" style="width:${DS[d].w};background:${DS[d].bg}">${d}</div>`).join('');
    return `<button type="button" data-p="${pi}" class="glass-sub rounded-2xl p-2.5 pt-5 flex flex-col items-center justify-end min-h-[168px] relative transition ${_st.picked===pi?'ring-2 ring-violet-500/70 bg-violet-500/10':''} ${_st.shk===pi?'hn-shk border-rose-500':''}"><div class="absolute bottom-7 top-4 w-2 rounded-full bg-slate-300/70 dark:bg-slate-600/70"></div><div class="relative z-10 w-full flex flex-col gap-1.5 mb-2">${ds}</div><div class="w-full h-2 rounded-full bg-slate-400/50 dark:bg-slate-600/80"></div><span class="text-[10px] font-extrabold mt-1.5 ${pi===2?'text-emerald-500':'text-slate-400'}">${pi===2?'🎯 3':(pi+1)}</span></button>`;
  }).join('');
  _el.innerHTML=`<div class="grid grid-cols-3 gap-2.5">${html}</div>`;
  _el.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.p))));
}

export default {
  id:'hanoi',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  destroy(){_el=null;_ctx=null;}
};
