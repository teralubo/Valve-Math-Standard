(() => {
  const ignored=new Set(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','INPUT','SELECT','OPTION','CODE','PRE','KBD','SAMP','IFRAME','SVG','CANVAS']);
  let cfg={enabled:true,mode:'extended',replaceRomanIII:false,domains:[]};let scheduled=false;
  const isIgnored=e=>!e||ignored.has(e.tagName)||e.isContentEditable||e.closest?.('[contenteditable="true"],input,textarea,select,code,pre,[data-vms-ignore]');
  function visit(node){if(!node)return;if(node.nodeType===Node.TEXT_NODE){const p=node.parentElement;if(isIgnored(p))return;const old=node.nodeValue,newText=VMSShared.translate(old,cfg);if(newText!==old)node.nodeValue=newText;return;}
    if(node.nodeType!==Node.ELEMENT_NODE&&node.nodeType!==Node.DOCUMENT_NODE)return;
    if(node.nodeType===Node.ELEMENT_NODE&&isIgnored(node))return;
    for(const child of node.childNodes)visit(child);
    if(cfg.shadowDom&&node.shadowRoot)visit(node.shadowRoot);
  }
  function run(){scheduled=false;if(!cfg.enabled||cfg.domains.includes(location.hostname))return;visit(document.body);if(document.title){const t=VMSShared.translate(document.title,cfg);if(t!==document.title)document.title=t;}}
  function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(run);}
  const api=globalThis.browser||globalThis.chrome;
  api?.storage?.local?.get(['vmsConfig','vmsEnabled']).then(v=>{cfg={...cfg,...(v.vmsConfig||{}),enabled:v.vmsEnabled!==false};run();}).catch(()=>run());
  if(api?.storage?.onChanged)api.storage.onChanged.addListener(ch=>{if(ch.vmsConfig)cfg={...cfg,...ch.vmsConfig.newValue};if(ch.vmsEnabled)cfg.enabled=ch.vmsEnabled.newValue!==false;schedule();});
  new MutationObserver(records=>{for(const r of records){if(r.type==='characterData'){visit(r.target);}else for(const n of r.addedNodes)visit(n);}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
