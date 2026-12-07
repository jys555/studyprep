let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-wj-style'))return;_si=true;const s=document.createElement('style');s.id='sp-wj-style';s.textContent=`
@keyframes wjWave{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes wjSlosh{0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}60%{transform:rotate(2deg)}}
@keyframes wjStream{0%{stroke-dashoffset:48}100%{stroke-dashoffset:0}}
@keyframes wjPop{0%{transform:scale(.75)}65%{transform:scale(1.16)}100%{transform:scale(1)}}
.wj-wrap{display:flex;flex-direction:column;align-items:center;transition:transform .32s cubic-bezier(.34,1.56,.64,1)}
.wj-tr{transform:rotate(14deg) translate(6px,-6px)}.wj-tl{transform:rotate(-14deg) translate(-6px,-6px)}
.wj-neck{width:44%;height:12px;border:2.5px solid rgba(100,116,139,.55);border-bottom:none;border-radius:6px 6px 0 0}
.dark .wj-neck{border-color:rgba(203,213,225,.45)}
.wj-body{position:relative;border:2.5px solid rgba(100,116,139,.55);border-top:2px solid rgba(148,163,184,.35);border-radius:10px 10px 22px 22px;overflow:hidden;background:linear-gradient(135deg,rgba(255,255,255,.45),rgba(226,232,240,.2))}
.dark .wj-body{border-color:rgba(203,213,225,.45);background:linear-gradient(135deg,rgba(30,41,59,.65),rgba(15,23,42,.55))}
.wj-liq{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(56,189,248,.9),rgba(37,99,235,.92));transition:height .44s cubic-bezier(.22,1,.36,1)}
.wj-liq.slosh{animation:wjSlosh .5s ease}
.wj-wave{position:absolute;top:-9px;left:0;width:200%;height:12px;animation:wjWave 2.4s linear infinite}
.wj-pop{animation:wjPop .38s cubic-bezier(.34,1.56,.64,1)}
.wj-stream{stroke-dasharray:8 6;animation:wjStream .36s linear infinite}`;document.head.appendChild(s);}

const MAX_MOVES = 20;
let _el=null,_ctx=null,_busy=false,_st=null;

function resetState(){
  _busy=false;
  _st={a:0,b:0,targets:new Set(),moves:[],used:0,history:[],lastFound:null,anim:null,over:false};
  _ctx?.setMetric(`0 / ${MAX_MOVES}`);
  render();
}

function act(op){
  if(_busy||_st.over)return;
  _st.history.push({a:_st.a,b:_st.b,targets:new Set(_st.targets)});
  _st.lastFound=null;
  const isPour=op==='pourAtoB'||op==='pourBtoA';
  const run=()=>{
    if(op==='fillA')_st.a=9;
    else if(op==='fillB')_st.b=4;
    else if(op==='emptyA')_st.a=0;
    else if(op==='emptyB')_st.b=0;
    else if(op==='pourAtoB'){const t=Math.min(_st.a,4-_st.b);_st.a-=t;_st.b+=t;}
    else if(op==='pourBtoA'){const t=Math.min(_st.b,9-_st.a);_st.b-=t;_st.a+=t;}
    _st.moves.push(op);
    _st.used++;
    [_st.a,_st.b].forEach(v=>{if(v>=1&&v<=9&&!_st.targets.has(v)){_st.targets.add(v);_st.lastFound=v;}});
    _st.anim='slosh';
    _ctx.setMetric(`${_st.used} / ${MAX_MOVES}`);
    render();
    setTimeout(()=>{_st.anim=null;_busy=false;},340);
    if(_st.targets.size===9){
      _st.over=true;
      setTimeout(()=>_ctx.win({moves:_st.moves},_st.used,'Harakat'),380);
    }else if(_st.used>=MAX_MOVES){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`${MAX_MOVES} harakatda ${_st.targets.size}/9 hajm topildi.`,'💧'),380);
    }
  };
  if(isPour&&((op==='pourAtoB'&&_st.a>0&&_st.b<4)||(op==='pourBtoA'&&_st.b>0&&_st.a<9))){
    _busy=true;_st.anim=op;render();setTimeout(run,300);
  }else run();
}

function render(){
  if(!_el)return;
  const pA=Math.round(_st.a/9*100),pB=Math.round(_st.b/4*100);
  const wSvg=`<svg class="wj-wave" viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M0,6 Q25,0 50,6 T100,6 T150,6 T200,6 L200,12 L0,12 Z" fill="rgba(125,211,252,.85)"/></svg>`;
  const stream=_st.anim==='pourAtoB'?`<svg class="w-14 h-14 shrink-0" viewBox="0 0 80 80"><path class="wj-stream" d="M6,22 Q42,10 74,56" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/></svg>`
    :_st.anim==='pourBtoA'?`<svg class="w-14 h-14 shrink-0" viewBox="0 0 80 80"><path class="wj-stream" d="M74,36 Q38,14 6,48" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/></svg>`
    :`<div class="w-10 text-center text-slate-400/60 text-lg font-bold">⇄</div>`;
  const tHtml=Array.from({length:9},(_,i)=>i+1).map(n=>{
    const ok=_st.targets.has(n);
    return `<div class="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold transition ${_st.lastFound===n?'wj-pop':''} ${ok?'bg-emerald-500 text-white shadow-sm':'glass-sub text-slate-500 dark:text-slate-400'}">${n}L</div>`;
  }).join('');
  _el.innerHTML=`<div class="space-y-4">
    <div class="flex items-end justify-center gap-3 sm:gap-6 py-2">
      <div class="wj-wrap ${_st.anim==='pourAtoB'?'wj-tr':''}"><div class="text-xs font-extrabold text-slate-500 mb-1">9L</div><div class="wj-neck"></div><div class="wj-body w-[100px] h-[126px]"><div class="wj-liq ${_st.anim==='slosh'?'slosh':''}" style="height:${pA}%">${pA>0?wSvg:''}</div><div class="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white">${_st.a}/9</div></div></div>
      ${stream}
      <div class="wj-wrap ${_st.anim==='pourBtoA'?'wj-tl':''}"><div class="text-xs font-extrabold text-slate-500 mb-1">4L</div><div class="wj-neck"></div><div class="wj-body w-[80px] h-[90px]"><div class="wj-liq ${_st.anim==='slosh'?'slosh':''}" style="height:${pB}%">${pB>0?wSvg:''}</div><div class="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white">${_st.b}/4</div></div></div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
      <button type="button" data-wj="fillA" class="py-2.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 text-xs font-extrabold active:scale-95 transition">9L to‘ldirish</button>
      <button type="button" data-wj="fillB" class="py-2.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 text-xs font-extrabold active:scale-95 transition">4L to‘ldirish</button>
      <button type="button" data-wj="pourAtoB" class="py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-extrabold active:scale-95 transition">9L ➔ 4L</button>
      <button type="button" data-wj="pourBtoA" class="py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-xs font-extrabold active:scale-95 transition">4L ➔ 9L</button>
      <button type="button" data-wj="emptyA" class="py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 text-xs font-extrabold active:scale-95 transition">9L bo‘shatish</button>
      <button type="button" data-wj="emptyB" class="py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 text-xs font-extrabold active:scale-95 transition">4L bo‘shatish</button>
    </div>
    <div class="flex items-center justify-center flex-wrap gap-1.5 pt-2 border-t border-slate-200/50 dark:border-white/10">${tHtml}</div>
  </div>`;
  _el.querySelectorAll('[data-wj]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.wj)));
}

export default {
  id:'water-jug',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;resetState();},
  undo(){if(_busy||_st.over||!_st.history.length)return;const p=_st.history.pop();_st.a=p.a;_st.b=p.b;_st.targets=p.targets;_st.moves.pop();render();},
  reset(){resetState();},
  destroy(){_el=null;_ctx=null;_busy=false;}
};
