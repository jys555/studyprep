const BOARDS=[{"cages": [{"cells": [[1, 2], [1, 3]], "op": "+", "target": 4}, {"cells": [[0, 0], [1, 0]], "op": "\u00d7", "target": 2}, {"cells": [[0, 2], [0, 1]], "op": "\u00d7", "target": 6}, {"cells": [[3, 2], [2, 2]], "op": "\u00d7", "target": 12}, {"cells": [[1, 1], [2, 1]], "op": "\u00f7", "target": 2}, {"cells": [[2, 3], [3, 3]], "op": "\u00f7", "target": 2}, {"cells": [[3, 1], [3, 0]], "op": "\u00d7", "target": 3}, {"cells": [[0, 3]], "op": "", "target": 4}, {"cells": [[2, 0]], "op": "", "target": 4}], "sol": [[1, 3, 2, 4], [2, 4, 1, 3], [4, 2, 3, 1], [3, 1, 4, 2]]}, {"cages": [{"cells": [[0, 3], [0, 2]], "op": "+", "target": 6}, {"cells": [[1, 3], [2, 3]], "op": "\u2212", "target": 1}, {"cells": [[2, 1], [2, 2]], "op": "+", "target": 5}, {"cells": [[0, 1], [0, 0]], "op": "\u00d7", "target": 3}, {"cells": [[3, 2], [3, 3]], "op": "\u2212", "target": 2}, {"cells": [[1, 1], [1, 0]], "op": "\u00f7", "target": 2}, {"cells": [[2, 0], [3, 0]], "op": "\u2212", "target": 1}, {"cells": [[1, 2]], "op": "", "target": 3}, {"cells": [[3, 1]], "op": "", "target": 4}], "sol": [[1, 3, 2, 4], [4, 2, 3, 1], [3, 1, 4, 2], [2, 4, 1, 3]]}, {"cages": [{"cells": [[2, 0], [1, 0]], "op": "+", "target": 4}, {"cells": [[0, 2], [1, 2]], "op": "\u2212", "target": 3}, {"cells": [[1, 3], [0, 3]], "op": "\u2212", "target": 1}, {"cells": [[3, 3], [2, 3]], "op": "+", "target": 5}, {"cells": [[3, 2], [3, 1]], "op": "\u2212", "target": 1}, {"cells": [[0, 1], [0, 0]], "op": "\u2212", "target": 2}, {"cells": [[2, 1], [2, 2]], "op": "\u00f7", "target": 2}, {"cells": [[3, 0]], "op": "", "target": 2}, {"cells": [[1, 1]], "op": "", "target": 3}], "sol": [[4, 2, 1, 3], [1, 3, 4, 2], [3, 1, 2, 4], [2, 4, 3, 1]]}, {"cages": [{"cells": [[3, 2], [2, 2]], "op": "\u2212", "target": 1}, {"cells": [[0, 0], [0, 1]], "op": "\u00d7", "target": 8}, {"cells": [[3, 0], [3, 1]], "op": "\u00d7", "target": 3}, {"cells": [[2, 3], [3, 3]], "op": "\u2212", "target": 1}, {"cells": [[0, 2], [1, 2]], "op": "+", "target": 3}, {"cells": [[0, 3], [1, 3]], "op": "\u00d7", "target": 12}, {"cells": [[2, 1], [1, 1]], "op": "+", "target": 5}, {"cells": [[1, 0], [2, 0]], "op": "\u2212", "target": 3}], "sol": [[2, 4, 1, 3], [1, 3, 2, 4], [4, 2, 3, 1], [3, 1, 4, 2]]}];
const CAGE_BG=['bg-violet-500/15','bg-sky-500/15','bg-emerald-500/15','bg-amber-500/15','bg-rose-500/15','bg-cyan-500/15','bg-fuchsia-500/15','bg-indigo-500/15','bg-lime-500/15'];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],cellInfo={};
  B.cages.forEach((cg,ci)=>{
    cg.cells.forEach(([r,c],j)=>cellInfo[`${r},${c}`]={ci,label:j===0?`${cg.target}${cg.op}`:''});
  });
  _st={B,cellInfo,grid:Array.from({length:4},()=>Array(4).fill(0)),sel:null,lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;if(_st.grid[r][c]>0)return;
  if(_st.B.sol[r][c]===v){
    _st.grid[r][c]=v;_st.sel=null;render();
    if(_st.grid.every(row=>row.every(x=>x>0))){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri raqam kiritildi.','🧮'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const cells=[];
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){
    const inf=_st.cellInfo[`${r},${c}`],v=_st.grid[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c;
    const cls=isS?'ring-2 ring-violet-500 bg-violet-500/25':CAGE_BG[inf.ci%CAGE_BG.length];
    cells.push(`<button type="button" data-rc="${r},${c}" class="relative aspect-square rounded-xl border border-slate-300/40 dark:border-white/15 font-extrabold text-lg flex items-center justify-center ${cls}">${inf.label?`<span class="absolute top-1 left-1.5 text-[10px] font-extrabold text-slate-600 dark:text-slate-300">${inf.label}</span>`:''}${v||''}</button>`);
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[290px] mx-auto"><div class="grid grid-cols-4 gap-1.5">${cells.join('')}</div><div class="flex justify-center gap-2">${[1,2,3,4].map(n=>`<button type="button" data-v="${n}" class="w-12 py-2.5 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-base text-slate-900 dark:text-white">${n}</button>`).join('')}</div></div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);if(!_st.over&&_st.grid[r][c]===0){_st.sel=[r,c];render();}}));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'calcudoku',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
