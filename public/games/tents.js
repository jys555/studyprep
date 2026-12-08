const BOARDS=[{"trees": [[1, 0], [3, 0], [3, 4], [4, 1], [3, 3]], "rc": [0, 0, 2, 0, 3], "cc": [2, 0, 1, 1, 1], "sol": [[2, 0], [2, 3], [4, 0], [4, 2], [4, 4]]}, {"trees": [[1, 2], [2, 1], [2, 3], [3, 4], [1, 3]], "rc": [1, 1, 1, 1, 1], "cc": [0, 2, 0, 1, 2], "sol": [[0, 3], [1, 1], [2, 4], [3, 1], [4, 4]]}, {"trees": [[4, 3], [3, 0], [3, 3], [1, 1], [4, 1]], "rc": [1, 0, 2, 0, 2], "cc": [1, 1, 1, 1, 1], "sol": [[0, 1], [2, 0], [2, 3], [4, 2], [4, 4]]}, {"trees": [[3, 3], [1, 1], [4, 3], [3, 4], [3, 1]], "rc": [0, 1, 1, 1, 2], "cc": [2, 0, 1, 1, 1], "sol": [[1, 0], [2, 3], [3, 0], [4, 2], [4, 4]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={trees:new Set(B.trees.map(([r,c])=>`${r},${c}`)),sol:new Set(B.sol.map(([r,c])=>`${r},${c}`)),rc:B.rc,cc:B.cc,placed:new Set(),grass:new Set(),mode:'tent',lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function tap(r,c){
  const k=`${r},${c}`;
  if(_st.over||_st.trees.has(k)||_st.placed.has(k))return;
  if(_st.mode==='grass'){if(_st.grass.has(k))_st.grass.delete(k);else _st.grass.add(k);render();return;}
  if(_st.sol.has(k)){
    _st.grass.delete(k);_st.placed.add(k);render();
    if(_st.placed.size===_st.sol.size){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.grass.add(k);_st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri joyga chodir qo‘yildi.','⛺'),260);
    }
  }
}

function render(){
  if(!_el)return;
  let html=`<div class="space-y-3 max-w-[300px] mx-auto">
    <div class="flex justify-center gap-2">
      <button type="button" data-m="tent" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='tent'?'bg-violet-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">⛺ Chodir</button>
      <button type="button" data-m="grass" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='grass'?'bg-emerald-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">🌿 Maysa</button>
    </div>
    <div class="grid grid-cols-[26px_repeat(5,1fr)] gap-1.5 items-center">
      <div></div>${_st.cc.map(n=>`<div class="text-xs font-extrabold text-center text-slate-500 dark:text-slate-400">${n}</div>`).join('')}`;
  for(let r=0;r<5;r++){
    html+=`<div class="text-xs font-extrabold text-center text-slate-500 dark:text-slate-400">${_st.rc[r]}</div>`;
    for(let c=0;c<5;c++){
      const k=`${r},${c}`,isT=_st.trees.has(k),isP=_st.placed.has(k),isG=_st.grass.has(k);
      const cls=isT?'bg-emerald-500/20 border-emerald-400/40':isP?'bg-amber-500/25 border-amber-400':isG?'bg-emerald-500/10 text-emerald-500':'glass-sub';
      html+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 text-lg flex items-center justify-center ${cls}">${isT?'🌲':isP?'⛺':isG?'·':''}</button>`;
    }
  }
  html+='</div></div>';
  _el.innerHTML=html;
  _el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{_st.mode=b.dataset.m;render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'tents',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
