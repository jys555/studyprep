const BOARDS=[{"clues": [[0, 0, 5], [2, 0, 2], [1, 1, 3], [3, 4, 4], [2, 1, 4], [3, 3, 3], [3, 0, 2], [4, 1, 2]], "sol": [[0, 0, 0, 4], [1, 0, 2, 0], [1, 1, 1, 3], [1, 4, 4, 4], [2, 1, 3, 2], [2, 3, 4, 3], [3, 0, 4, 0], [4, 1, 4, 2]]}, {"clues": [[0, 1, 4], [1, 4, 2], [2, 1, 6], [1, 3, 4], [2, 4, 2], [3, 2, 2], [4, 1, 5]], "sol": [[0, 0, 0, 3], [0, 4, 1, 4], [1, 0, 3, 1], [1, 2, 2, 3], [2, 4, 3, 4], [3, 2, 3, 3], [4, 0, 4, 4]]}, {"clues": [[0, 1, 4], [1, 4, 3], [1, 0, 2], [3, 3, 6], [4, 0, 3], [2, 1, 2], [4, 4, 2], [4, 1, 3]], "sol": [[0, 0, 0, 3], [0, 4, 2, 4], [1, 0, 1, 1], [1, 2, 3, 3], [2, 0, 4, 0], [2, 1, 3, 1], [3, 4, 4, 4], [4, 1, 4, 3]]}, {"clues": [[1, 0, 2], [0, 2, 3], [1, 4, 2], [1, 3, 6], [3, 0, 3], [2, 4, 3], [4, 2, 6]], "sol": [[0, 0, 1, 0], [0, 1, 0, 3], [0, 4, 1, 4], [1, 1, 2, 3], [2, 0, 4, 0], [2, 4, 4, 4], [3, 1, 4, 3]]}];
const TINTS=['bg-violet-500/25 border-violet-400','bg-sky-500/25 border-sky-400','bg-emerald-500/25 border-emerald-400','bg-amber-500/25 border-amber-400','bg-rose-500/25 border-rose-400','bg-cyan-500/25 border-cyan-400','bg-fuchsia-500/25 border-fuchsia-400','bg-lime-500/25 border-lime-400'];
let _el=null,_ctx=null,_st=null,_idx=0;

function initGame(keep=false){
  if(!keep)_idx=(_idx+1)%BOARDS.length;
  const B=BOARDS[_idx],clueMap=new Map();
  B.clues.forEach(([r,c,a])=>clueMap.set(`${r},${c}`,a));
  _st={B,clueMap,found:[],start:null,lives:3,over:false};
  _ctx?.setMetric('❤️❤️❤️');
  render();
}

function tap(r,c){
  if(_st.over)return;
  if(!_st.start){_st.start=[r,c];render();return;}
  const r0=Math.min(_st.start[0],r),c0=Math.min(_st.start[1],c),r1=Math.max(_st.start[0],r),c1=Math.max(_st.start[1],c);
  _st.start=null;
  const k=`${r0},${c0},${r1},${c1}`;
  if(_st.found.includes(k)){render();return;}
  const match=_st.B.sol.some(([a,b,cc,d])=>a===r0&&b===c0&&cc===r1&&d===c1);
  if(match){
    _st.found.push(k);render();
    if(_st.found.length===_st.B.sol.length){
      _st.over=true;
      setTimeout(()=>_ctx.win({movesCount:3-_st.lives,par:0},3-_st.lives,'Xato'),220);
    }
  }else{
    _st.lives--;
    _ctx.setMetric('❤️'.repeat(_st.lives)+'🖤'.repeat(3-_st.lives));
    render();
    if(_st.lives<=0){
      _st.over=true;
      setTimeout(()=>_ctx.fail('Jonlar tugadi!','3 ta noto‘g‘ri to‘rtburchak chizildi.','📐'),260);
    }
  }
}

function render(){
  if(!_el)return;
  const owner=Array.from({length:5},()=>Array(5).fill(-1));
  _st.found.forEach((k,idx)=>{const[r0,c0,r1,c1]=k.split(',').map(Number);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)owner[r][c]=idx;});
  const cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
    const cl=_st.clueMap.get(`${r},${c}`),ow=owner[r][c],isS=_st.start&&_st.start[0]===r&&_st.start[1]===c;
    const cls=isS?'ring-2 ring-violet-500 bg-violet-500/20':ow>=0?TINTS[ow%TINTS.length]:'glass-sub';
    cells.push(`<button type="button" data-rc="${r},${c}" class="aspect-square rounded-lg border border-slate-300/35 dark:border-white/10 font-extrabold text-sm flex items-center justify-center ${cls}">${cl||''}</button>`);
  }
  _el.innerHTML=`<div class="grid grid-cols-5 gap-1.5 max-w-[300px] mx-auto py-1">${cells.join('')}</div>`;
  _el.querySelectorAll('[data-rc]').forEach(b=>b.addEventListener('click',()=>{const[r,c]=b.dataset.rc.split(',').map(Number);tap(r,c);}));
}

export default {
  id:'shikaku',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(true);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
