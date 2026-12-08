const BOARDS=[{"top": [3, 2, 3, 1], "bot": [2, 3, 1, 3], "left": [3, 2, 1, 2], "right": [1, 2, 3, 2], "sol": [[1, 3, 2, 4], [2, 4, 1, 3], [4, 2, 3, 1], [3, 1, 4, 2]]}, {"top": [1, 3, 3, 2], "bot": [3, 2, 1, 3], "left": [1, 2, 2, 3], "right": [2, 1, 3, 2], "sol": [[4, 1, 2, 3], [3, 2, 1, 4], [1, 4, 3, 2], [2, 3, 4, 1]]}, {"top": [2, 3, 2, 1], "bot": [3, 2, 1, 2], "left": [4, 1, 2, 2], "right": [1, 4, 2, 2], "sol": [[1, 2, 3, 4], [4, 3, 2, 1], [3, 4, 1, 2], [2, 1, 4, 3]]}, {"top": [3, 2, 2, 1], "bot": [1, 2, 2, 3], "left": [3, 2, 3, 1], "right": [1, 3, 2, 3], "sol": [[2, 1, 3, 4], [3, 4, 2, 1], [1, 2, 4, 3], [4, 3, 1, 2]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={B,grid:Array.from({length:4},()=>Array(4).fill(0)),sel:null,lives:3,over:false};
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
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri balandlik kiritildi.','🏙️'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const B=_st.B;
  let g=`<div class="grid grid-cols-6 gap-1.5 max-w-[290px] mx-auto items-center">`;
  g+=`<div></div>${B.top.map(n=>`<div class="text-xs font-extrabold text-center text-amber-500">${n}</div>`).join('')}<div></div>`;
  for(let r=0;r<4;r++){
    g+=`<div class="text-xs font-extrabold text-center text-amber-500">${B.left[r]}</div>`;
    for(let c=0;c<4;c++){
      const v=_st.grid[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c;
      g+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-xl font-extrabold text-base flex items-center justify-center ${isS?'ring-2 ring-violet-500 bg-violet-500/15':v?'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300':'glass-sub'}">${v||''}</button>`;
    }
    g+=`<div class="text-xs font-extrabold text-center text-amber-500">${B.right[r]}</div>`;
  }
  g+=`<div></div>${B.bot.map(n=>`<div class="text-xs font-extrabold text-center text-amber-500">${n}</div>`).join('')}<div></div></div>`;
  _el.innerHTML=`<div class="space-y-3">${g}<div class="flex justify-center gap-2">${[1,2,3,4].map(n=>`<button type="button" data-v="${n}" class="w-12 py-2.5 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-base text-slate-900 dark:text-white">${n}</button>`).join('')}</div></div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);if(!_st.over&&_st.grid[r][c]===0){_st.sel=[r,c];render();}}));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'towers',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
