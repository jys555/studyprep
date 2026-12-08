let _el=null,_ctx=null,_st=null;

function genHeaps(){
  const n=Math.random()<0.5?3:4;
  let h;
  do{
    h=Array.from({length:n},()=>3+Math.floor(Math.random()*6));
  }while(h.reduce((a,b)=>a^b,0)===0);
  return h;
}

function initGame(keep=false){
  const init=keep&&_st?.initial?[..._st.initial]:genHeaps();
  _st={initial:[...init],heaps:[...init],turns:0,busy:false,over:false};
  _ctx?.setMetric('Sizning navbat');
  render();
}

function take(h,cnt){
  if(_st.over||_st.busy||cnt<1||cnt>_st.heaps[h])return;
  _st.heaps[h]-=cnt;_st.turns++;
  if(_st.heaps.every(x=>x===0)){
    _st.over=true;render();
    setTimeout(()=>_ctx.win({movesCount:_st.turns,par:_st.turns},_st.turns,'Yurish'),220);
    return;
  }
  _st.busy=true;_ctx.setMetric('AI o‘ylamoqda...');render();
  setTimeout(()=>{
    if(!_el||_st.over)return;
    const xor=_st.heaps.reduce((a,b)=>a^b,0);
    let aiH=-1,aiTake=1;
    if(xor!==0){
      for(let i=0;i<_st.heaps.length;i++){
        const target=_st.heaps[i]^xor;
        if(target<_st.heaps[i]){aiH=i;aiTake=_st.heaps[i]-target;break;}
      }
    }else{
      aiH=_st.heaps.findIndex(x=>x>0);aiTake=1;
    }
    _st.heaps[aiH]-=aiTake;_st.busy=false;
    if(_st.heaps.every(x=>x===0)){
      _st.over=true;_ctx.setMetric('AI yutdi');render();
      setTimeout(()=>_ctx.fail('AI g‘alaba qozondi!','Optimal XOR strategiyali AI oxirgi cho‘pni oldi.','🔥'),260);
    }else{
      _ctx.setMetric('Sizning navbat');render();
    }
  },420);
}

function render(){
  if(!_el)return;
  const rows=_st.heaps.map((n,h)=>{
    const sticks=n?Array.from({length:n},(_,k)=>`<button type="button" data-tk="${h},${n-k}" ${_st.busy||_st.over?'disabled':''} class="w-3.5 h-11 rounded-full bg-gradient-to-b from-rose-500 via-amber-400 to-amber-600 hover:scale-110 transition shadow-sm" title="${n-k} ta olish"></button>`).join(''):'<span class="text-xs text-slate-400">Bo‘sh</span>';
    return `<div class="glass-sub rounded-2xl p-3 flex items-center justify-between gap-3"><span class="text-xs font-extrabold text-slate-500 w-10">#${h+1} (${n})</span><div class="flex items-center gap-1.5 flex-wrap flex-1 justify-center">${sticks}</div></div>`;
  }).join('');
  _el.innerHTML=`<div class="space-y-2.5 max-w-sm mx-auto py-1">${rows}</div>`;
  _el.querySelectorAll('[data-tk]').forEach(b=>b.addEventListener('click',()=>{const[h,c]=b.dataset.tk.split(',').map(Number);take(h,c);}));
}

export default {
  id:'nim',showNewBtn:true,allowUndo:false,
  mount(el,ctx){_el=el;_ctx=ctx;initGame(false);},
  reset(){initGame(true);},
  newBoard(){initGame(false);},
  destroy(){_el=null;_ctx=null;}
};
