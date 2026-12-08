const BOARDS=[{"cages": [{"cells": [[4, 3], [4, 4], [4, 2]], "op": "\u00d7", "target": 30}, {"cells": [[3, 1], [2, 1]], "op": "\u2212", "target": 1}, {"cells": [[0, 2], [0, 3]], "op": "\u2212", "target": 2}, {"cells": [[2, 3], [2, 4], [3, 3]], "op": "+", "target": 8}, {"cells": [[1, 3], [1, 4]], "op": "\u2212", "target": 1}, {"cells": [[1, 0], [2, 0]], "op": "\u00d7", "target": 20}, {"cells": [[2, 2], [1, 2]], "op": "\u00d7", "target": 10}, {"cells": [[4, 0], [3, 0]], "op": "+", "target": 3}, {"cells": [[4, 1]], "op": "", "target": 4}, {"cells": [[0, 0], [0, 1], [1, 1]], "op": "\u00d7", "target": 15}, {"cells": [[0, 4]], "op": "", "target": 1}, {"cells": [[3, 4]], "op": "", "target": 5}, {"cells": [[3, 2]], "op": "", "target": 1}]}, {"cages": [{"cells": [[1, 4], [0, 4]], "op": "\u2212", "target": 3}, {"cells": [[1, 0], [0, 0]], "op": "\u00f7", "target": 4}, {"cells": [[0, 1], [1, 1]], "op": "\u00d7", "target": 8}, {"cells": [[3, 2], [4, 2]], "op": "+", "target": 9}, {"cells": [[2, 4], [3, 4]], "op": "\u00d7", "target": 3}, {"cells": [[2, 3], [2, 2], [3, 3]], "op": "\u00d7", "target": 8}, {"cells": [[0, 3], [0, 2]], "op": "\u2212", "target": 2}, {"cells": [[1, 3], [1, 2]], "op": "\u00d7", "target": 15}, {"cells": [[4, 1], [4, 0]], "op": "\u00d7", "target": 3}, {"cells": [[2, 1], [3, 1]], "op": "\u2212", "target": 2}, {"cells": [[4, 3], [4, 4]], "op": "\u00f7", "target": 2}, {"cells": [[2, 0], [3, 0]], "op": "\u00d7", "target": 10}]}, {"cages": [{"cells": [[1, 1], [2, 1], [3, 1]], "op": "\u00d7", "target": 24}, {"cells": [[1, 0], [2, 0]], "op": "\u2212", "target": 3}, {"cells": [[3, 0], [4, 0], [4, 1]], "op": "\u00d7", "target": 15}, {"cells": [[0, 0], [0, 1]], "op": "+", "target": 7}, {"cells": [[1, 4], [0, 4], [0, 3]], "op": "+", "target": 7}, {"cells": [[0, 2], [1, 2]], "op": "+", "target": 8}, {"cells": [[2, 3], [3, 3]], "op": "\u00d7", "target": 10}, {"cells": [[4, 4], [4, 3]], "op": "\u00d7", "target": 12}, {"cells": [[3, 4], [2, 4]], "op": "+", "target": 6}, {"cells": [[2, 2], [3, 2]], "op": "+", "target": 5}, {"cells": [[1, 3]], "op": "", "target": 3}, {"cells": [[4, 2]], "op": "", "target": 2}]}, {"cages": [{"cells": [[2, 0], [2, 1]], "op": "\u00f7", "target": 4}, {"cells": [[0, 0], [0, 1]], "op": "\u00d7", "target": 6}, {"cells": [[3, 0], [4, 0], [4, 1]], "op": "\u00d7", "target": 50}, {"cells": [[1, 3], [2, 3]], "op": "\u00d7", "target": 20}, {"cells": [[1, 0], [1, 1]], "op": "\u00f7", "target": 3}, {"cells": [[3, 4], [2, 4], [1, 4]], "op": "\u00d7", "target": 30}, {"cells": [[2, 2], [3, 2], [3, 3]], "op": "\u00d7", "target": 6}, {"cells": [[4, 2], [4, 3], [4, 4]], "op": "\u00d7", "target": 12}, {"cells": [[0, 3], [0, 2]], "op": "\u00d7", "target": 5}, {"cells": [[1, 2]], "op": "", "target": 2}, {"cells": [[0, 4]], "op": "", "target": 4}, {"cells": [[3, 1]], "op": "", "target": 4}]}];
const CAGE_BG=['bg-violet-500/15','bg-sky-500/15','bg-emerald-500/15','bg-amber-500/15','bg-rose-500/15','bg-cyan-500/15','bg-fuchsia-500/15','bg-indigo-500/15','bg-lime-500/15','bg-orange-500/15','bg-teal-500/15','bg-pink-500/15'];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],cellInfo={};
  B.cages.forEach((cg,ci)=>{
    cg.cells.forEach(([r,c],j)=>cellInfo[`${r},${c}`]={ci,label:j===0?`${cg.target}${cg.op}`:''});
  });
  _st={B,cellInfo,grid:Array.from({length:5},()=>Array(5).fill(0)),sel:null,moves:0,over:false};
  _ctx?.setMetric('0 / 25');
  render();
}

function cageOk(cg,g){
  const vals=cg.cells.map(([r,c])=>g[r][c]);
  if(vals.some(v=>v===0))return null;
  if(cg.op==='')return vals[0]===cg.target;
  if(cg.op==='+')return vals.reduce((a,b)=>a+b,0)===cg.target;
  if(cg.op==='×')return vals.reduce((a,b)=>a*b,1)===cg.target;
  if(cg.op==='−')return Math.abs(vals[0]-vals[1])===cg.target;
  if(cg.op==='÷'){const mx=Math.max(vals[0],vals[1]),mn=Math.min(vals[0],vals[1]);return mx%mn===0&&mx/mn===cg.target;}
  return false;
}

function analyze(){
  const g=_st.grid,bad=new Set();
  for(let i=0;i<5;i++){
    const rc={},cc={};
    for(let j=0;j<5;j++){
      const rv=g[i][j],cv=g[j][i];
      if(rv){if(rc[rv]){bad.add(`${i},${j}`);bad.add(rc[rv]);}rc[rv]=`${i},${j}`;}
      if(cv){if(cc[cv]){bad.add(`${j},${i}`);bad.add(cc[cv]);}cc[cv]=`${j},${i}`;}
    }
  }
  let allCagesOk=true;
  for(const cg of _st.B.cages){
    const r=cageOk(cg,g);
    if(r===false){cg.cells.forEach(([rr,cc])=>bad.add(`${rr},${cc}`));allCagesOk=false;}
    else if(r===null)allCagesOk=false;
  }
  const filled=g.flat().filter(Boolean).length;
  return {bad,filled,won:filled===25&&bad.size===0&&allCagesOk};
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;_st.grid[r][c]=v;_st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.filled} / 25`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:25},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{bad}=analyze(),cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const inf=_st.cellInfo[`${r},${c}`],v=_st.grid[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c,isB=bad.has(`${r},${c}`);
    const cls=isB?'bg-rose-500/30 border-rose-500 text-rose-500':isS?'ring-2 ring-violet-500 bg-violet-500/25':CAGE_BG[inf.ci%CAGE_BG.length];
    cells.push(`<button type="button" data-rc="${r},${c}" class="relative aspect-square rounded-lg border border-slate-300/40 dark:border-white/15 font-extrabold text-sm flex items-center justify-center ${cls}">${inf.label?`<span class="absolute top-0.5 left-1 text-[9px] font-extrabold text-slate-600 dark:text-slate-300">${inf.label}</span>`:''}${v||''}</button>`);
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[320px] mx-auto"><div class="grid grid-cols-5 gap-1">${cells.join('')}</div><div class="flex justify-center gap-1.5">${[1,2,3,4,5].map(n=>`<button type="button" data-v="${n}" class="w-10 py-2 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-sm text-slate-900 dark:text-white">${n}</button>`).join('')}<button type="button" data-v="0" class="w-10 py-2 rounded-xl glass-sub text-rose-500 font-extrabold text-sm">✕</button></div></div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);if(!_st.over){_st.sel=[r,c];render();}}));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'calcudoku',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
