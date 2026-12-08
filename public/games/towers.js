const BOARDS=[{"top": [1, 3, 4, 3, 2], "bot": [3, 2, 2, 1, 3], "left": [1, 4, 2, 2, 3], "right": [2, 1, 3, 2, 2]}, {"top": [2, 1, 4, 2, 2], "bot": [3, 3, 2, 1, 2], "left": [2, 1, 3, 2, 3], "right": [3, 5, 1, 2, 2]}, {"top": [1, 3, 2, 3, 3], "bot": [3, 1, 2, 2, 3], "left": [1, 2, 3, 2, 2], "right": [4, 2, 1, 2, 3]}, {"top": [2, 3, 2, 2, 1], "bot": [2, 2, 1, 3, 4], "left": [3, 3, 1, 2, 2], "right": [1, 2, 4, 3, 3]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function vis(seq){let m=0,c=0;for(const x of seq)if(x>m){m=x;c++;}return c;}

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  _st={B:BOARDS[_idx],grid:Array.from({length:5},()=>Array(5).fill(0)),sel:null,moves:0,over:false};
  _ctx?.setMetric('0 / 25');
  render();
}

function analyze(){
  const g=_st.grid,B=_st.B,bad=new Set();
  for(let i=0;i<5;i++){
    const rc={},cc={};
    for(let j=0;j<5;j++){
      const rv=g[i][j],cv=g[j][i];
      if(rv){if(rc[rv]){bad.add(`${i},${j}`);bad.add(rc[rv]);}rc[rv]=`${i},${j}`;}
      if(cv){if(cc[cv]){bad.add(`${j},${i}`);bad.add(cc[cv]);}cc[cv]=`${j},${i}`;}
    }
  }
  const cl={top:[],bot:[],left:[],right:[]};
  let allCluesOk=true,filled=0;
  for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(g[r][c])filled++;
  for(let i=0;i<5;i++){
    const row=g[i],col=g.map(r=>r[i]);
    const rFull=row.every(x=>x>0),cFull=col.every(x=>x>0);
    const lOk=rFull&&vis(row)===B.left[i],rOk=rFull&&vis([...row].reverse())===B.right[i];
    const tOk=cFull&&vis(col)===B.top[i],bOk=cFull&&vis([...col].reverse())===B.bot[i];
    cl.left[i]=rFull?(lOk?'ok':'err'):'';
    cl.right[i]=rFull?(rOk?'ok':'err'):'';
    cl.top[i]=cFull?(tOk?'ok':'err'):'';
    cl.bot[i]=cFull?(bOk?'ok':'err'):'';
    if(!lOk||!rOk||!tOk||!bOk)allCluesOk=false;
  }
  return {bad,cl,filled,won:filled===25&&bad.size===0&&allCluesOk};
}

function put(v){
  if(_st.over||!_st.sel)return;
  const[r,c]=_st.sel;
  _st.grid[r][c]=v;_st.moves++;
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
  const B=_st.B,{bad,cl}=analyze();
  const cCls=s=>s==='ok'?'text-emerald-400':s==='err'?'text-rose-500':'text-amber-500';
  let g=`<div class="grid grid-cols-7 gap-1 max-w-[320px] mx-auto items-center">`;
  g+=`<div></div>${B.top.map((n,i)=>`<div class="text-xs font-extrabold text-center ${cCls(cl.top[i])}">${n}</div>`).join('')}<div></div>`;
  for(let r=0;r<5;r++){
    g+=`<div class="text-xs font-extrabold text-center ${cCls(cl.left[r])}">${B.left[r]}</div>`;
    for(let c=0;c<5;c++){
      const v=_st.grid[r][c],isS=_st.sel&&_st.sel[0]===r&&_st.sel[1]===c,isB=bad.has(`${r},${c}`);
      const cls=isB?'bg-rose-500/25 border-rose-500 text-rose-500':isS?'ring-2 ring-violet-500 bg-violet-500/15':v?'bg-sky-500/15 text-slate-900 dark:text-white':'glass-sub';
      g+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 font-extrabold text-sm flex items-center justify-center ${cls}">${v||''}</button>`;
    }
    g+=`<div class="text-xs font-extrabold text-center ${cCls(cl.right[r])}">${B.right[r]}</div>`;
  }
  g+=`<div></div>${B.bot.map((n,i)=>`<div class="text-xs font-extrabold text-center ${cCls(cl.bot[i])}">${n}</div>`).join('')}<div></div></div>`;
  _el.innerHTML=`<div class="space-y-3">${g}<div class="flex justify-center gap-1.5">${[1,2,3,4,5].map(n=>`<button type="button" data-v="${n}" class="w-10 py-2 rounded-xl glass-sub hover:bg-violet-500/20 font-extrabold text-sm text-slate-900 dark:text-white">${n}</button>`).join('')}<button type="button" data-v="0" class="w-10 py-2 rounded-xl glass-sub text-rose-500 font-extrabold text-sm">✕</button></div></div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);if(!_st.over){_st.sel=[r,c];render();}}));
  _el.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>put(Number(b.dataset.v))));
}

export default {
  id:'towers',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
