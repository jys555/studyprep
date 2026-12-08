const BOARDS=[{"islands": [[3, 3, 3], [1, 3, 3], [1, 0, 3], [4, 2, 2], [2, 4, 2], [3, 1, 1], [4, 0, 3], [4, 4, 3]], "sol": [[1, 0, 2], [2, 1, 1], [2, 6, 2], [3, 7, 1], [4, 7, 2], [5, 0, 1], [6, 3, 1]]}, {"islands": [[0, 0, 2], [4, 4, 2], [2, 2, 1], [3, 0, 1], [4, 1, 3], [1, 1, 2], [2, 4, 3], [0, 4, 2]], "sol": [[0, 7, 1], [0, 3, 1], [2, 6, 1], [4, 1, 1], [5, 4, 2], [6, 1, 1], [7, 6, 1]]}, {"islands": [[3, 4, 3], [3, 2, 4], [2, 0, 3], [4, 0, 3], [0, 4, 2], [0, 0, 2], [1, 2, 2], [4, 3, 1]], "sol": [[1, 0, 2], [2, 3, 2], [3, 7, 1], [4, 0, 1], [5, 4, 1], [5, 2, 1], [6, 1, 2]]}, {"islands": [[4, 3, 2], [1, 3, 2], [1, 1, 1], [0, 2, 4], [4, 0, 3], [3, 4, 2], [0, 4, 4], [0, 0, 4]], "sol": [[1, 0, 1], [2, 1, 1], [3, 6, 2], [4, 0, 1], [6, 5, 2], [7, 3, 2], [7, 4, 2]]}];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx];
  const solMap=new Map();
  for(const[u,v,w]of B.sol)solMap.set(`${Math.min(u,v)}-${Math.max(u,v)}`,w);
  _st={islands:B.islands,solMap,bridges:new Map(),sel:null,lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function tapIsland(i){
  if(_st.over)return;
  if(_st.sel===null){_st.sel=i;render();return;}
  if(_st.sel===i){_st.sel=null;render();return;}
  const a=_st.sel,b=i;_st.sel=null;
  const[r1,c1]=_st.islands[a],[r2,c2]=_st.islands[b];
  if(r1!==r2&&c1!==c2){render();return;}
  const key=`${Math.min(a,b)}-${Math.max(a,b)}`;
  const cur=_st.bridges.get(key)||0,want=_st.solMap.get(key)||0;
  if(cur<want){
    _st.bridges.set(key,cur+1);render();
    let done=true;
    for(const[k,w]of _st.solMap)if((_st.bridges.get(k)||0)!==w){done=false;break;}
    if(done){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri ko‘prik tortildi.','🌉'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const deg=Array(_st.islands.length).fill(0);
  let lines='';
  for(const[k,w]of _st.bridges){
    const[a,b]=k.split('-').map(Number);deg[a]+=w;deg[b]+=w;
    const x1=_st.islands[a][1]*60+30,y1=_st.islands[a][0]*60+30,x2=_st.islands[b][1]*60+30,y2=_st.islands[b][0]*60+30;
    if(w===1)lines+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>`;
    else{
      const dx=y1===y2?0:5,dy=x1===x2?0:5;
      lines+=`<line x1="${x1-dx}" y1="${y1-dy}" x2="${x2-dx}" y2="${y2-dy}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>`;
      lines+=`<line x1="${x1+dx}" y1="${y1+dy}" x2="${x2+dx}" y2="${y2+dy}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>`;
    }
  }
  const nodes=_st.islands.map(([r,c,tgt],i)=>{
    const done=deg[i]===tgt,isS=_st.sel===i;
    const left=`${c*20+10}%`,top=`${r*20+10}%`;
    const cls=isS?'bg-violet-600 text-white ring-4 ring-violet-400/50':done?'bg-emerald-500 text-white':'bg-slate-800 text-white border-2 border-sky-400';
    return `<button type="button" data-isl="${i}" style="left:${left};top:${top};transform:translate(-50%,-50%)" class="absolute w-10 h-10 rounded-full font-extrabold text-sm flex items-center justify-center shadow-md transition ${cls}">${tgt}</button>`;
  }).join('');
  _el.innerHTML=`<div class="relative w-[300px] h-[300px] mx-auto glass-sub rounded-2xl overflow-hidden"><svg class="absolute inset-0 w-full h-full" viewBox="0 0 300 300">${lines}</svg>${nodes}</div>`;
  _el.querySelectorAll('[data-isl]').forEach(b=>b.addEventListener('click',()=>tapIsland(Number(b.dataset.isl))));
}

export default {
  id:'hashi',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
