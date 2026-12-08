const BOARDS=[{"puzzle": [[-1, -1, -1, 1, 1, -1, 0, -1], [-1, -1, 1, 1, -1, -1, -1, 1], [1, -1, 0, -1, 1, 1, -1, 0], [-1, -1, -1, 0, 0, 1, 0, -1], [-1, -1, -1, 1, -1, -1, -1, -1], [1, -1, -1, -1, -1, -1, 1, -1], [-1, -1, -1, -1, -1, 1, -1, -1], [-1, -1, 1, 0, -1, -1, 1, -1]]}, {"puzzle": [[0, -1, -1, -1, 0, -1, -1, -1], [-1, 1, -1, -1, 1, -1, 0, 0], [1, 0, -1, -1, -1, 0, -1, -1], [1, -1, 0, -1, -1, 0, -1, 0], [-1, 0, 1, -1, -1, 1, -1, -1], [0, -1, -1, -1, -1, -1, 1, -1], [-1, -1, -1, -1, -1, -1, -1, -1], [1, 0, -1, 0, 0, -1, -1, -1]]}, {"puzzle": [[1, 1, 0, 0, -1, 0, 1, -1], [1, -1, -1, -1, 0, -1, -1, 1], [0, 0, 1, 1, -1, 0, -1, 1], [0, -1, -1, -1, 1, 0, 1, -1], [-1, -1, 0, -1, -1, -1, -1, -1], [-1, -1, -1, -1, 0, -1, -1, -1], [-1, -1, -1, -1, -1, -1, -1, -1], [-1, -1, -1, -1, -1, 1, -1, -1]]}, {"puzzle": [[1, 0, -1, -1, 0, 0, -1, -1], [-1, -1, -1, -1, -1, -1, -1, 0], [0, 1, -1, -1, 0, -1, -1, -1], [-1, 0, 1, 0, -1, -1, -1, -1], [-1, -1, -1, -1, -1, 0, -1, 0], [0, 1, 0, 1, -1, -1, 1, -1], [0, -1, -1, 1, -1, -1, -1, 1], [1, -1, -1, -1, -1, -1, -1, -1]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={fixed:B.puzzle.map(r=>r.map(v=>v!==-1)),grid:B.puzzle.map(r=>[...r]),moves:0,over:false};
  const filled=_st.grid.flat().filter(x=>x!==-1).length;
  _ctx?.setMetric(`${filled} / 64`);
  render();
}

function analyze(){
  const g=_st.grid,bad=new Set();
  for(let r=0;r<8;r++){
    let c0=0,c1=0;
    for(let c=0;c<8;c++){
      if(g[r][c]===0)c0++;else if(g[r][c]===1)c1++;
      if(c>=2&&g[r][c]!==-1&&g[r][c]===g[r][c-1]&&g[r][c]===g[r][c-2]){bad.add(`${r},${c}`);bad.add(`${r},${c-1}`);bad.add(`${r},${c-2}`);}
    }
    if(c0>4||c1>4)for(let c=0;c<8;c++)bad.add(`${r},${c}`);
  }
  for(let c=0;c<8;c++){
    let c0=0,c1=0;
    for(let r=0;r<8;r++){
      if(g[r][c]===0)c0++;else if(g[r][c]===1)c1++;
      if(r>=2&&g[r][c]!==-1&&g[r][c]===g[r-1][c]&&g[r][c]===g[r-2][c]){bad.add(`${r},${c}`);bad.add(`${r-1},${c}`);bad.add(`${r-2},${c}`);}
    }
    if(c0>4||c1>4)for(let r=0;r<8;r++)bad.add(`${r},${c}`);
  }
  // Duplicate complete rows/cols
  const rMap={},cMap={};
  for(let r=0;r<8;r++)if(g[r].every(x=>x!==-1)){const k=g[r].join('');if(rMap[k]!==undefined){for(let c=0;c<8;c++){bad.add(`${r},${c}`);bad.add(`${rMap[k]},${c}`);}}rMap[k]=r;}
  for(let c=0;c<8;c++){const col=g.map(r=>r[c]);if(col.every(x=>x!==-1)){const k=col.join('');if(cMap[k]!==undefined){for(let r=0;r<8;r++){bad.add(`${r},${c}`);bad.add(`${r},${cMap[k]}`);}}cMap[k]=c;}}
  const filled=g.flat().filter(x=>x!==-1).length;
  return {bad,filled,won:filled===64&&bad.size===0};
}

function tap(r,c){
  if(_st.over||_st.fixed[r][c])return;
  _st.grid[r][c]=_st.grid[r][c]===-1?0:_st.grid[r][c]===0?1:-1;
  _st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.filled} / 64`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:42},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{bad}=analyze(),cells=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const v=_st.grid[r][c],fx=_st.fixed[r][c],isB=bad.has(`${r},${c}`);
    const cls=isB?'bg-rose-500/30 border-rose-500 text-rose-400':fx?'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-400/40':v===0?'bg-sky-500/20 border-sky-400/50 text-sky-600 dark:text-sky-300':v===1?'bg-violet-500/25 border-violet-400/50 text-violet-700 dark:text-violet-300':'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-md border border-slate-300/35 dark:border-white/10 font-extrabold text-xs flex items-center justify-center ${cls}">${v===-1?'':v}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-8 gap-1 max-w-[330px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'takuzu',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
