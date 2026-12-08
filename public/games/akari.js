const BOARDS=[{"walls": [[0, 5, 2], [1, 3, 2], [2, 6, -1], [3, 0, -1], [3, 1, 1], [3, 2, 0], [3, 3, 0], [3, 4, 0], [3, 5, -1], [3, 6, 0], [4, 0, 1], [5, 3, 1], [6, 1, 1]], "bulbs": 10}, {"walls": [[0, 0, 0], [0, 3, -1], [1, 5, 1], [2, 2, -1], [2, 5, -1], [3, 1, 0], [3, 5, 1], [4, 1, -1], [4, 4, -1], [5, 1, 2], [6, 3, 1], [6, 6, 1]], "bulbs": 10}, {"walls": [[0, 2, 2], [0, 4, 2], [1, 2, 0], [1, 3, 1], [1, 5, 1], [1, 6, 0], [5, 0, 2], [5, 1, 1], [5, 3, 2], [5, 4, 0], [6, 2, -1], [6, 4, -1]], "bulbs": 10}, {"walls": [[0, 5, 1], [1, 2, 4], [1, 6, 1], [2, 0, 1], [2, 3, 4], [3, 2, -1], [3, 4, 3], [4, 3, 4], [4, 6, -1], [5, 0, 1], [5, 4, 2], [6, 1, -1]], "bulbs": 15}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],walls=new Map();
  for(const[r,c,v]of B.walls)walls.set(`${r},${c}`,v);
  const totalWhite=49-walls.size;
  _st={walls,totalWhite,bulbs:new Set(),dots:new Set(),mode:'bulb',moves:0,over:false};
  updateMetric();
  render();
}

function computeState(){
  const lit=new Set(),conflictBulbs=new Set();
  for(const k of _st.bulbs){
    const[r,c]=k.split(',').map(Number);lit.add(k);
    for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){
      let nr=r+dr,nc=c+dc;
      while(nr>=0&&nr<7&&nc>=0&&nc<7&&!_st.walls.has(`${nr},${nc}`)){
        const nk=`${nr},${nc}`;
        lit.add(nk);
        if(_st.bulbs.has(nk)){conflictBulbs.add(k);conflictBulbs.add(nk);}
        nr+=dr;nc+=dc;
      }
    }
  }
  let allWallsOk=true;
  const wallStatus=new Map();
  for(const[wk,clue]of _st.walls){
    if(clue<0)continue;
    const[r,c]=wk.split(',').map(Number);
    let cnt=0;
    for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]])if(_st.bulbs.has(`${r+dr},${c+dc}`))cnt++;
    if(cnt>clue){wallStatus.set(wk,'err');allWallsOk=false;}
    else if(cnt===clue)wallStatus.set(wk,'ok');
    else{wallStatus.set(wk,'wait');allWallsOk=false;}
  }
  return {lit,conflictBulbs,wallStatus,allWallsOk};
}

function updateMetric(){
  const{lit}=computeState();
  _ctx?.setMetric(`${lit.size} / ${_st.totalWhite}`);
}

function tap(r,c){
  const k=`${r},${c}`;
  if(_st.over||_st.walls.has(k))return;
  if(_st.mode==='dot'){
    if(_st.bulbs.has(k))return;
    if(_st.dots.has(k))_st.dots.delete(k);else _st.dots.add(k);
    render();return;
  }
  _st.dots.delete(k);
  if(_st.bulbs.has(k))_st.bulbs.delete(k);
  else _st.bulbs.add(k);
  _st.moves++;
  const st=computeState();
  _ctx.setMetric(`${st.lit.size} / ${_st.totalWhite}`);
  render();
  if(st.lit.size===_st.totalWhite&&st.conflictBulbs.size===0&&st.allWallsOk){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:_st.bulbs.size},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{lit,conflictBulbs,wallStatus}=computeState(),cells=[];
  for(let r=0;r<7;r++)for(let c=0;c<7;c++){
    const k=`${r},${c}`;
    if(_st.walls.has(k)){
      const cl=_st.walls.get(k),ws=wallStatus.get(k);
      const tc=ws==='err'?'text-rose-400':ws==='ok'?'text-emerald-400':'text-white';
      cells.push(`<div class="aspect-square rounded-lg bg-slate-800 dark:bg-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center border border-slate-600/60 ${tc}">${cl>=0?cl:''}</div>`);
    }else{
      const isB=_st.bulbs.has(k),isC=conflictBulbs.has(k),isL=lit.has(k),isD=_st.dots.has(k);
      const cls=isC?'bg-rose-500/35 border-rose-500':isB?'bg-amber-400/35 border-amber-400':isL?'bg-amber-300/20 border-amber-300/40':'glass-sub';
      cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 text-sm sm:text-base flex items-center justify-center transition ${cls}">${isB?'💡':isD?'<span class="text-slate-400 font-bold">·</span>':''}</button>`);
    }
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[330px] mx-auto">
    <div class="flex justify-center gap-2">
      <button type="button" data-m="bulb" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='bulb'?'bg-amber-500 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">💡 Lampa</button>
      <button type="button" data-m="dot" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='dot'?'bg-violet-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">· Belgi</button>
    </div>
    <div class="grid grid-cols-7 gap-1">${cells.join('')}</div>
  </div>`;
  _el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{_st.mode=b.dataset.m;render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'akari',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
