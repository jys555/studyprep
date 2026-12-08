let _si=false;
function ensureStyles(){if(_si||document.getElementById('sp-rh-style'))return;_si=true;const s=document.createElement('style');s.id='sp-rh-style';s.textContent=`
.rh-grid{position:relative;width:100%;max-width:300px;aspect-ratio:1/1;margin:0 auto;border-radius:16px;padding:6px}
.rh-car{position:absolute;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:#fff;transition:left .18s ease,top .18s ease,box-shadow .15s;cursor:pointer;user-select:none}`;document.head.appendChild(s);}

// BFS-verified exact optimal levels (1 single-car slide of any distance = 1 move)
const LEVELS=[{"opt": 14, "cars": [["R", 2, 1, 2, "H"], ["A", 1, 1, 2, "H"], ["B", 3, 2, 2, "H"], ["C", 2, 5, 2, "V"], ["D", 4, 0, 2, "H"], ["E", 0, 1, 2, "H"], ["F", 4, 4, 2, "H"], ["G", 4, 2, 2, "V"], ["H", 0, 4, 3, "V"], ["I", 1, 0, 2, "V"], ["J", 5, 3, 3, "H"], ["K", 0, 3, 2, "V"]]}, {"opt": 15, "cars": [["R", 2, 0, 2, "H"], ["A", 0, 1, 2, "H"], ["B", 0, 0, 2, "V"], ["C", 4, 3, 2, "H"], ["D", 2, 5, 3, "V"], ["E", 0, 3, 3, "H"], ["F", 1, 3, 2, "V"], ["G", 5, 3, 2, "H"], ["H", 1, 1, 2, "H"], ["I", 3, 0, 2, "V"], ["J", 2, 2, 2, "V"]]}, {"opt": 17, "cars": [["R", 2, 0, 2, "H"], ["A", 0, 1, 2, "V"], ["B", 0, 2, 3, "V"], ["C", 0, 3, 2, "H"], ["D", 4, 1, 3, "H"], ["E", 1, 5, 3, "V"], ["F", 4, 4, 2, "V"], ["G", 5, 2, 2, "H"], ["H", 3, 0, 2, "V"], ["I", 3, 2, 3, "H"]]}];
const PAL=['#e11d48','#0284c7','#059669','#d97706','#7c3aed','#db2777','#0d9488','#4f46e5','#ea580c','#475569'];
let _el=null,_ctx=null,_st=null,_lv=0;

function initGame(keep=false){
  if(!keep)_lv=(_lv+1)%LEVELS.length;
  const L=LEVELS[_lv];
  _st={cars:L.cars.map(([id,r,c,len,o],i)=>({id,r,c,len,o,col:PAL[i%PAL.length]})),sel:0,used:0,max:L.opt,over:false};
  _ctx?.setMetric(`0 / ${_st.max}`);
  render();
}

function occGrid(skipIdx=-1){
  const g=Array.from({length:6},()=>Array(6).fill(-1));
  _st.cars.forEach((car,i)=>{
    if(i===skipIdx)return;
    for(let k=0;k<car.len;k++){if(car.o==='H')g[car.r][car.c+k]=i;else g[car.r+k][car.c]=i;}
  });
  return g;
}

function slideCar(idx,delta){
  if(_st.over)return;
  const car=_st.cars[idx],g=occGrid(idx);
  const step=delta>0?1:-1;
  let cur=car.o==='H'?car.c:car.r,target=cur+delta;
  if(target<0||target+car.len>6)return;
  for(let p=cur+step;step>0?p<=target:p>=target;p+=step){
    for(let k=0;k<car.len;k++){
      const rr=car.o==='H'?car.r:p+k,cc=car.o==='H'?p+k:car.c;
      if(g[rr][cc]!==-1)return;
    }
  }
  if(car.o==='H')car.c=target;else car.r=target;
  _st.used++;
  _ctx.setMetric(`${_st.used} / ${_st.max}`);
  render();
  if(_st.cars[0].c===4){
    _st.over=true;
    setTimeout(()=>_ctx.win({movesCount:_st.used,par:_st.max},_st.used,'Harakat'),220);
  }else if(_st.used>=_st.max){
    _st.over=true;
    setTimeout(()=>_ctx.fail('Harakatlar tugadi!',`Aniq BFS optimal ${_st.max} harakatda qizil mashina chiqmadi.`,'🚗'),240);
  }
}

function cellTap(r,c){
  if(_st.over)return;
  const car=_st.cars[_st.sel];
  if(car.o==='H'&&r===car.r){
    if(c<car.c)slideCar(_st.sel,c-car.c);
    else if(c>=car.c+car.len)slideCar(_st.sel,c-(car.c+car.len-1));
  }else if(car.o==='V'&&c===car.c){
    if(r<car.r)slideCar(_st.sel,r-car.r);
    else if(r>=car.r+car.len)slideCar(_st.sel,r-(car.r+car.len-1));
  }
}

function render(){
  if(!_el)return;
  const bgCells=[];
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
    bgCells.push(`<button type="button" data-rc="${r},${c}" class="rounded-md bg-slate-200/45 dark:bg-slate-800/60 border border-slate-300/30 dark:border-white/5 ${r===2&&c===5?'ring-2 ring-rose-500/60':''}"></button>`);
  }
  const carsHtml=_st.cars.map((car,i)=>{
    const w=car.o==='H'?car.len:1,h=car.o==='V'?car.len:1;
    const left=`calc(6px + ${car.c} * ((100% - 12px) / 6) + 2px)`;
    const top=`calc(6px + ${car.r} * ((100% - 12px) / 6) + 2px)`;
    const width=`calc(${w} * ((100% - 12px) / 6) - 4px)`;
    const height=`calc(${h} * ((100% - 12px) / 6) - 4px)`;
    const selRing=_st.sel===i?'0 0 0 2.5px #fff, 0 0 0 4.5px #7c3aed':'0 4px 10px -2px rgba(0,0,0,.35)';
    return `<button type="button" data-car="${i}" class="rh-car" style="left:${left};top:${top};width:${width};height:${height};background:${car.col};box-shadow:${selRing}">${i===0?'🚗':car.id}</button>`;
  }).join('');
  const sc=_st.cars[_st.sel];
  _el.innerHTML=`<div class="space-y-3">
    <div class="rh-grid glass-sub">
      <div class="grid grid-cols-6 grid-rows-6 gap-1 w-full h-full">${bgCells.join('')}</div>
      ${carsHtml}
    </div>
    <div class="flex items-center justify-center gap-2">
      <button type="button" id="rh-m1" class="px-4 py-2 rounded-xl glass-sub text-xs font-extrabold text-slate-800 dark:text-slate-100">${sc.o==='H'?'◀ Chapga':'▲ Yuqoriga'}</button>
      <button type="button" id="rh-p1" class="px-4 py-2 rounded-xl glass-sub text-xs font-extrabold text-slate-800 dark:text-slate-100">${sc.o==='H'?'O‘ngga ▶':'Pastga ▼'}</button>
    </div>
  </div>`;
  _el.querySelectorAll('[data-car]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();_st.sel=Number(b.dataset.car);render();}));
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);cellTap(r,c);}));
  _el.querySelector('#rh-m1')?.addEventListener('click',()=>slideCar(_st.sel,-1));
  _el.querySelector('#rh-p1')?.addEventListener('click',()=>slideCar(_st.sel,1));
}

export default {
  id:'rush-hour',showNewBtn:true,allowUndo:false,
  mount(el,ctx){ensureStyles();_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
