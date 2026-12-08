const BOARDS=[{"islands": [[6, 4, 3], [5, 5, 2], [2, 4, 3], [6, 1, 3], [0, 5, 3], [2, 0, 4], [4, 0, 2], [3, 1, 2], [3, 5, 3], [2, 2, 3], [0, 0, 3], [5, 2, 1]]}, {"islands": [[1, 1, 1], [5, 6, 3], [5, 0, 3], [1, 5, 2], [3, 5, 3], [2, 6, 3], [5, 4, 2], [3, 0, 6], [0, 0, 3], [0, 6, 2]]}, {"islands": [[5, 3, 1], [4, 4, 3], [5, 0, 2], [1, 0, 2], [6, 1, 1], [6, 6, 4], [3, 0, 2], [1, 6, 3], [4, 2, 1], [6, 4, 5]]}, {"islands": [[0, 6, 2], [0, 0, 3], [3, 5, 4], [3, 0, 5], [1, 4, 2], [3, 2, 6], [6, 1, 1], [6, 5, 3], [1, 2, 4], [5, 0, 2]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  _st={islands:B.islands,bridges:new Map(),sel:null,moves:0,over:false};
  _ctx?.setMetric(`0 / ${B.islands.length}`);
  render();
}

function crossesExisting(a,b){
  const[r1,c1]=_st.islands[a],[r2,c2]=_st.islands[b];
  const isH=r1===r2;
  for(const[k,w]of _st.bridges){
    if(!w)continue;
    const[u,v]=k.split('-').map(Number);
    const[ur,uc]=_st.islands[u],[vr,vc]=_st.islands[v];
    if((ur===vr)===isH)continue;
    if(isH){
      const cMin=Math.min(c1,c2),cMax=Math.max(c1,c2),rMin=Math.min(ur,vr),rMax=Math.max(ur,vr);
      if(cMin<uc&&uc<cMax&&rMin<r1&&r1<rMax)return true;
    }else{
      const rMin=Math.min(r1,r2),rMax=Math.max(r1,r2),cMin=Math.min(uc,vc),cMax=Math.max(uc,vc);
      if(cMin<c1&&c1<cMax&&rMin<ur&&ur<rMax)return true;
    }
  }
  return false;
}

function hasBetween(a,b){
  const[r1,c1]=_st.islands[a],[r2,c2]=_st.islands[b];
  return _st.islands.some(([r,c],idx)=>idx!==a&&idx!==b&&((r1===r2&&r===r1&&c>Math.min(c1,c2)&&c<Math.max(c1,c2))||(c1===c2&&c===c1&&r>Math.min(r1,r2)&&r<Math.max(r1,r2))));
}

function analyze(){
  const n=_st.islands.length,deg=Array(n).fill(0),adj=Array.from({length:n},()=>[]);
  for(const[k,w]of _st.bridges)if(w>0){const[u,v]=k.split('-').map(Number);deg[u]+=w;deg[v]+=w;adj[u].push(v);adj[v].push(u);}
  let okCnt=0;
  for(let i=0;i<n;i++)if(deg[i]===_st.islands[i][2])okCnt++;
  const seen=new Set([0]),q=[0];
  while(q.length){const u=q.pop();for(const v of adj[u])if(!seen.has(v)){seen.add(v);q.push(v);}}
  return {deg,okCnt,won:okCnt===n&&seen.size===n};
}

function tapIsland(i){
  if(_st.over)return;
  if(_st.sel===null){_st.sel=i;render();return;}
  if(_st.sel===i){_st.sel=null;render();return;}
  const a=_st.sel,b=i;_st.sel=null;
  const[r1,c1]=_st.islands[a],[r2,c2]=_st.islands[b];
  if((r1!==r2&&c1!==c2)||hasBetween(a,b)){render();return;}
  const key=`${Math.min(a,b)}-${Math.max(a,b)}`,cur=_st.bridges.get(key)||0;
  if(cur===0&&crossesExisting(a,b)){render();return;}
  const nxt=(cur+1)%3;
  if(nxt===0)_st.bridges.delete(key);else _st.bridges.set(key,nxt);
  _st.moves++;
  const st=analyze();
  _ctx.setMetric(`${st.okCnt} / ${_st.islands.length}`);
  render();
  if(st.won){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.moves,par:_st.islands.length},_st.moves,'Harakat'),220);
  }
}

function render(){
  if(!_el)return;
  const{deg}=analyze();
  let lines='';
  for(const[k,w]of _st.bridges){
    const[a,b]=k.split('-').map(Number);
    const x1=_st.islands[a][1]*46+23,y1=_st.islands[a][0]*46+23,x2=_st.islands[b][1]*46+23,y2=_st.islands[b][0]*46+23;
    if(w===1)lines+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>`;
    else{
      const dx=y1===y2?0:4,dy=x1===x2?0:4;
      lines+=`<line x1="${x1-dx}" y1="${y1-dy}" x2="${x2-dx}" y2="${y2-dy}" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>`;
      lines+=`<line x1="${x1+dx}" y1="${y1+dy}" x2="${x2+dx}" y2="${y2+dy}" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>`;
    }
  }
  const nodes=_st.islands.map(([r,c,tgt],i)=>{
    const isS=_st.sel===i,over=deg[i]>tgt,done=deg[i]===tgt;
    const left=`${(c*46+23)/322*100}%`,top=`${(r*46+23)/322*100}%`;
    const cls=isS?'bg-violet-600 text-white ring-4 ring-violet-400/50':over?'bg-rose-600 text-white':done?'bg-emerald-500 text-white':'bg-slate-800 text-white border-2 border-sky-400';
    return `<button type="button" data-isl="${i}" style="left:${left};top:${top};transform:translate(-50%,-50%)" class="absolute w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center shadow-md transition ${cls}">${tgt}</button>`;
  }).join('');
  _el.innerHTML=`<div class="relative w-[322px] h-[322px] mx-auto glass-sub rounded-2xl overflow-hidden"><svg class="absolute inset-0 w-full h-full" viewBox="0 0 322 322">${lines}</svg>${nodes}</div>`;
  _el.querySelectorAll('[data-isl]').forEach(b=>b.addEventListener('click',()=>tapIsland(Number(b.dataset.isl))));
}

export default {
  id:'hashi',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
