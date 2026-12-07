let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-lo-style'))return;_si=true;const s=document.createElement('style');s.id='sp-lo-style';s.textContent=`
@keyframes loFlip{0%{transform:scale(1)}45%{transform:scale(.86) rotateX(20deg)}100%{transform:scale(1)}}
@keyframes loRip{0%{transform:scale(.92)}55%{transform:scale(1.06)}100%{transform:scale(1)}}
.lo-tile{aspect-ratio:1/1;border-radius:14px;transition:background .22s,box-shadow .22s,transform .12s}
.lo-off{background:rgba(148,163,184,.22);border:1px solid rgba(148,163,184,.35)}
.dark .lo-off{background:rgba(30,41,59,.72);border:1px solid rgba(255,255,255,.1)}
.lo-on{background:linear-gradient(145deg,#fef08a,#f59e0b);border:1px solid rgba(255,255,255,.9);box-shadow:0 0 18px rgba(245,158,11,.55)}
.lo-c{animation:loFlip .26s ease}.lo-n{animation:loRip .3s ease}`;document.head.appendChild(s);}

let _el=null,_ctx=null,_st=null;
function toggle(b,r,c){[[0,0],[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc])=>{const nr=r+dr,nc=c+dc;if(nr>=0&&nr<5&&nc>=0&&nc<5)b[nr*5+nc]=!b[nr*5+nc];});}

// Exact GF(2) Gaussian elimination + 2D nullspace coset minimization for 5x5 Lights Out
function solveMinGF2(grid){
  const rows=[];
  for(let i=0;i<25;i++){
    let mask=0,r=Math.floor(i/5),c=i%5;
    for(const[dr,dc]of[[0,0],[-1,0],[1,0],[0,-1],[0,1]]){
      const nr=r+dr,nc=c+dc;
      if(nr>=0&&nr<5&&nc>=0&&nc<5)mask|=(1<<(nr*5+nc));
    }
    rows.push({mask,rhs:grid[i]?1:0});
  }
  const pivotCol=new Array(25).fill(-1);
  let row=0;
  for(let col=0;col<25&&row<25;col++){
    let sel=-1;
    for(let r=row;r<25;r++)if((rows[r].mask>>col)&1){sel=r;break;}
    if(sel===-1)continue;
    [rows[row],rows[sel]]=[rows[sel],rows[row]];
    for(let r=0;r<25;r++){
      if(r!==row&&((rows[r].mask>>col)&1)){rows[r].mask^=rows[row].mask;rows[r].rhs^=rows[row].rhs;}
    }
    pivotCol[row]=col;row++;
  }
  const isPiv=new Array(25).fill(false);
  for(let r=0;r<row;r++)isPiv[pivotCol[r]]=true;
  const free=[];
  for(let c=0;c<25;c++)if(!isPiv[c])free.push(c);
  let x0=0;
  for(let r=0;r<row;r++)if(rows[r].rhs)x0|=(1<<pivotCol[r]);
  const basis=free.map(fc=>{
    let v=(1<<fc);
    for(let r=0;r<row;r++)if((rows[r].mask>>fc)&1)v|=(1<<pivotCol[r]);
    return v;
  });
  const pop=n=>{let k=0;while(n){n&=n-1;k++;}return k;};
  let best=25;
  for(let m=0;m<(1<<basis.length);m++){
    let cand=x0;
    for(let k=0;k<basis.length;k++)if((m>>k)&1)cand^=basis[k];
    const w=pop(cand);
    if(w<best)best=w;
  }
  return Math.max(1,best);
}

function initBoard(keep=false){
  if(!keep||!_st?.initial){
    const b=Array(25).fill(false),used=new Set(),steps=6+Math.floor(Math.random()*4);
    while(used.size<steps){const p=Math.floor(Math.random()*25);if(!used.has(p)){used.add(p);toggle(b,Math.floor(p/5),p%5);}}
    if(!b.some(Boolean))toggle(b,2,2);
    const exactOpt=solveMinGF2(b);
    _st={initial:[...b],board:[...b],moves:[],used:0,maxMoves:exactOpt,lastHit:null,over:false};
  }else{
    _st.board=[..._st.initial];_st.moves=[];_st.used=0;_st.lastHit=null;_st.over=false;
  }
  _ctx?.setMetric(`0 / ${_st.maxMoves}`);
  render();
}

function render(){
  if(!_el)return;
  const h=_st.lastHit;
  const cells=_st.board.map((on,i)=>{
    const r=Math.floor(i/5),c=i%5,d=h?Math.abs(h.r-r)+Math.abs(h.c-c):9;
    return `<button type="button" data-r="${r}" data-c="${c}" class="lo-tile ${on?'lo-on':'lo-off'} ${d===0?'lo-c':d===1?'lo-n':''}"></button>`;
  }).join('');
  _el.innerHTML=`<div class="grid grid-cols-5 gap-2.5 max-w-[310px] mx-auto py-1" style="perspective:600px">${cells}</div>`;
  _el.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{
    if(_st.over)return;
    const r=Number(b.dataset.r),c=Number(b.dataset.c);
    toggle(_st.board,r,c);_st.moves.push({r,c});_st.used++;_st.lastHit={r,c};
    _ctx.setMetric(`${_st.used} / ${_st.maxMoves}`);
    render();
    if(!_st.board.some(Boolean)){
      _st.over=true;
      setTimeout(()=>_ctx.win({initialBoard:_st.initial,moves:_st.moves},_st.used,'Harakat'),220);
    }else if(_st.used>=_st.maxMoves){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Aniq optimal ${_st.maxMoves} bosishda barcha chiroqlar o‘chirilmadi.`,'💡'),220);
    }
  }));
}

export default {
  id:'lights-out',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initBoard(false);},
  reset(){initBoard(true);},
  newBoard(){initBoard(false);},
  destroy(){_el=null;_ctx=null;}
};
