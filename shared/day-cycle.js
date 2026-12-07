export const ISLAND_TIME_ZONE='Asia/Kuala_Lumpur';
const frames=[
 {hour:0,night:1,sky:'#09142f',horizon:'#30315c',sun:'#b8ccff',hemi:'#8e9fd8',ground:'#24374d',ocean:'#102c53',shallow:'#246583',power:.65,ambient:1.05,label:'星夜'},
 {hour:5.5,night:1,sky:'#111d3e',horizon:'#51415e',sun:'#c4ceff',hemi:'#959fd0',ground:'#2f3e51',ocean:'#153957',shallow:'#307385',power:.7,ambient:1.05,label:'黎明'},
 {hour:7,night:.15,sky:'#e9b5aa',horizon:'#ffe1b3',sun:'#ffcf9b',hemi:'#ffe2d1',ground:'#638665',ocean:'#65b6c5',shallow:'#8ad9cd',power:1.9,ambient:1.7,label:'晨光'},
 {hour:9,night:0,sky:'#8fd8ef',horizon:'#bce9ed',sun:'#fff0d1',hemi:'#fff5e4',ground:'#649464',ocean:'#27b9d0',shallow:'#64d9d0',power:2.6,ambient:1.9,label:'晴昼'},
 {hour:16.5,night:0,sky:'#8fd8ef',horizon:'#bce9ed',sun:'#fff0d1',hemi:'#fff5e4',ground:'#649464',ocean:'#27b9d0',shallow:'#64d9d0',power:2.6,ambient:1.9,label:'晴昼'},
 {hour:18.5,night:.35,sky:'#997da8',horizon:'#ffc6a1',sun:'#ffb780',hemi:'#e6b4c2',ground:'#4b6768',ocean:'#597d9f',shallow:'#79b7b7',power:1.65,ambient:1.45,label:'晚霞'},
 {hour:20,night:1,sky:'#09142f',horizon:'#30315c',sun:'#b8ccff',hemi:'#8e9fd8',ground:'#24374d',ocean:'#102c53',shallow:'#246583',power:.65,ambient:1.05,label:'星夜'},
 {hour:24,night:1,sky:'#09142f',horizon:'#30315c',sun:'#b8ccff',hemi:'#8e9fd8',ground:'#24374d',ocean:'#102c53',shallow:'#246583',power:.65,ambient:1.05,label:'星夜'}
];
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:ISLAND_TIME_ZONE,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function sampleDayCycle(date=new Date()){
 const parts=Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]));const hour=+parts.hour+parts.minute/60+parts.second/3600;
 const index=frames.findIndex((f,i)=>i<frames.length-1&&hour>=f.hour&&hour<frames[i+1].hour);const a=frames[Math.max(0,index)],b=frames[Math.max(0,index)+1];const t=(hour-a.hour)/(b.hour-a.hour);const mix=t*t*(3-2*t);
 return {hour,time:`${parts.hour}:${parts.minute}`,timeZone:ISLAND_TIME_ZONE,label:mix<.5?a.label:b.label,night:a.night+(b.night-a.night)*mix,power:a.power+(b.power-a.power)*mix,ambient:a.ambient+(b.ambient-a.ambient)*mix,a,b,mix};
}
