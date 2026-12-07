let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-peg-style'))return;_si=true;const s=document.createElement('style');s.id='sp-peg-style';s.textContent=`
@keyframes pegL{0%{transform:scale(1.22) translateY(-10px)}65%{transform:scale(.92)}100%{transform:scale(1)}}
@keyframes pegP{0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.55)}50%{box-shadow:0 0 0 7px rgba(16,185,129,0)}}
.peg-h{width:48px;height:48px;border-radius:9999px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.12);border:2px solid rgba(148,163,184,.45);transition:transform .14s}
.dark .peg-h{background:rgba(15,23,42,.72);border-color:rgba(148,163,184,.25)}
.peg-h.val{border-color:#10b981;background:rgba(16,185,129,.16);animation:pegP 1.3s infinite}
.peg-m{width:36px;height:36px;border-radius:9999px;background:radial-gradient(circle at 32% 30%,#93c5fd,#3b82f6 55%,#1d4ed8);box-shadow:inset 0 2px 4px rgba(255,255,255,.65),0 4px 10px -2px rgba(29,78,216,.55);pointer-events:none}
.peg-h.sel{border-color:#f59e0b}.peg-h.sel .peg-m{background:radial-gradient(circle at 32% 30%,#fef08a,#f59e0b 55%,#b45309);transform:scale(1.12)}
.peg-ld{animation:pegL .28s cubic-bezier(.34,1.56,.64,1)}`;document.head.appendChild(s);}

const ROWS=5,DIRS=[[0,-1],[0,1],[-1,-1],[-1,0],[1,0],[1,1]],STARTS=[[0,0],[1,0],[2,1],[3,1]];
let _el=null,_ctx=null,_siIdx=0,_st=null;
const vp=(r,c)=>r>=0&&r<ROWS&&c>=0&&c<=r;
function getT(b,r,c){const o=[];if(!b[r][c])return o;for(const[dr,dc]of DIRS){const mr=r+dr,mc=c+dc,tr=r+2*dr,tc=c+2*dc;if(vp(tr,tc)&&b[mr][mc]&&!b[tr][tc])o.push({r:tr,c:tc,mr,mc});}return o;}
function cnt(b){let n=0;for(let r=0;r<ROWS;r++)for(let c=0;c<=r;c++)if(b[r][c])n++;return n;}
function anyM(b){for(let r=0;r<ROWS;r++)for(let c=0;c<=r;c++)if(b[r][c]&&getT(b,r,c).length)return true;return false;}

function initGame(next=false){
  if(next)_siIdx=(_siIdx+1)%STARTS.length;
  const b=Array.from({length:ROWS},(_,r)=>Array(r+1).fill(true));
  const[sr,sc]=STARTS[_siIdx];b[sr][sc]=false;
  _st={board:b,sel:null,moves:0,land:null,over:false};
  _ctx?.setMetric('14');
  render();
}

function tap(r,c){
  if(_st.over)return;
  _st.land=null;
  if(_st.sel){
    const m=getT(_st.board,_st.sel.r,_st.sel.c).find(t=>t.r===r&&t.c===c);
    if(m){
      _st.board[_st.sel.r][_st.sel.c]=false;_st.board[m.mr][m.mc]=false;_st.board[r][c]=true;
      _st.moves++;_st.sel=null;_st.land=`${r}-${c}`;
      const rem=cnt(_st.board);_ctx.setMetric(String(rem));render();
      if(rem===1){
        _st.over=true;
        setTimeout(()=>_ctx.win({movesCount:_st.moves,par:13},_st.moves,'Harakat'),280);
      }else if(!anyM(_st.board)){
        _st.over=true;
        setTimeout(()=>_ctx.fail('Yurish qolmadi!',`Doskada ${rem} ta tosh qolib ketdi (maqsad: 1 ta tosh).`,'🔺'),280);
      }
      return;
    }
  }
  _st.sel=_st.board[r][c]?(_st.sel&&_st.sel.r===r&&_st.sel.c===c?null:{r,c}):null;
  render();
}

function render(){
  if(!_el)return;
  const ts=_st.sel?getT(_st.board,_st.sel.r,_st.sel.c):[];
  const html=Array.from({length:ROWS},(_,r)=>`<div class="flex justify-center gap-3 sm:gap-4">${Array.from({length:r+1},(_,c)=>{
    const s=_st.sel&&_st.sel.r===r&&_st.sel.c===c,v=ts.some(t=>t.r===r&&t.c===c);
    return `<button type="button" data-r="${r}" data-c="${c}" class="peg-h ${s?'sel':''} ${v?'val':''}">${_st.board[r][c]?`<span class="peg-m ${_st.land===`${r}-${c}`?'peg-ld':''}"></span>`:''}</button>`;
  }).join('')}</div>`).join('');
  _el.innerHTML=`<div class="py-2 flex flex-col items-center gap-3">${html}</div>`;
  _el.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>tap(Number(b.dataset.r),Number(b.dataset.c))));
}

export default {
  id:'peg-solitaire',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(false);},
  newBoard(){initGame(true);},
  destroy(){_el=null;_ctx=null;}
};
