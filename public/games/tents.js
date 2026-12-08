const BOARDS=[{"trees": [[0, 1], [1, 1], [5, 4], [4, 0], [1, 5], [4, 5], [5, 6], [6, 5], [2, 6], [6, 3]], "rc": [2, 0, 2, 0, 3, 0, 3], "cc": [0, 2, 2, 0, 2, 2, 2]}, {"trees": [[3, 2], [4, 4], [6, 5], [6, 0], [1, 6], [2, 2], [0, 5], [5, 3], [3, 6], [6, 3]], "rc": [2, 0, 2, 1, 1, 2, 2], "cc": [1, 1, 1, 1, 2, 1, 3]}, {"trees": [[2, 4], [5, 6], [1, 3], [4, 1], [6, 2], [0, 5], [1, 1], [6, 0], [2, 0], [3, 5]], "rc": [1, 3, 0, 3, 0, 1, 2], "cc": [2, 1, 1, 1, 2, 0, 3]}, {"trees": [[5, 4], [3, 2], [6, 5], [2, 0], [2, 6], [3, 6], [2, 3], [6, 0], [3, 4]], "rc": [0, 3, 0, 2, 1, 1, 2], "cc": [1, 2, 0, 3, 0, 0, 3]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={trees:B.trees,tSet:new Set(B.trees.map(([r,c])=>`${r},${c}`)),rc:B.rc,cc:B.cc,tents:new Set(),grass:new Set(),mode:'tent',moves:0,over:false};
  _ctx?.setMetric(`0 / ${B.trees.length}`);
  render();
}

function matchAll(trees,tentsArr){
  if(trees.length!==tentsArr.length)return false;
  const adj=trees.map(([tr,tc])=>tentsArr.map(([xr,xc],j)=>Math.abs(tr-xr)+Math.abs(tc-xc)===1?j:-1).filter(j=>j!==-1));
  const m=Array(tentsArr.length).fill(-1);
  function aug(u,seen){
    for(const v of adj[u]){
      if(seen[v])continue;seen[v]=true;
      if(m[v]===-1||aug(m[v],seen)){m[v]=u;return true;}
    }
    return false;
  }
  return trees.every((_,u)=>aug(u,Array(tentsArr.length).fill(false)));
}

function analyze(){
  const arr=[..._st.tents].map(k=>k.split(',').map(Number));
  const bad=new Set();
  for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){
    if(Math.max(Math.abs(arr[i][0]-arr[j][0]),Math.abs(arr[i][1]-arr[j][1]))<=1){
      bad.add(`${arr[i][0]},${arr[i][1]}`);bad.add(`${arr[j][0]},${arr[j][1]}`);
    }
  }
  const rCnt=Array(7).fill(0),cCnt=Array(7).fill(0);
  arr.forEach(([r,c])=>{rCnt[r]++;cCnt[c]++;});
  const rOk=rCnt.every((v,i)=>v===_st.rc[i]),cOk=cCnt.every((v,i)=>v===_st.cc[i]);
  const won=rOk&&cOk&&bad.size===0&&matchAll(_st.trees,arr);
  return {bad,rCnt,cCnt,won};
}

function tap(r,c){
  const k=`${r},${c}`;
  if(_st.over||_st.tSet.has(k))return;
  if(_st.mode==='grass'){
    if(_st.tents.has(k))return;
    if(_st.grass.has(k))_st.grass.delete(k);else _st.grass.add(k);
    render();return;
  }
  _st.grass.delete(k);
  if(_st.tents.has(k))_st.tents.delete(k);else _st.tents.add(k);
  _st.moves++;
  const st=analyze();
  _ctx.setMetric(`${_st.tents.size} / ${_st.trees.length}`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:_st.trees.length},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{bad,rCnt,cCnt}=analyze();
  const cCls=(cur,tgt)=>cur>tgt?'text-rose-500':cur===tgt?'text-emerald-400':'text-slate-500 dark:text-slate-400';
  let html=`<div class="space-y-3 max-w-[330px] mx-auto">
    <div class="flex justify-center gap-2">
      <button type="button" data-m="tent" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='tent'?'bg-amber-500 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">⛺ Chodir</button>
      <button type="button" data-m="grass" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='grass'?'bg-emerald-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">🌿 Maysa</button>
    </div>
    <div class="grid grid-cols-[22px_repeat(7,1fr)] gap-1 items-center">
      <div></div>${_st.cc.map((n,i)=>`<div class="text-xs font-extrabold text-center ${cCls(cCnt[i],n)}">${n}</div>`).join('')}`;
  for(let r=0;r<7;r++){
    html+=`<div class="text-xs font-extrabold text-center ${cCls(rCnt[r],_st.rc[r])}">${_st.rc[r]}</div>`;
    for(let c=0;c<7;c++){
      const k=`${r},${c}`,isT=_st.tSet.has(k),isP=_st.tents.has(k),isG=_st.grass.has(k),isB=bad.has(k);
      const cls=isB?'bg-rose-500/35 border-rose-500':isT?'bg-emerald-500/20 border-emerald-400/40':isP?'bg-amber-500/25 border-amber-400':isG?'bg-emerald-500/10 text-emerald-500':'glass-sub';
      html+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-md border border-slate-300/35 dark:border-white/10 text-sm flex items-center justify-center ${cls}">${isT?'🌲':isP?'⛺':isG?'·':''}</button>`;
    }
  }
  html+='</div></div>';
  _el.innerHTML=html;
  _el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{_st.mode=b.dataset.m;render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'tents',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
