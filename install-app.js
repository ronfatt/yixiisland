export function setupInstall(button,{notify=()=>{}}={}){
 let prompt=null;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const update=()=>{button.hidden=standalone();};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;update();});
 addEventListener('appinstalled',()=>{prompt=null;button.hidden=true;notify('已安装到桌面，下次点图标就能上岛。');});
 button.addEventListener('click',async()=>{
  if(prompt){const current=prompt;prompt=null;await current.prompt();await current.userChoice;return;}
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const dialog=document.createElement('dialog');dialog.className='install-dialog';
  const title=document.createElement('h2');title.textContent='把小岛放到手机桌面';
  const text=document.createElement('p');text.textContent=ios?'在 Safari 中点“分享”，选择“添加到主屏幕”，再点“添加”。':'打开浏览器菜单，选择“安装应用”或“添加到主屏幕”。建议使用 Chrome 或 Edge。';
  const close=document.createElement('button');close.textContent='知道了';close.onclick=()=>dialog.close();
  dialog.append(title,text,close);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
 });
 update();
 if('serviceWorker' in navigator&&import.meta.env.PROD)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
}
