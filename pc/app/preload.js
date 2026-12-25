const {contextBridge,ipcRenderer:r}=require('electron'),i=n=>v=>r.invoke(n,v),o=n=>f=>r.on(n,(_,x)=>f(x));
contextBridge.exposeInMainWorld('pc',{keys:i('keys'),search:i('search'),link:i('link'),rec:i('rec'),open:i('open'),haut:i('haut'),tele:i('tele'),teleEssai:i('teleEssai'),teleListe:i('teleListe'),teleEtat:i('teleEtat'),onKey:o('key'),onFound:o('found'),onTele:o('tele')});
