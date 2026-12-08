const N=10,COLS=['#ef4444','#f59e0b','#10b981','#3b82f6','#a855f7','#ec4899'];
let _el=null,_ctx=null,_st=null;

function applyFlood(g,newCol){
  const out=[...g],old=out[0];
  if(old===newCol)return {grid:out,size:0};
  const q=[0],vis=new Uint8Array(N*N);vis[0]=1;
  while(q.length){
    const u=q.pop();out[u]=newCol;
    const r=Math.floor(u/N),c=u%N;
    if(r>0&&!vis[u-N]&&out[u-N]===old){vis[u-N]=1;q.push(u-N);}
    if(r<N-1&&!vis[u+N]&&out[u+N]===old){vis[u+N]=1;q.push(u+N);}
    if(c>0&&!vis[u-1]&&out[u-1]===old){vis[u-1]=1;q.push(u-1);}
    if(c<N-1&&!vis[u+1]&&out[u+1]===old){vis[u+1]=1;q.push(u+1);}
  }
  // Count full connected component of newCol from 0
  const q2=[0],v2=new Uint8Array(N*N);v2[0]=1;let cnt=0;
  while(q2.length){
    const u=q2.pop();cnt++;
    const r=Math.floor(u/N),c=u%N;
    if(r>0&&!v2[u-N]&&out[u-N]===newCol){v2[u-N]=1;q2.push(u-N);}
    if(r<N-1&&!v2[u+N]&&out[u+N]===newCol){v2[u+N]=1;q2.push(u+N);}
    if(c>0&&!v2[u-1]&&out[u-1]===newCol){v2[u-1]=1;q2.push(u-1);}
    if(c<N-1&&!v2[u+1]&&out[u+1]===newCol){v2[u+1]=1;q2.push(u+1);}
  }
  return {grid:out,size:cnt};
}

// 2-ply lookahead solver computes tight achievable move bound for ANY generated 10x10 board
function solveTightBound(initGrid){
  let g=[...initGrid],steps=0;
  while(steps<30){
    if(g.every(x=>x===g[0]))return steps;
    let bestC=-1,bestScore=-1;
    for(let c1=0;c1<6;c1++){
      if(c1===g[0])continue;
      const r1=applyFlood(g,c1);
      if(r1.size===N*N)return steps+1;
      let mx2=r1.size;
      for(let c2=0;c2<6;c2++){
        if(c2===c1)continue;
        const r2=applyFlood(r1.grid,c2);
        if(r2.size>mx2)mx2=r2.size;
      }
      if(mx2>bestScore){bestScore=mx2;bestC=c1;}
    }
    g=applyFlood(g,bestC).grid;steps++;
  }
  return steps;
}

function initGame(keep=false){
  const init=keep&&_st?.initial?[..._st.initial]:Array.from({length:N*N},()=>Math.floor(Math.random()*6));
  const lim=keep&&_st?.max?_st.max:solveTightBound(init);
  _st={initial:[...init],grid:[...init],used:0,max:lim,over:false};
  _ctx?.setMetric(`0 / ${_st.max}`);
  render();
}

function flood(newCol){
  if(_st.over||newCol===_st.grid[0])return;
  const res=applyFlood(_st.grid,newCol);
  _st.grid=res.grid;_st.used++;
  _ctx.setMetric(`${_st.used} / ${_st.max}`);
  render();
  if(res.size===N*N){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:_st.max},_st.used,'Harakat'),220);
  }else if(_st.used>=_st.max){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Algoritmik ${_st.max} harakat limitida maydon birlashmadi.`,'🎨'),240);
  }
}

function render(){
  if(!_el)return;
  const cells=_st.grid.map(c=>`<div class="aspect-square rounded-[4px] transition-colors duration-150" style="background:${COLS[c]}"></div>`).join('');
  const pal=COLS.map((bg,i)=>`<button type="button" data-c="${i}" ${i===_st.grid[0]||_st.over?'disabled':''} class="w-10 h-10 rounded-full shadow-md transition active:scale-90 disabled:opacity-30" style="background:${bg}"></button>`).join('');
  _el.innerHTML=`<div class="space-y-4 max-w-[310px] mx-auto"><div class="grid grid-cols-10 gap-0.5 p-2 rounded-2xl glass-sub">${cells}</div><div class="flex justify-center gap-2">${pal}</div></div>`;
  _el.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>flood(Number(b.dataset.c))));
}

export default {
  id:'flood-it',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
