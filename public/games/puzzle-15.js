let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-p15-style'))return;_si=true;const s=document.createElement('style');s.id='sp-p15-style';s.textContent=`
@keyframes p15S{0%{transform:scale(.88)}65%{transform:scale(1.05)}100%{transform:scale(1)}}
.p15-t{aspect-ratio:1/1;border-radius:14px;font-weight:800;font-size:1.2rem;display:flex;align-items:center;justify-content:center;transition:transform .12s,background .18s}
.p15-m{animation:p15S .18s ease}`;document.head.appendChild(s);}

let _el=null,_ctx=null,_st=null;
const solved=b=>{for(let i=0;i<15;i++)if(b[i]!==i+1)return false;return b[15]===0;};

// Admissible heuristic: Manhattan Distance + Row/Col Linear Conflict
function h15(b){
  let h=0;
  for(let i=0;i<16;i++){
    const v=b[i];if(!v)continue;
    h+=Math.abs((i>>2)-((v-1)>>2))+Math.abs((i&3)-((v-1)&3));
  }
  for(let r=0;r<4;r++){
    for(let c1=0;c1<4;c1++){
      const v1=b[r*4+c1];if(!v1||((v1-1)>>2)!==r)continue;
      for(let c2=c1+1;c2<4;c2++){
        const v2=b[r*4+c2];if(!v2||((v2-1)>>2)!==r)continue;
        if(v1>v2)h+=2;
      }
    }
  }
  for(let c=0;c<4;c++){
    for(let r1=0;r1<4;r1++){
      const v1=b[r1*4+c];if(!v1||((v1-1)&3)!==c)continue;
      for(let r2=r1+1;r2<4;r2++){
        const v2=b[r2*4+c];if(!v2||((v2-1)&3)!==c)continue;
        if(v1>v2)h+=2;
      }
    }
  }
  return h;
}

// Exact IDA* shortest-path solver for the generated 15-Puzzle board
function solve15Exact(startBoard){
  const b=startBoard.slice(),DIRS=[-4,4,-1,1],OPP=[1,0,3,2];
  let blank=b.indexOf(0),bound=h15(b);
  function dfs(g,z,prev,lim){
    const h=h15(b),f=g+h;
    if(f>lim)return f;
    if(h===0)return -1;
    let nxt=1e9,zr=z>>2,zc=z&3;
    for(let d=0;d<4;d++){
      if(d===prev)continue;
      if((d===0&&zr===0)||(d===1&&zr===3)||(d===2&&zc===0)||(d===3&&zc===3))continue;
      const nz=z+DIRS[d];
      b[z]=b[nz];b[nz]=0;
      const res=dfs(g+1,nz,OPP[d],lim);
      b[nz]=b[z];b[z]=0;
      if(res===-1)return -1;
      if(res<nxt)nxt=res;
    }
    return nxt;
  }
  while(bound<=34){
    const res=dfs(0,blank,-1,bound);
    if(res===-1)return bound;
    bound=res;
  }
  return bound;
}

function gen(){
  const b=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0];let e=15,pr=-1;
  for(let s=0;s<24;s++){
    const r=e>>2,c=e&3,nb=[];
    if(r>0)nb.push(e-4);if(r<3)nb.push(e+4);if(c>0)nb.push(e-1);if(c<3)nb.push(e+1);
    const ch=nb.filter(n=>n!==pr),pk=ch[Math.floor(Math.random()*ch.length)];
    [b[e],b[pk]]=[b[pk],b[e]];pr=e;e=pk;
  }
  return b;
}

function initGame(keep=false){
  const init=keep&&_st?[..._st.initial]:gen();
  const exactOpt=keep&&_st?_st.maxMoves:solve15Exact(init);
  _st={initial:[...init],board:[...init],moves:[],used:0,maxMoves:exactOpt,last:null,over:false};
  _ctx?.setMetric(`0 / ${_st.maxMoves}`);
  render();
}

function tap(i){
  if(_st.over)return;
  const e=_st.board.indexOf(0);
  if(Math.abs((i>>2)-(e>>2))+Math.abs((i&3)-(e&3))!==1)return;
  const v=_st.board[i];
  [_st.board[e],_st.board[i]]=[_st.board[i],_st.board[e]];
  _st.moves.push(i);_st.used++;_st.last=v;
  _ctx.setMetric(`${_st.used} / ${_st.maxMoves}`);
  render();
  if(solved(_st.board)){
    _st.over=true;
    setTimeout(()=>_ctx.win({initialBoard:_st.initial,moves:_st.moves},_st.used,'Harakat'),220);
  }else if(_st.used>=_st.maxMoves){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Aniq optimal ${_st.maxMoves} siljitishda taxta yig‘ilmadi.`,'🧱'),220);
  }
}

function render(){
  if(!_el)return;
  const html=_st.board.map((v,i)=>{
    if(v===0)return `<div class="p15-t bg-slate-200/30 dark:bg-slate-900/40 border border-dashed border-slate-300/40 dark:border-white/10"></div>`;
    const ok=v===i+1;
    return `<button type="button" data-i="${i}" class="p15-t ${ok?'bg-emerald-500/20 border border-emerald-400/55 text-emerald-600 dark:text-emerald-300':'glass-sub text-slate-900 dark:text-white'} ${_st.last===v?'p15-m':''}">${v}</button>`;
  }).join('');
  _el.innerHTML=`<div class="grid grid-cols-4 gap-2 max-w-[300px] mx-auto py-1">${html}</div>`;
  _el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.i))));
}

export default {
  id:'puzzle-15',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
