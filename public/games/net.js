let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-net-style'))return;_si=true;const s=document.createElement('style');s.id='sp-net-style';s.textContent=`
.net-c{aspect-ratio:1/1;border-radius:8px;display:flex;align-items:center;justify-content:center;transition:background .18s}
.net-svg{width:100%;height:100%}`;document.head.appendChild(s);}

const N=7,ROOT=24;
const rotCW=m=>((m&1)?2:0)|((m&2)?4:0)|((m&4)?8:0)|((m&8)?1:0);
const DIRS=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]];
let _el=null,_ctx=null,_st=null;

function genTree(){
  const m=Array(N*N).fill(0),vis=Array(N*N).fill(false),stk=[ROOT];vis[ROOT]=true;
  while(stk.length){
    const u=stk[stk.length-1],r=Math.floor(u/N),c=u%N,nbs=[];
    for(const[dr,dc,b1,b2]of DIRS){const nr=r+dr,nc=c+dc,v=nr*N+nc;if(nr>=0&&nr<N&&nc>=0&&nc<N&&!vis[v])nbs.push([v,b1,b2]);}
    if(!nbs.length){stk.pop();continue;}
    const[v,b1,b2]=nbs[Math.floor(Math.random()*nbs.length)];
    m[u]|=b1;m[v]|=b2;vis[v]=true;stk.push(v);
  }
  return m;
}

function minClicks(cur,tgt){
  if(cur===tgt)return 0;
  let x=cur;
  for(let k=1;k<=3;k++){x=rotCW(x);if(x===tgt)return k;}
  return 0;
}

function poweredSet(masks){
  const p=new Set([ROOT]),q=[ROOT];
  while(q.length){
    const u=q.pop(),r=Math.floor(u/N),c=u%N;
    for(const[dr,dc,b1,b2]of DIRS){
      const nr=r+dr,nc=c+dc,v=nr*N+nc;
      if(nr>=0&&nr<N&&nc>=0&&nc<N&&!p.has(v)&&(masks[u]&b1)&&(masks[v]&b2)){p.add(v);q.push(v);}
    }
  }
  return p;
}

function initGame(keep=false){
  if(!keep||!_st?.initial){
    const sol=genTree(),cur=[...sol];let minC=0;
    for(let i=0;i<N*N;i++){
      if(sol[i]===15)continue;
      const turns=Math.floor(Math.random()*4);
      for(let t=0;t<turns;t++)cur[i]=rotCW(cur[i]);
      minC+=minClicks(cur[i],sol[i]);
    }
    if(minC===0){cur[ROOT]=rotCW(cur[ROOT]);minC=minClicks(cur[ROOT],sol[ROOT]);}
    _st={sol,initial:[...cur],masks:[...cur],used:0,max:minC,over:false};
  }else{
    _st.masks=[..._st.initial];_st.used=0;_st.over=false;
  }
  _ctx?.setMetric(`0 / ${_st.max}`);
  render();
}

function tap(i){
  if(_st.over)return;
  _st.masks[i]=rotCW(_st.masks[i]);_st.used++;
  _ctx.setMetric(`${_st.used} / ${_st.max}`);
  render();
  if(poweredSet(_st.masks).size===N*N){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:_st.max},_st.used,'Burish'),220);
  }else if(_st.used>=_st.max){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Burishlar tugadi!',`Aniq minimal ${_st.max} burishda 49 tugun to‘liq ulanmadi.`,'🌐'),240);
  }
}

function pipeSvg(m,on,isRoot){
  const col=on?'#38bdf8':'#64748b';
  let l='';
  if(m&1)l+=`<line x1="20" y1="20" x2="20" y2="0" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>`;
  if(m&2)l+=`<line x1="20" y1="20" x2="40" y2="20" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>`;
  if(m&4)l+=`<line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>`;
  if(m&8)l+=`<line x1="20" y1="20" x2="0" y2="20" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>`;
  const deg=((m&1)?1:0)+((m&2)?1:0)+((m&4)?1:0)+((m&8)?1:0);
  const node=isRoot?`<rect x="11" y="11" width="18" height="18" rx="4" fill="#7c3aed" stroke="#fff" stroke-width="2"/>`:deg===1?`<circle cx="20" cy="20" r="5" fill="${on?'#34d399':'#94a3b8'}"/>`:`<circle cx="20" cy="20" r="3" fill="${col}"/>`;
  return `<svg class="net-svg" viewBox="0 0 40 40">${l}${node}</svg>`;
}

function render(){
  if(!_el)return;
  const pow=poweredSet(_st.masks);
  const cells=_st.masks.map((m,i)=>`<button type="button" data-i="${i}" class="net-c ${pow.has(i)?'bg-sky-500/15 border border-sky-400/45':'glass-sub'}">${pipeSvg(m,pow.has(i),i===ROOT)}</button>`).join('');
  _el.innerHTML=`<div class="grid grid-cols-7 gap-1 max-w-[330px] mx-auto py-1">${cells}</div>`;
  _el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.i))));
}

export default {
  id:'net',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
