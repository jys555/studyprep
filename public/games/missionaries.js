let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-mc-style'))return;_si=true;const s=document.createElement('style');s.id='sp-mc-style';s.textContent=`
@keyframes mcWave{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
.mc-boat{transition:transform .48s cubic-bezier(.34,1.25,.64,1)}
.mc-river{background:linear-gradient(180deg,rgba(14,165,233,.18),rgba(2,132,199,.32))}`;document.head.appendChild(s);}

const MAX_MOVES=11;
let _el=null,_ctx=null,_st=null;

function initGame(){
  _st={ml:3,cl:3,boat:'L',selM:0,selC:0,moves:0,over:false};
  _ctx?.setMetric(`0 / ${MAX_MOVES}`);
  render();
}

function toggleSel(type){
  if(_st.over)return;
  const avail=type==='M'?(_st.boat==='L'?_st.ml:3-_st.ml):(_st.boat==='L'?_st.cl:3-_st.cl);
  const cur=type==='M'?_st.selM:_st.selC;
  const other=type==='M'?_st.selC:_st.selM;
  if(cur+other<2&&cur<avail){
    if(type==='M')_st.selM++;else _st.selC++;
  }else if(cur>0){
    if(type==='M')_st.selM=0;else _st.selC=0;
  }
  render();
}

function cross(){
  if(_st.over)return;
  const tot=_st.selM+_st.selC;
  if(tot<1||tot>2)return;
  if(_st.boat==='L'){_st.ml-=_st.selM;_st.cl-=_st.selC;_st.boat='R';}
  else{_st.ml+=_st.selM;_st.cl+=_st.selC;_st.boat='L';}
  _st.selM=0;_st.selC=0;_st.moves++;
  _ctx.setMetric(`${_st.moves} / ${MAX_MOVES}`);
  render();
  const mr=3-_st.ml,cr=3-_st.cl;
  if((_st.ml>0&&_st.cl>_st.ml)||(mr>0&&cr>mr)){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Xavfli holat!','Qaroqchilar soni olimlardan oshib ketdi.','🏴‍☠️'),260);
    return;
  }
  if(_st.ml===0&&_st.cl===0){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:11},_st.moves,'Yurish'),260);
    return;
  }
  if(_st.moves>=MAX_MOVES){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Yurishlar tugadi!',`Aniq optimal ${MAX_MOVES} yurishda barchasi o‘tkazilmadi.`,'⛵'),260);
  }
}

function render(){
  if(!_el)return;
  const mr=3-_st.ml,cr=3-_st.cl;
  const icons=(n,em)=>n?Array(n).fill(`<span class="text-xl">${em}</span>`).join(''):'<span class="text-xs text-slate-400">Bo‘sh</span>';
  const sideBtn=(side,type,em,cnt,sel)=>{
    const active=_st.boat===side;
    return `<button type="button" data-p="${type}" ${active&&!_st.over?'':'disabled'} class="w-full py-2 px-2.5 rounded-xl flex items-center justify-between text-xs font-extrabold transition ${sel>0?'bg-violet-600/20 border border-violet-500 text-violet-700 dark:text-violet-300':'glass-sub text-slate-800 dark:text-slate-100'} ${active?'':'opacity-60'}"><span>${em} ${type==='M'?'Olim':'Qaroqchi'} (${cnt})</span>${sel>0?`<span class="px-1.5 py-0.5 rounded-md bg-violet-600 text-white text-[10px]">+${sel}</span>`:''}</button>`;
  };
  _el.innerHTML=`<div class="space-y-3 max-w-md mx-auto">
    <div class="grid grid-cols-[1fr_76px_1fr] gap-2 items-center p-3 rounded-2xl mc-river border border-sky-400/25">
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold text-center text-slate-500 dark:text-slate-300">Chap qirg‘oq</div>
        <div class="flex justify-center flex-wrap gap-1 min-h-[28px]">${icons(_st.ml,'🧑‍🎓')}${icons(_st.cl,'🏴‍☠️')}</div>
        ${sideBtn('L','M','🧑‍🎓',_st.ml,_st.boat==='L'?_st.selM:0)}
        ${sideBtn('L','C','🏴‍☠️',_st.cl,_st.boat==='L'?_st.selC:0)}
      </div>
      <div class="flex flex-col items-center justify-center">
        <div class="mc-boat text-3xl" style="transform:translateX(${_st.boat==='L'?'-10px':'10px'})">⛵</div>
        <div class="text-[10px] font-bold text-sky-700 dark:text-sky-300 mt-1">${_st.selM+_st.selC}/2</div>
      </div>
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold text-center text-emerald-600 dark:text-emerald-400">O‘ng qirg‘oq</div>
        <div class="flex justify-center flex-wrap gap-1 min-h-[28px]">${icons(mr,'🧑‍🎓')}${icons(cr,'🏴‍☠️')}</div>
        ${sideBtn('R','M','🧑‍🎓',mr,_st.boat==='R'?_st.selM:0)}
        ${sideBtn('R','C','🏴‍☠️',cr,_st.boat==='R'?_st.selC:0)}
      </div>
    </div>
    <button id="mc-go" type="button" ${_st.selM+_st.selC<1||_st.over?'disabled':''} class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-extrabold transition">⛵ ${_st.boat==='L'?'O‘ng qirg‘oqqa suzish →':'← Chap qirg‘oqqa qaytish'}</button>
  </div>`;
  _el.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>toggleSel(b.dataset.p)));
  _el.querySelector('#mc-go')?.addEventListener('click',cross);
}

export default {
  id:'missionaries',showNewBtn:false,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame();},
  reset(){initGame();},
  destroy(){_el=null;_ctx=null;}
};
