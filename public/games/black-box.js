const N=8,MAX_LASERS=18,ATOMS=5;
let _el=null,_ctx=null,_st=null;

function traceRay(atoms,side,idx){
  let r,c,dr,dc;
  if(side==='T'){r=-1;c=idx;dr=1;dc=0;}
  else if(side==='B'){r=N;c=idx;dr=-1;dc=0;}
  else if(side==='L'){r=idx;c=-1;dr=0;dc=1;}
  else{r=idx;c=N;dr=0;dc=-1;}
  const has=(rr,cc)=>rr>=0&&rr<N&&cc>=0&&cc<N&&atoms.has(`${rr},${cc}`);
  if(has(r+dr,c+dc))return {type:'H'};
  if(has(r+dr-dc,c+dc+dr)||has(r+dr+dc,c+dc-dr))return {type:'R'};
  r+=dr;c+=dc;
  for(let step=0;step<80;step++){
    if(has(r+dr,c+dc))return {type:'H'};
    const fl=has(r+dr-dc,c+dc+dr),fr=has(r+dr+dc,c+dc-dr);
    if(fl&&fr)return {type:'R'};
    if(fl){const ndr=dc,ndc=-dr;dr=ndr;dc=ndc;}
    else if(fr){const ndr=-dc,ndc=dr;dr=ndr;dc=ndc;}
    else{r+=dr;c+=dc;}
    if(r<0)return {type:'E',out:`T${c}`};
    if(r>=N)return {type:'E',out:`B${c}`};
    if(c<0)return {type:'E',out:`L${r}`};
    if(c>=N)return {type:'E',out:`R${r}`};
  }
  return {type:'R'};
}

function initGame(keep=false){
  let atoms;
  if(keep&&_st?.atoms)atoms=new Set(_st.atoms);
  else{
    atoms=new Set();
    while(atoms.size<ATOMS)atoms.add(`${Math.floor(Math.random()*N)},${Math.floor(Math.random()*N)}`);
  }
  _st={atoms,guesses:new Set(),ports:{},used:0,pairId:1,over:false};
  _ctx?.setMetric(`0 / ${MAX_LASERS}`);
  render();
}

function fire(key){
  if(_st.over||_st.ports[key]||_st.used>=MAX_LASERS)return;
  const res=traceRay(_st.atoms,key[0],Number(key[1]));
  _st.used++;
  if(res.type==='H')_st.ports[key]='H';
  else if(res.type==='R'||res.out===key)_st.ports[key]='R';
  else{const tag=String(_st.pairId++);_st.ports[key]=tag;_st.ports[res.out]=tag;}
  _ctx.setMetric(`${_st.used} / ${MAX_LASERS}`);
  render();
}

function toggleAtom(k){
  if(_st.over)return;
  if(_st.guesses.has(k))_st.guesses.delete(k);
  else if(_st.guesses.size<ATOMS)_st.guesses.add(k);
  render();
}

function submit(){
  if(_st.over||_st.guesses.size!==ATOMS)return;
  _st.over=true;
  let ok=true;
  for(const a of _st.atoms)if(!_st.guesses.has(a))ok=false;
  render();
  if(ok)setTimeout(()=>_ctx.win({movesCount:_st.used,par:12},_st.used,'Lazer'),240);
  else setTimeout(()=>_ctx.fail('Noto‘g‘ri joylashuv!','5 ta yashirin atom aniq topilmadi.','🔬'),260);
}

function portBtn(k){
  const v=_st.ports[k];
  const cls=v==='H'?'bg-rose-500 text-white':v==='R'?'bg-amber-500 text-white':v?'bg-sky-500 text-white':'glass-sub text-slate-500 hover:bg-violet-500/20';
  return `<button type="button" data-port="${k}" class="aspect-square rounded text-[9px] font-extrabold flex items-center justify-center ${cls}">${v||'•'}</button>`;
}

function render(){
  if(!_el)return;
  let grid=`<div class="grid grid-cols-10 gap-0.5 max-w-[335px] mx-auto">`;
  grid+=`<div></div>${[0,1,2,3,4,5,6,7].map(i=>portBtn(`T${i}`)).join('')}<div></div>`;
  for(let r=0;r<N;r++){
    grid+=portBtn(`L${r}`);
    for(let c=0;c<N;c++){
      const k=`${r},${c}`,g=_st.guesses.has(k),a=_st.atoms.has(k);
      let ic='',cls='bg-slate-900/80 dark:bg-slate-950 border border-slate-700/60';
      if(_st.over){
        if(a&&g){ic='⚛️';cls='bg-emerald-500/30 border-emerald-400';}
        else if(a){ic='⚛️';cls='bg-amber-500/30 border-amber-400';}
        else if(g){ic='✕';cls='bg-rose-500/30 border-rose-400 text-rose-300';}
      }else if(g){ic='⚛️';cls='bg-violet-600/35 border-violet-400';}
      grid+=`<button type="button" data-cell="${k}" class="aspect-square rounded text-[11px] font-extrabold flex items-center justify-center ${cls}">${ic}</button>`;
    }
    grid+=portBtn(`R${r}`);
  }
  grid+=`<div></div>${[0,1,2,3,4,5,6,7].map(i=>portBtn(`B${i}`)).join('')}<div></div></div>`;
  _el.innerHTML=`<div class="space-y-3">${grid}<div class="flex justify-center"><button type="button" id="bb-ok" ${_st.guesses.size!==ATOMS||_st.over?'disabled':''} class="px-5 py-2 rounded-xl bg-violet-600 disabled:opacity-40 text-white text-xs font-extrabold">Tekshirish (${_st.guesses.size}/${ATOMS})</button></div></div>`;
  _el.querySelectorAll('[data-port]').forEach(b=>b.addEventListener('click',()=>fire(b.dataset.port)));
  _el.querySelectorAll('[data-cell]').forEach(b=>b.addEventListener('click',()=>toggleAtom(b.dataset.cell)));
  _el.querySelector('#bb-ok')?.addEventListener('click',submit);
}

export default {
  id:'black-box',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
