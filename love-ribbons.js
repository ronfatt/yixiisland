// A close-up of the branches keeps the throwing gesture visible on small screens.
export function ribbonPortrait(container, count, throwing = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 224;
  canvas.style.cssText = 'width:100%;display:block;border-radius:14px';
  canvas.setAttribute('aria-hidden','true');
  container.append(canvas);
  const ctx = canvas.getContext('2d');
  const start = performance.now();
  function draw(now) {
    if (!canvas.isConnected) return;
    const t = throwing ? Math.min(1,(now-start)/950) : 1;
    ctx.fillStyle = '#fff1d9';
    ctx.fillRect(0,0,600,224);
    ctx.lineCap='round';
    ctx.strokeStyle='#80503d';
    ctx.lineWidth=18;
    ctx.beginPath();ctx.moveTo(40,235);ctx.quadraticCurveTo(160,80,535,56);ctx.stroke();
    for(let i=0;i<60;i++) {
      const x=95+(i*83)%470,y=110-(x-95)*.14+Math.sin(i*3.7)*32;
      ctx.fillStyle=['#df8e99','#ffc3c6','#f0a3ac'][i%3];
      ctx.beginPath();ctx.arc(x,y,6+i%8,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<Math.min(count,12);i++) {
      const last=i===Math.min(count,12)-1;
      const x=135+i*34+(last?(1-t)*110:0);
      const branchT=(-240+Math.sqrt(240*240+1020*(135+i*34-40)))/510;
      const y=235-310*branchT+131*branchT*branchT+(last?(1-t)*104-Math.sin(Math.PI*t)*120:0);
      ctx.strokeStyle=i%2?'#d43b37':'#b32832';ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-8,y+20,x+3,y+38);ctx.moveTo(x,y);ctx.lineTo(x+12,y+28);ctx.stroke();
    }
    if(t<1) requestAnimationFrame(draw);
  }
  draw(start);
}
