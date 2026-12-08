const PATTERNS=[[[0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 1, 0, 0, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [1, 1, 0, 1, 1, 0, 1, 1], [1, 0, 0, 1, 1, 0, 0, 1], [0, 0, 1, 0, 0, 1, 0, 0]], [[0, 0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 0, 0, 1, 1, 0], [1, 1, 0, 1, 1, 0, 1, 1], [1, 1, 0, 1, 1, 0, 1, 1], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0]], [[1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 1, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1]], [[0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 0, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1]]];
function runs(a){const r=[];let c=0;for(const v of a){if(v)c++;else if(c){r.push(c);c=0;}}if(c)r.push(c);return r.length?r:[0];}
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%PATTERNS.length;
  const p=PATTERNS[_idx];
  const rClues=p.map(row=>runs(row));
  const cClues=Array.from({length:8},(_,c)=>runs(p.map(row=>row[c])));
  _st={rClues,cClues,grid:Array.from({length:8},()=>Array(8).fill(0)),mode:'fill',moves:0,over:false};
  _ctx?.setMetric('0 / 16');
  render();
}

function analyze(){
  const rOk=_st.rClues.map((cl,r)=>eq(runs(_st.grid[r].map(v=>v===1?1:0)),cl));
  const cOk=_st.cClues.map((cl,c)=>eq(runs(_st.grid.map(row=>row[c]===1?1:0)),cl));
  const done=rOk.filter(Boolean).length+cOk.filter(Boolean).length;
  return {rOk,cOk,done,won:done===16};
}

function tap(r,c){
  if(_st.over)return;
  if(_st.mode==='fill')_st.grid[r][c]=_st.grid[r][c]===1?0:1;
  else _st.grid[r][c]=_st.grid[r][c]===-1?0:-1;
  _st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.done} / 16`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:36},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{rOk,cOk}=analyze();
  let html=`<div class="space-y-3 max-w-[340px] mx-auto">
    <div class="flex justify-center gap-2">
      <button type="button" data-m="fill" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='fill'?'bg-violet-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">⬛ Bo‘yash</button>
      <button type="button" data-m="mark" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='mark'?'bg-amber-500 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">✕ Belgilash</button>
    </div>
    <div class="grid grid-cols-[44px_repeat(8,1fr)] gap-1 items-center">
      <div></div>${_st.cClues.map((cl,c)=>`<div class="text-[10px] font-extrabold text-center leading-tight ${cOk[c]?'text-emerald-400':'text-slate-500 dark:text-slate-400'}">${cl.join('<br>')}</div>`).join('')}`;
  for(let r=0;r<8;r++){
    html+=`<div class="text-[10px] font-extrabold text-right pr-1 ${rOk[r]?'text-emerald-400':'text-slate-500 dark:text-slate-400'}">${_st.rClues[r].join(' ')}</div>`;
    for(let c=0;c<8;c++){
      const v=_st.grid[r][c];
      const cls=v===1?'bg-violet-600 border-violet-500':v===-1?'glass-sub text-amber-400':'glass-sub';
      html+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-md border border-slate-300/35 dark:border-white/10 font-extrabold text-[11px] flex items-center justify-center ${cls}">${v===-1?'✕':''}</button>`;
    }
  }
  html+='</div></div>';
  _el.innerHTML=html;
  _el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{_st.mode=b.dataset.m;render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'nonogram',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
