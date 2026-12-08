let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-ng-style'))return;_si=true;const s=document.createElement('style');s.id='sp-ng-style';s.textContent=`
@keyframes ngShk{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.ng-shk{animation:ngShk .24s ease}`;document.head.appendChild(s);}

const PATTERNS=[
  [[0,1,0,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]],
  [[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[1,1,0,1,1],[1,1,0,1,1]],
  [[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0]],
  [[1,0,1,0,1],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,1,1,1,0]]
];
function runs(a){const r=[];let c=0;for(const v of a){if(v)c++;else if(c){r.push(c);c=0;}}if(c)r.push(c);return r.length?r:[0];}
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%PATTERNS.length;
  const sol=PATTERNS[_idx];
  const total=sol.flat().filter(Boolean).length;
  _st={sol,grid:Array.from({length:5},()=>Array(5).fill(0)),mode:'fill',lives:3,found:0,total,err:null,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function tap(r,c){
  if(_st.over||_st.grid[r][c]===1)return;
  if(_st.mode==='mark'){_st.grid[r][c]=_st.grid[r][c]===-1?0:-1;render();return;}
  if(_st.sol[r][c]===1){
    _st.grid[r][c]=1;_st.found++;render();
    if(_st.found===_st.total){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.grid[r][c]=-1;_st.lives--;_st.err=`${r},${c}`;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    setTimeout(()=>{_st.err=null;},280);
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri katak bosildi.','🖼️'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const rc=_st.sol.map(row=>runs(row).join(' '));
  const cc=Array.from({length:5},(_,c)=>runs(_st.sol.map(row=>row[c])).join('<br>'));
  let html=`<div class="space-y-3 max-w-[310px] mx-auto">
    <div class="flex justify-center gap-2">
      <button type="button" data-m="fill" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='fill'?'bg-violet-600 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">⬛ Bo‘yash</button>
      <button type="button" data-m="mark" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${_st.mode==='mark'?'bg-amber-500 text-white':'glass-sub text-slate-600 dark:text-slate-300'}">✕ Belgilash</button>
    </div>
    <div class="grid grid-cols-[44px_repeat(5,1fr)] gap-1.5 items-center">
      <div></div>${cc.map(s=>`<div class="text-[11px] font-extrabold text-center text-slate-500 dark:text-slate-400 leading-tight">${s}</div>`).join('')}`;
  for(let r=0;r<5;r++){
    html+=`<div class="text-[11px] font-extrabold text-right pr-1 text-slate-500 dark:text-slate-400">${rc[r]}</div>`;
    for(let c=0;c<5;c++){
      const v=_st.grid[r][c],er=_st.err===`${r},${c}`;
      const cls=v===1?'bg-violet-600 border-violet-500':v===-1?'glass-sub text-rose-400':'glass-sub hover:bg-violet-500/10';
      html+=`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/40 dark:border-white/10 font-extrabold text-sm flex items-center justify-center ${cls} ${er?'ng-shk border-rose-500':''}">${v===-1?'✕':''}</button>`;
    }
  }
  html+='</div></div>';
  _el.innerHTML=html;
  _el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{_st.mode=b.dataset.m;render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'nonogram',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
