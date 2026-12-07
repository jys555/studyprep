let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-bt-style'))return;_si=true;const s=document.createElement('style');s.id='sp-bt-style';s.textContent=`
@keyframes btFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes btFlame{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.12) rotate(4deg)}}
@keyframes btLR{0%{left:6%}100%{left:72%}}@keyframes btRL{0%{left:72%}100%{left:6%}}
.bt-river{background:linear-gradient(90deg,rgba(14,165,233,.18),rgba(56,189,248,.32),rgba(99,102,241,.2),rgba(14,165,233,.18));background-size:200% 100%;animation:btFlow 4.5s linear infinite}
.bt-flame{display:inline-block;animation:btFlame 1.2s ease-in-out infinite}
.bt-lr{animation:btLR .68s cubic-bezier(.45,0,.55,1) forwards}.bt-rl{animation:btRL .68s cubic-bezier(.45,0,.55,1) forwards}`;document.head.appendChild(s);}

const SCENARIOS=[
  {id:0,times:{A:1,B:2,C:5,D:8},limit:15},
  {id:1,times:{A:1,B:2,C:5,D:10},limit:17},
  {id:2,times:{A:1,B:2,C:7,D:10},limit:19}
];
let _el=null,_ctx=null,_busy=false,_scIdx=0,_st=null;

function resetState(next=false){
  _busy=false;
  if(next)_scIdx=(_scIdx+1)%SCENARIOS.length;
  const sc=SCENARIOS[_scIdx];
  _st={sc,pos:{A:0,B:0,C:0,D:0},torch:0,totalMin:0,selected:[],moves:[],crossing:null,over:false};
  _ctx?.setMetric(`0 / ${sc.limit}`);
  render();
}

function cross(){
  if(_busy||_st.over||_st.selected.length<1||_st.selected.length>2)return;
  _busy=true;
  const ppl=[..._st.selected],stepMax=Math.max(...ppl.map(p=>_st.sc.times[p])),dir=_st.torch===0?'lr':'rl';
  _st.crossing={ppl,dir};
  render();
  setTimeout(()=>{
    const ns=1-_st.torch;
    ppl.forEach(p=>{_st.pos[p]=ns;});
    _st.torch=ns;_st.totalMin+=stepMax;_st.moves.push(ppl);_st.selected=[];_st.crossing=null;_busy=false;
    _ctx.setMetric(`${_st.totalMin} / ${_st.sc.limit}`);
    const allR=Object.values(_st.pos).every(v=>v===1);
    if(_st.totalMin>_st.sc.limit){
      _st.over=true;render();
      _ctx.fail('Chiroq o‘chdi!',`${_st.totalMin} daq > ${_st.sc.limit} daq limit. Eng sekin ikki kishini (C va D) birga o‘tkazing.`,'🕯');
      return;
    }
    if(allR){
      _st.over=true;render();
      _ctx.win({scenarioId:_st.sc.id,moves:_st.moves},_st.totalMin,'Daqiqa');
    }else render();
  },700);
}

function render(){
  if(!_el)return;
  const sc=_st.sc,rem=Math.max(0,sc.limit-_st.totalMin),pct=Math.round(rem/sc.limit*100);
  const cSet=new Set(_st.crossing?.ppl||[]);
  const bank=s=>Object.keys(_st.pos).filter(p=>_st.pos[p]===s&&!cSet.has(p)).map(p=>{
    const sel=_st.selected.includes(p),dis=_busy||_st.over||_st.pos[p]!==_st.torch;
    return `<button type="button" data-bt="${p}" ${dis?'disabled':''} class="w-full py-2.5 px-2.5 rounded-xl text-xs font-extrabold transition flex justify-between ${sel?'bg-violet-600 text-white ring-2 ring-violet-400/60':dis?'glass-sub opacity-40 text-slate-500':'glass-sub text-slate-900 dark:text-white'}"><span>${p}</span><span class="opacity-80">${sc.times[p]}m</span></button>`;
  }).join('')||`<div class="text-[11px] text-slate-400 py-5 text-center">—</div>`;
  const walk=_st.crossing
    ?`<div class="absolute top-1/2 -translate-y-1/2 px-2 py-1 rounded-xl bg-violet-600 text-white text-[11px] font-extrabold shadow-lg ${_st.crossing.dir==='lr'?'bt-lr':'bt-rl'}">🔥 ${_st.crossing.ppl.join('+')}</div>`
    :`<div class="absolute top-1/2 -translate-y-1/2 text-xl ${_st.torch===0?'left-3':'right-3'}"><span class="bt-flame">🔥</span></div>`;
  _el.innerHTML=`<div class="space-y-3.5">
    <div class="flex items-center gap-3">
      <div class="flex-1 h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500" style="width:${pct}%"></div></div>
      <span class="text-xs font-extrabold text-amber-600 dark:text-amber-300 tabular-nums shrink-0">🔥 ${rem} daq</span>
    </div>
    <div class="bt-river rounded-2xl p-3 border border-sky-400/25">
      <div class="grid grid-cols-3 gap-2.5 items-stretch">
        <div class="glass-sub rounded-2xl p-2 space-y-2">${bank(0)}</div>
        <div class="relative flex items-center justify-center min-h-[148px]"><div class="w-full h-11 rounded-xl bg-amber-900/20 dark:bg-amber-200/10 border-y-2 border-amber-500/45 relative flex items-center">${walk}</div></div>
        <div class="glass-sub rounded-2xl p-2 space-y-2">${bank(1)}</div>
      </div>
    </div>
    <button id="bt-go" type="button" ${_busy||_st.over||!_st.selected.length?'disabled':''} class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-40 text-white text-xs font-extrabold shadow-md transition">${_st.torch===0?'🔥 O‘tish ➔':'⬅ 🔥 Qaytish'}</button>
  </div>`;
  _el.querySelectorAll('[data-bt]').forEach(b=>b.addEventListener('click',()=>{
    if(_busy||_st.over)return;const p=b.dataset.bt;if(_st.pos[p]!==_st.torch)return;
    const i=_st.selected.indexOf(p);if(i>-1)_st.selected.splice(i,1);else if(_st.selected.length<2)_st.selected.push(p);
    render();
  }));
  _el.querySelector('#bt-go')?.addEventListener('click',cross);
}

export default {
  id:'bridge-torch',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;resetState(false);},
  reset(){resetState(false);},
  newBoard(){resetState(true);},
  destroy(){_el=null;_ctx=null;_busy=false;}
};
