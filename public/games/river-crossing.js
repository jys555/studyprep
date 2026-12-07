let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-rc-style'))return;_si=true;const s=document.createElement('style');s.id='sp-rc-style';s.textContent=`
@keyframes rcW{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes rcLR{0%{left:6%}100%{left:66%}}@keyframes rcRL{0%{left:66%}100%{left:6%}}
.rc-w{background:linear-gradient(90deg,rgba(14,165,233,.18),rgba(56,189,248,.32),rgba(16,185,129,.2),rgba(14,165,233,.18));background-size:200% 100%;animation:rcW 4.2s linear infinite}
.rc-lr{animation:rcLR .62s cubic-bezier(.45,0,.55,1) forwards}.rc-rl{animation:rcRL .62s cubic-bezier(.45,0,.55,1) forwards}`;document.head.appendChild(s);}

const ITEMS=[{id:'wolf',lbl:'🐺 Bo‘ri'},{id:'goat',lbl:'🐐 Echki'},{id:'cabbage',lbl:'🥬 Karam'}];
const MAX_MOVES = 7; // Exact mathematical optimal = 7!
let _el=null,_ctx=null,_busy=false,_st=null;

function initGame(){
  _busy=false;
  _st={farmer:0,pos:{wolf:0,goat:0,cabbage:0},pass:null,moves:0,sail:null,over:false};
  _ctx?.setMetric(`0 / ${MAX_MOVES}`);
  render();
}

function hazard(){
  const aw=1-_st.farmer;
  if(_st.pos.wolf===aw&&_st.pos.goat===aw)return'🐺 Bo‘ri qarovsiz qolgan 🐐 Echkini yeb qo‘ydi!';
  if(_st.pos.goat===aw&&_st.pos.cabbage===aw)return'🐐 Echki qarovsiz qolgan 🥬 Karamni yeb qo‘ydi!';
  return'';
}

function sail(){
  if(_busy||_st.over)return;
  _busy=true;
  const p=_st.pass,dir=_st.farmer===0?'lr':'rl';
  _st.sail={p,dir};render();
  setTimeout(()=>{
    const ns=1-_st.farmer;
    _st.farmer=ns;if(p)_st.pos[p]=ns;_st.pass=null;_st.sail=null;_st.moves++;_busy=false;
    _ctx.setMetric(`${_st.moves} / ${MAX_MOVES}`);
    const hz=hazard();
    if(hz){
      _st.over=true;render();
      _ctx.fail('Xavfli holat!',hz,'🐺');
      return;
    }
    if(_st.farmer===1&&Object.values(_st.pos).every(v=>v===1)){
      _st.over=true;render();
      _ctx.win({movesCount:_st.moves,par:MAX_MOVES},_st.moves,'Yurish');
    }else if(_st.moves>=MAX_MOVES){
      _st.over=true;render();
      _ctx.fail('Yurish limiti tugadi!',`Optimal ${MAX_MOVES} yurishda barchasi o‘tmadi.`,'🛶');
    }else render();
  },640);
}

function render(){
  if(!_el)return;
  const side=s=>{
    const f=_st.farmer===s&&!_st.sail?`<div class="py-2 px-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-600 dark:text-amber-300 text-xs font-extrabold text-center">👨‍🌾 Dehqon</div>`:'';
    const bs=ITEMS.filter(it=>_st.pos[it.id]===s&&_st.sail?.p!==it.id).map(it=>{
      const sel=_st.pass===it.id,dis=_busy||_st.over||_st.farmer!==s;
      return `<button type="button" data-p="${it.id}" ${dis?'disabled':''} class="w-full py-2.5 px-2 rounded-xl text-xs font-extrabold transition ${sel?'bg-violet-600 text-white ring-2 ring-violet-400/60':dis?'glass-sub opacity-40 text-slate-500':'glass-sub text-slate-900 dark:text-white'}">${it.lbl}</button>`;
    }).join('');
    return f+bs||`<div class="text-[11px] text-slate-400 py-5 text-center">—</div>`;
  };
  const pi=_st.sail?.p?ITEMS.find(i=>i.id===_st.sail.p).lbl.split(' ')[0]:'';
  const boat=_st.sail?`<div class="absolute top-1/2 -translate-y-1/2 px-2 py-1 rounded-xl bg-violet-600 text-white text-xs font-extrabold shadow-lg ${_st.sail.dir==='lr'?'rc-lr':'rc-rl'}">🛶 👨‍🌾 ${pi}</div>`
    :`<div class="absolute top-1/2 -translate-y-1/2 text-2xl ${_st.farmer===0?'left-3':'right-3'}">🛶</div>`;
  _el.innerHTML=`<div class="space-y-3.5">
    <div class="rc-w rounded-2xl p-3 border border-sky-400/25"><div class="grid grid-cols-3 gap-2.5 items-stretch">
      <div class="glass-sub rounded-2xl p-2 space-y-2">${side(0)}</div>
      <div class="relative flex items-center justify-center min-h-[150px]">${boat}</div>
      <div class="glass-sub rounded-2xl p-2 space-y-2">${side(1)}</div>
    </div></div>
    <button id="rc-go" type="button" ${_busy||_st.over?'disabled':''} class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-40 text-white text-xs font-extrabold shadow-md">${_st.farmer===0?'🛶 O‘tish ➔':'⬅ 🛶 Qaytish'}</button>
  </div>`;
  _el.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{if(!_busy&&!_st.over){_st.pass=_st.pass===b.dataset.p?null:b.dataset.p;render();}}));
  _el.querySelector('#rc-go')?.addEventListener('click',sail);
}

export default {
  id:'river-crossing',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  destroy(){_el=null;_ctx=null;_busy=false;}
};
