let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-mm-style'))return;_si=true;const s=document.createElement('style');s.id='sp-mm-style';s.textContent=`
@keyframes mmPop{0%{transform:scale(.5)}65%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes mmShk{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.mm-gem{border-radius:9999px;box-shadow:inset 0 2px 4px rgba(255,255,255,.65),inset 0 -3px 5px rgba(0,0,0,.28),0 4px 10px -3px rgba(0,0,0,.3);transition:transform .14s}
.mm-pop{animation:mmPop .22s cubic-bezier(.34,1.56,.64,1)}.mm-shk{animation:mmShk .26s ease}`;document.head.appendChild(s);}

const COLORS=['linear-gradient(145deg,#fb7185,#e11d48)','linear-gradient(145deg,#fbbf24,#ea580c)','linear-gradient(145deg,#34d399,#059669)','linear-gradient(145deg,#38bdf8,#2563eb)','linear-gradient(145deg,#c084fc,#7c3aed)','linear-gradient(145deg,#f472b6,#db2777)'];
const MAX_TRIES = 5;
let _el=null,_ctx=null,_st=null;

function evalG(sec,g){let e=0,n=0,sr=[],gr=[];for(let i=0;i<4;i++){if(g[i]===sec[i])e++;else{sr.push(sec[i]);gr.push(g[i]);}}for(const x of gr){const k=sr.indexOf(x);if(k!==-1){n++;sr.splice(k,1);}}return{e,n};}

function initGame(keep=false){
  const secret=keep&&_st?.secret?[..._st.secret]:Array.from({length:4},()=>Math.floor(Math.random()*6));
  _st={secret,rows:[],cur:[],over:false,shk:false};
  _ctx?.setMetric(`0 / ${MAX_TRIES}`);
  render();
}

function submit(){
  if(_st.over)return;
  if(_st.cur.length<4){_st.shk=true;render();setTimeout(()=>{_st.shk=false;},280);return;}
  const g=[..._st.cur],fb=evalG(_st.secret,g);
  _st.rows.push({g,fb});_st.cur=[];
  _ctx.setMetric(`${_st.rows.length} / ${MAX_TRIES}`);
  if(fb.e===4){
    _st.over=true;render();
    setTimeout(()=>_ctx.win({secret:_st.secret,guesses:_st.rows.map(r=>r.g)},_st.rows.length,'Urinish'),280);
  }else if(_st.rows.length>=MAX_TRIES){
    _st.over=true;render();
    setTimeout(()=>_ctx.fail('Urinishlar tugadi!',`${MAX_TRIES} urinishda yashirin kod topilmadi.`,'🔐'),280);
  }else render();
}

function render(){
  if(!_el)return;
  const secHtml=_st.secret.map(c=>_st.over?`<div class="w-8 h-8 mm-gem mm-pop" style="background:${COLORS[c]}"></div>`:`<div class="w-8 h-8 rounded-full glass-sub flex items-center justify-center text-xs font-extrabold text-slate-400">?</div>`).join('');
  const rowsHtml=_st.rows.map((r,i)=>{
    const gems=r.g.map(c=>`<div class="w-7 h-7 mm-gem" style="background:${COLORS[c]}"></div>`).join('');
    const pegs=[...Array(r.fb.e).fill('<span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>'),...Array(r.fb.n).fill('<span class="w-2.5 h-2.5 rounded-full bg-slate-300"></span>'),...Array(4-r.fb.e-r.fb.n).fill('<span class="w-2.5 h-2.5 rounded-full bg-slate-200/50 dark:bg-slate-700/70"></span>')].join('');
    return `<div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl glass-sub"><span class="text-[11px] font-extrabold text-slate-400 w-5">#${i+1}</span><div class="flex items-center gap-2">${gems}</div><div class="grid grid-cols-2 gap-1">${pegs}</div></div>`;
  }).join('');
  const slots=Array.from({length:4},(_,i)=>_st.cur[i]!==undefined?`<button type="button" data-rm="${i}" class="w-9 h-9 mm-gem mm-pop" style="background:${COLORS[_st.cur[i]]}"></button>`:`<div class="w-9 h-9 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600"></div>`).join('');
  const pal=COLORS.map((bg,i)=>`<button type="button" data-pk="${i}" ${_st.over?'disabled':''} class="w-10 h-10 mm-gem hover:scale-110 disabled:opacity-40" style="background:${bg}"></button>`).join('');
  _el.innerHTML=`<div class="max-w-sm mx-auto space-y-3">
    <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-violet-500/10 border border-violet-400/30"><span class="text-xs font-extrabold text-violet-700 dark:text-violet-300">${_st.over?'🔓 Kod':'🔒 Kod'}</span><div class="flex gap-2">${secHtml}</div></div>
    ${rowsHtml?`<div class="space-y-1.5 max-h-52 overflow-y-auto">${rowsHtml}</div>`:''}
    <div class="glass-sub rounded-2xl p-3 space-y-3 ${_st.shk?'mm-shk':''}"><div class="flex items-center justify-between gap-2"><div class="flex gap-2">${slots}</div><button id="mm-ok" type="button" ${_st.over?'disabled':''} class="px-3.5 py-2 rounded-xl bg-violet-600 disabled:opacity-40 text-white text-xs font-extrabold">Tekshirish</button></div><div class="flex justify-between pt-2 border-t border-slate-200/50 dark:border-white/10">${pal}</div></div>
  </div>`;
  _el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',()=>{if(!_st.over&&_st.cur.length<4){_st.cur.push(Number(b.dataset.pk));render();}}));
  _el.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{if(!_st.over){_st.cur.splice(Number(b.dataset.rm),1);render();}}));
  _el.querySelector('#mm-ok')?.addEventListener('click',submit);
}

export default {
  id:'mastermind',showNewBtn:true,allowUndo:true,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(false);},
  undo(){if(!_st.over&&_st.cur.length){_st.cur.pop();render();}},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
