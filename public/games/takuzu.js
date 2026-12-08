const BOARDS=[{"puzzle": [[0, -1, -1, 1, -1, -1], [-1, -1, -1, -1, -1, -1], [-1, -1, -1, 1, -1, 0], [-1, -1, -1, 1, -1, -1], [-1, -1, -1, -1, -1, 1], [0, -1, -1, -1, -1, -1]], "sol": [[0, 1, 0, 1, 0, 1], [1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 1, 0], [1, 0, 0, 1, 0, 1], [1, 0, 1, 0, 0, 1], [0, 1, 1, 0, 1, 0]]}, {"puzzle": [[-1, 0, -1, -1, -1, 1], [-1, -1, 0, -1, -1, -1], [-1, -1, 0, 1, -1, 1], [-1, -1, -1, -1, -1, 1], [-1, 0, -1, -1, 0, -1], [-1, -1, -1, -1, -1, -1]], "sol": [[1, 0, 1, 0, 0, 1], [1, 1, 0, 0, 1, 0], [0, 1, 0, 1, 0, 1], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 0, 0], [0, 1, 0, 1, 1, 0]]}, {"puzzle": [[-1, 0, -1, -1, -1, -1], [1, -1, -1, 1, -1, 0], [-1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, 1, -1], [-1, -1, -1, -1, -1, 0], [0, -1, -1, 0, -1, 0]], "sol": [[1, 0, 1, 0, 0, 1], [1, 0, 0, 1, 1, 0], [0, 1, 0, 1, 0, 1], [0, 0, 1, 0, 1, 1], [1, 1, 0, 1, 0, 0], [0, 1, 1, 0, 1, 0]]}, {"puzzle": [[-1, -1, 0, 0, -1, -1], [-1, -1, -1, -1, -1, 1], [0, -1, -1, -1, -1, -1], [-1, 1, -1, -1, 1, -1], [-1, -1, -1, -1, -1, -1], [-1, -1, 0, -1, -1, -1]], "sol": [[1, 1, 0, 0, 1, 0], [1, 0, 1, 0, 0, 1], [0, 0, 1, 1, 0, 1], [0, 1, 0, 1, 1, 0], [1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 1]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={fixed:B.puzzle.map(r=>r.map(v=>v!==-1)),grid:B.puzzle.map(r=>[...r]),sol:B.sol,sel:null,lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;
  if(_st.fixed[r][c]||_st.grid[r][c]!==-1)return;
  if(_st.sol[r][c]===v){
    _st.grid[r][c]=v;_st.sel=null;render();
    if(_st.grid.every(row=>row.every(x=>x!==-1))){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri raqam kiritildi.','0️⃣'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const cells=[];
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
    const v=_st.grid[r][c],fx=_st.fixed[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c;
    const cls=isS?'ring-2 ring-violet-500 bg-violet-500/15':fx?'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white':v===0?'bg-sky-500/20 text-sky-700 dark:text-sky-300':v===1?'bg-violet-500/20 text-violet-700 dark:text-violet-300':'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg font-extrabold text-sm flex items-center justify-center ${cls}">${v===-1?'':v}</button>`);
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[300px] mx-auto">
    <div class="grid grid-cols-6 gap-1.5">${cells.join('')}</div>
    <div class="flex justify-center gap-3">
      <button type="button" data-v="0" class="w-16 py-2.5 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-700 dark:text-sky-300 font-extrabold text-base">0</button>
      <button type="button" data-v="1" class="w-16 py-2.5 rounded-xl bg-violet-500/20 border border-violet-400/50 text-violet-700 dark:text-violet-300 font-extrabold text-base">1</button>
    </div>
  </div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{
    const[r,c]=b.dataset.rc.split(',').map(Number);
    if(!_st.over&&!_st.fixed[r][c]&&_st.grid[r][c]===-1){_st.sel=[r,c];render();}
  }));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'takuzu',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
