const BOARDS=[{"grid": [1, 4, 0, 2, 0, 3, 3, 3, 3, 1, 0, 3, 0, 3, 3, 4, 0, 3, 2, 1, 4, 0, 2, 0, 0, 0, 4, 0, 3, 1, 3, 0, 4, 1, 3, 3], "opt": 7}, {"grid": [0, 0, 0, 2, 1, 2, 2, 4, 1, 4, 0, 4, 1, 3, 3, 4, 2, 4, 3, 4, 2, 0, 0, 2, 3, 2, 3, 3, 4, 1, 4, 1, 1, 1, 0, 1], "opt": 9}, {"grid": [1, 2, 0, 3, 3, 1, 0, 0, 0, 3, 4, 2, 0, 1, 4, 4, 2, 2, 1, 0, 2, 1, 0, 2, 2, 1, 1, 2, 2, 2, 0, 4, 2, 3, 4, 1], "opt": 8}];
const COLS=['#ef4444','#f59e0b','#10b981','#3b82f6','#a855f7'];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={grid:[...B.grid],used:0,max:B.opt,over:false};
  _ctx?.setMetric(`0 / ${_st.max}`);
  render();
}

function flood(newCol){
  if(_st.over||newCol===_st.grid[0])return;
  const old=_st.grid[0],q=[0],vis=new Set([0]);
  while(q.length){
    const u=q.pop();_st.grid[u]=newCol;
    const r=Math.floor(u/6),c=u%6;
    for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){
      const nr=r+dr,nc=c+dc,v=nr*6+nc;
      if(nr>=0&&nr<6&&nc>=0&&nc<6&&!vis.has(v)&&_st.grid[v]===old){vis.add(v);q.push(v);}
    }
  }
  _st.used++;
  _ctx.setMetric(`${_st.used} / ${_st.max}`);
  render();
  if(_st.grid.every(x=>x===newCol)){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:_st.max},_st.used,'Harakat'),220);
  }else if(_st.used>=_st.max){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Aniq BFS optimal ${_st.max} harakatda maydon birlashmadi.`,'🎨'),240);
  }
}

function render(){
  if(!_el)return;
  const cells=_st.grid.map(c=>`<div class="aspect-square rounded-md transition-colors duration-200" style="background:${COLS[c]}"></div>`).join('');
  const pal=COLS.map((bg,i)=>`<button type="button" data-c="${i}" ${i===_st.grid[0]||_st.over?'disabled':''} class="w-11 h-11 rounded-full shadow-md transition active:scale-90 disabled:opacity-30" style="background:${bg}"></button>`).join('');
  _el.innerHTML=`<div class="space-y-4 max-w-[290px] mx-auto"><div class="grid grid-cols-6 gap-1 p-2 rounded-2xl glass-sub">${cells}</div><div class="flex justify-center gap-2.5">${pal}</div></div>`;
  _el.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>flood(Number(b.dataset.c))));
}

export default {
  id:'flood-it',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
