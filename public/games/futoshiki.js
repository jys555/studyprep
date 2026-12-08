const BOARDS=[{"givens": [[0, 0, 0, 0], [0, 0, 3, 0], [0, 0, 0, 0], [0, 2, 0, 0]], "ineqs": [[1, 0, 2, 0], [2, 2, 3, 2], [2, 3, 1, 3], [2, 3, 2, 2], [2, 0, 2, 1], [3, 1, 3, 2]], "sol": [[4, 3, 1, 2], [2, 1, 3, 4], [3, 4, 2, 1], [1, 2, 4, 3]]}, {"givens": [[0, 0, 2, 0], [4, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], "ineqs": [[3, 1, 3, 0], [2, 0, 2, 1], [3, 2, 3, 3], [1, 1, 1, 0], [0, 2, 0, 1], [2, 1, 1, 1]], "sol": [[3, 4, 2, 1], [4, 3, 1, 2], [1, 2, 4, 3], [2, 1, 3, 4]]}, {"givens": [[3, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0]], "ineqs": [[1, 1, 2, 1], [2, 1, 2, 2], [1, 1, 1, 2], [3, 0, 2, 0], [3, 3, 3, 2], [1, 3, 0, 3]], "sol": [[3, 2, 1, 4], [4, 1, 2, 3], [2, 3, 4, 1], [1, 4, 3, 2]]}, {"givens": [[0, 0, 0, 0], [0, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 3]], "ineqs": [[0, 1, 0, 0], [3, 3, 3, 2], [2, 3, 3, 3], [2, 2, 2, 3], [2, 2, 3, 2], [3, 0, 2, 0]], "sol": [[4, 3, 2, 1], [1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={fixed:B.givens.map(r=>r.map(v=>v>0)),grid:B.givens.map(r=>[...r]),ineqs:B.ineqs,sol:B.sol,sel:null,lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;
  if(_st.fixed[r][c]||_st.grid[r][c]>0)return;
  if(_st.sol[r][c]===v){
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
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri raqam kiritildi.','⚖️'),260);
    }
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
  const items=[];
  for(let r=0;r<4;r++){
    for(let c=0;c<4;c++){
      const v=_st.grid[r][c],fx=_st.fixed[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c;
      const cls=isS?'ring-2 ring-violet-500 bg-violet-500/15':fx?'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white':v?'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300':'glass-sub';
      items.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-xl font-extrabold text-base flex items-center justify-center ${cls}">${v||''}</button>`);
      if(c<3){
        const s=getSign(r,c,r,c+1);
        items.push(`<div class="flex items-center justify-center font-extrabold text-amber-500 text-lg">${s}</div>`);
      }
    }
    if(r<3){
      for(let c=0;c<4;c++){
        const s=getSign(r,c,r+1,c);
        items.push(`<div class="h-5 flex items-center justify-center font-extrabold text-amber-500 text-base">${s}</div>`);
        if(c<3)items.push('<div></div>');
      }
    }
  }
  _el.innerHTML=`<div class="space-y-3 max-w-[290px] mx-auto">
    <div class="grid items-center gap-1" style="grid-template-columns:1fr 18px 1fr 18px 1fr 18px 1fr">${items.join('')}</div>
    <div class="flex justify-center gap-2">${[1,2,3,4].map(n=>`<button type="button" data-v="${n}" class="w-12 py-2.5 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-base text-slate-900 dark:text-white">${n}</button>`).join('')}</div>
  </div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{
    const[r,c]=b.dataset.rc.split(',').map(Number);
    if(!_st.over&&!_st.fixed[r][c]&&_st.grid[r][c]===0){_st.sel=[r,c];render();}
  }));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'futoshiki',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
