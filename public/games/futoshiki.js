const BOARDS=[{"givens": [[0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [2, 0, 5, 0, 0], [0, 0, 0, 0, 5], [0, 0, 0, 0, 0]], "ineqs": [[2, 0, 2, 1], [0, 4, 1, 4], [0, 0, 0, 1], [3, 2, 3, 3], [3, 1, 3, 2], [4, 4, 3, 4], [3, 2, 2, 2], [2, 0, 3, 0], [4, 0, 4, 1]]}, {"givens": [[5, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 4, 5, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], "ineqs": [[2, 1, 1, 1], [3, 2, 2, 2], [0, 1, 0, 0], [4, 3, 3, 3], [4, 3, 4, 4], [2, 4, 1, 4], [1, 0, 0, 0], [2, 1, 2, 2], [3, 1, 2, 1]]}, {"givens": [[0, 0, 1, 0, 0], [3, 1, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 0]], "ineqs": [[0, 1, 0, 0], [3, 0, 3, 1], [2, 4, 1, 4], [1, 3, 1, 4], [2, 2, 2, 3], [1, 1, 2, 1], [3, 4, 4, 4], [2, 0, 1, 0], [0, 2, 0, 3]]}, {"givens": [[0, 5, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 5, 1, 0], [0, 0, 0, 0, 0], [3, 0, 0, 0, 0]], "ineqs": [[3, 4, 3, 3], [2, 3, 2, 2], [2, 0, 2, 1], [1, 2, 1, 1], [3, 1, 3, 0], [0, 0, 0, 1], [2, 0, 1, 0], [0, 4, 0, 3], [3, 2, 3, 1]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={fixed:B.givens.map(r=>r.map(v=>v>0)),grid:B.givens.map(r=>[...r]),ineqs:B.ineqs,sel:null,moves:0,over:false};
  const filled=_st.grid.flat().filter(Boolean).length;
  _ctx?.setMetric(`${filled} / 25`);
  render();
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
  let iqOk=true;
  for(const[r1,c1,r2,c2]of _st.ineqs){
    const v1=g[r1][c1],v2=g[r2][c2];
    if(v1&&v2&&!(v1<v2)){bad.add(`${r1},${c1}`);bad.add(`${r2},${c2}`);iqOk=false;}
  }
  const filled=g.flat().filter(Boolean).length;
  return {bad,filled,won:filled===25&&bad.size===0&&iqOk};
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;if(_st.fixed[r][c])return;
  _st.grid[r][c]=v;_st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.filled} / 25`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:21},_st.moves,'Harakat'),220);
  }
}

function getSign(r1,c1,r2,c2){
  for(const[a,b,c,d]of _st.ineqs){
    if(a===r1&&b===c1&&c===r2&&d===c2)return r1===r2?'‹':'∧';
    if(a===r2&&b===c2&&c===r1&&d===c1)return r1===r2?'›':'∨';
  }
  return '';
}

function render(){
  if(!_el)return;
  const{bad}=analyze(),items=[];
  for(let r=0;r<5;r++){
    for(let c=0;c<5;c++){
      const v=_st.grid[r][c],fx=_st.fixed[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c,isB=bad.has(`${r},${c}`);
      const cls=isB?'bg-rose-500/25 border-rose-500 text-rose-500':isS?'ring-2 ring-violet-500 bg-violet-500/15':fx?'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white':v?'bg-sky-500/15 text-slate-900 dark:text-white':'glass-sub';
      items.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 font-extrabold text-sm flex items-center justify-center ${cls}">${v||''}</button>`);
      if(c<4)items.push(`<div class="flex items-center justify-center font-extrabold text-amber-500 text-sm">${getSign(r,c,r,c+1)}</div>`);
    }
    if(r<4){
      for(let c=0;c<5;c++){
        items.push(`<div class="h-4 flex items-center justify-center font-extrabold text-amber-500 text-xs">${getSign(r,c,r+1,c)}</div>`);
        if(c<4)items.push('<div></div>');
      }
    }
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[325px] mx-auto"><div class="grid items-center gap-0.5" style="grid-template-columns:1fr 14px 1fr 14px 1fr 14px 1fr 14px 1fr">${items.join('')}</div><div class="flex justify-center gap-1.5">${[1,2,3,4,5].map(n=>`<button type="button" data-v="${n}" class="w-10 py-2 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-sm text-slate-900 dark:text-white">${n}</button>`).join('')}<button type="button" data-v="0" class="w-10 py-2 rounded-xl glass-sub text-rose-500 font-extrabold text-sm">✕</button></div></div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);if(!_st.over&&!_st.fixed[r][c]){_st.sel=[r,c];render();}}));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'futoshiki',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
