/* Preview adapter: decorate only existing semantic controls; no new action,
  data, state, save or game handler. Native action elements stay authoritative. */
(function(){
 if(window.TienGioiPresentation)return;
 const roles=[['[data-replay-next]','next'],['[data-replay-back]','back'],['[data-replay-close]','close'],['[data-dialog-confirm]','check'],['.gear-dialog-close','close'],['.r10-roster-details>summary','info']];
 function sync(root=document){
  for(const [selector,symbol] of roles)for(const el of root.querySelectorAll(selector)){el.classList.add('tg-icon');el.dataset.tgSymbol=symbol;}
  for(const el of root.querySelectorAll('[data-replay-play]')){el.classList.add('tg-icon');el.dataset.tgSymbol=el.textContent.includes('Tạm dừng')?'pause':'play';}
 }
 function mount(){sync();const observer=new MutationObserver(()=>sync());observer.observe(document.body,{childList:true,subtree:true,characterData:true});return ()=>observer.disconnect();}
 window.TienGioiPresentation=Object.freeze({mount,sync,version:'r1'});
})();