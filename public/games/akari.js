const BOARDS=[{"walls": [[0, 0, 0], [0, 3, 1], [2, 2, 4], [3, 1, 4], [3, 4, 1], [4, 2, 2]], "sol": [[0, 4], [1, 2], [2, 1], [2, 3], [3, 0], [3, 2], [4, 1], [4, 4]]}, {"walls": [[0, 1, 2], [1, 0, 1], [1, 1, 0], [2, 4, 2], [3, 1, 0], [4, 2, 0]], "sol": [[0, 0], [0, 2], [1, 4], [2, 3], [4, 0], [4, 4]]}, {"walls": [[0, 1, 0], [1, 1, 1], [2, 0, 1], [2, 1, 0], [2, 3, 2], [4, 4, 1]], "sol": [[1, 0], [1, 3], [2, 4], [3, 2], [4, 3]]}, {"walls": [[0, 2, 1], [0, 4, 1], [1, 4, 0], [2, 0, 0], [2, 2, 0], [2, 3, 1]], "sol": [[0, 0], [0, 3], [1, 1], [3, 3], [4, 4]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  const walls=new Map();for(const[r,c,v]of B.walls)walls.set(`${r},${c}`,v);
  _st={walls,sol:new Set(B.sol.map(([r,c])=>`${r},${c}`)),bulbs:new Set(),lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function litSet(){
  const s=new Set();
  for(const k of _st.bulbs){
    const[r,c]=k.split(',').map(Number);s.add(k);
    for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){
      let nr=r+dr,nc=c+dc;
      while(nr>=0&&nr<5&&nc>=0&&nc<5&&!_st.walls.has(`${nr},${nc}`)){s.add(`${nr},${nc}`);nr+=dr;nc+=dc;}
    }
  }
  return s;
}

function tap(r,c){
  const k=`${r},${c}`;
  if(_st.over||_st.walls.has(k)||_st.bulbs.has(k))return;
  if(_st.sol.has(k)){
    _st.bulbs.add(k);render();
    if(_st.bulbs.size===_st.sol.size){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri joyga lampa qo‘yildi.','🔦'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const lit=litSet(),cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const k=`${r},${c}`,isW=_st.walls.has(k),isB=_st.bulbs.has(k),isL=lit.has(k);
    if(isW){
      const cl=_st.walls.get(k);
      cells.push(`<div class="aspect-square rounded-lg bg-slate-800 dark:bg-slate-950 text-white font-extrabold text-sm flex items-center justify-center border border-slate-600/60">${cl>=0?cl:''}</div>`);
    }else{
      const cls=isB?'bg-amber-400/35 border-amber-400':isL?'bg-amber-300/20 border-amber-300/40':'glass-sub';
      cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 text-lg flex items-center justify-center ${cls}">${isB?'💡':''}</button>`);
    }
  }
  _el.innerHTML=`<div class="grid grid-cols-5 gap-1.5 max-w-[300px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'akari',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
