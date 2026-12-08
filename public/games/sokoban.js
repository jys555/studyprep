let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-sk-style'))return;_si=true;const s=document.createElement('style');s.id='sp-sk-style';s.textContent=`
.sk-c{aspect-ratio:1/1;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.15rem;transition:transform .12s}`;document.head.appendChild(s);}

const LEVELS=[{"opt": 19, "map": ["########", "#  .   #", "# $#$  #", "#  @  .#", "#  $#  #", "#  .   #", "########"]}, {"opt": 21, "map": ["########", "#..  # #", "# $$   #", "# #@#  #", "#   $  #", "#  .   #", "########"]}, {"opt": 25, "map": ["########", "#   .  #", "# #$$# #", "# . @ .#", "#  $#  #", "#      #", "########"]}, {"opt": 35, "map": ["########", "#  ..  #", "#  $$  #", "# ##@# #", "#  $   #", "#  .   #", "########"]}];
let _el=null,_ctx=null,_st=null,_lv=0,_kd=null;

function initGame(keep=false){
  if(!keep)_lv=(_lv+1)%LEVELS.length;
  const L=LEVELS[_lv],H=L.map.length,W=L.map[0].length;
  const walls=new Set(),goals=new Set(),boxes=new Set();let pr=0,pc=0;
  for(let r=0;r<H;r++)for(let c=0;c<W;c++){
    const ch=L.map[r][c],k=`${r},${c}`;
    if(ch==='#')walls.add(k);
    else if(ch==='.')goals.add(k);
    else if(ch==='$')boxes.add(k);
    else if(ch==='*'){boxes.add(k);goals.add(k);}
    else if(ch==='@'){pr=r;pc=c;}
  }
  _st={H,W,walls,goals,boxes,pr,pc,used:0,max:L.opt,over:false};
  _ctx?.setMetric(`0 / ${_st.max}`);
  render();
}

function move(dr,dc){
  if(_st.over)return;
  const nr=_st.pr+dr,nc=_st.pc+dc,nk=`${nr},${nc}`;
  if(_st.walls.has(nk))return;
  if(_st.boxes.has(nk)){
    const br=nr+dr,bc=nc+dc,bk=`${br},${bc}`;
    if(_st.walls.has(bk)||_st.boxes.has(bk))return;
    _st.boxes.delete(nk);_st.boxes.add(bk);
  }
  _st.pr=nr;_st.pc=nc;_st.used++;
  _ctx.setMetric(`${_st.used} / ${_st.max}`);
  render();
  let done=true;
  for(const b of _st.boxes)if(!_st.goals.has(b)){done=false;break;}
  if(done){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:_st.max},_st.used,'Qadam'),220);
  }else if(_st.used>=_st.max){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Qadamlar tugadi!',`Aniq BFS optimal ${_st.max} qadamda barcha qutilar joylanmadi.`,'📦'),240);
  }
}

function render(){
  if(!_el)return;
  const cells=[];
  for(let r=0;r<_st.H;r++)for(let c=0;c<_st.W;c++){
    const k=`${r},${c}`,isW=_st.walls.has(k),isG=_st.goals.has(k),isB=_st.boxes.has(k),isP=r===_st.pr&&c===_st.pc;
    const cls=isW?'bg-slate-600/80 dark:bg-slate-700':isB&&isG?'bg-emerald-500/30 border border-emerald-400':isG?'bg-amber-500/15 border border-dashed border-amber-400/60':'glass-sub';
    const ic=isW?'':isP?'🧑':isB?(isG?'✅':'📦'):isG?'🎯':'';
    cells.push(`<button type="button" data-rc="${r},${c}" class="sk-c ${cls}">${ic}</button>`);
  }
  _el.innerHTML=`<div class="space-y-3">
    <div class="grid gap-1 max-w-[300px] mx-auto" style="grid-template-columns:repeat(${_st.W},minmax(0,1fr))">${cells.join('')}</div>
    <div class="flex flex-col items-center gap-1.5">
      <button type="button" data-d="-1,0" class="w-11 h-10 rounded-xl glass-sub font-extrabold">▲</button>
      <div class="flex gap-2">
        <button type="button" data-d="0,-1" class="w-11 h-10 rounded-xl glass-sub font-extrabold">◀</button>
        <button type="button" data-d="1,0" class="w-11 h-10 rounded-xl glass-sub font-extrabold">▼</button>
        <button type="button" data-d="0,1" class="w-11 h-10 rounded-xl glass-sub font-extrabold">▶</button>
      </div>
    </div>
  </div>`;
  _el.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',()=>{const[dr,dc]=b.dataset.d.split(',').map(Number);move(dr,dc);}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{
    const[r,c]=b.dataset.rc.split(',').map(Number);
    const dr=r-_st.pr,dc=c-_st.pc;
    if(Math.abs(dr)+Math.abs(dc)===1)move(dr,dc);
  }));
}

export default {
  id:'sokoban',showNewBtn:true,allowUndo:false,
  mount(el,ctx){
    ensureStyles();_el=el;_ctx=ctx;initGame(true);
    _kd=e=>{const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],w:[-1,0],s:[1,0],a:[0,-1],d:[0,1]}[e.key];if(m){e.preventDefault();move(m[0],m[1]);}};
    window.addEventListener('keydown',_kd);
  },
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){if(_kd)window.removeEventListener('keydown',_kd);_kd=null;_el=null;_ctx=null;}
};
