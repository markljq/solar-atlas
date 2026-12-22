import * as T from 'three'
let seed=4242
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const grid=Float32Array.from({length:65536},rand)
function noise(x,y){
let i=Math.floor(x),j=Math.floor(y)*256,a=x-i,b=y-Math.floor(y)
a*=a*(3-2*a);b*=b*(3-2*b)
return (grid[(i+j)&65535]*(1-a)+grid[(i+j+1)&65535]*a)*(1-b)+(grid[(i+j+256)&65535]*(1-a)+grid[(i+j+257)&65535]*a)*b
}
function fb(x,y){return noise(x,y)*.46+noise(x*2,y*2)*.25+noise(x*4,y*4)*.15+noise(x*9,y*9)*.09+noise(x*23,y*23)*.05}
export function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function texture(b){
const w=b.parent?256:768,h=w/2,ctx=canvas(w,h),img=ctx.createImageData(w,h),base=b.color.match(/\w\w/g).map(x=>parseInt(x,16)),name=b.en
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
let u=i/w,v=j/h,x=u*12,y=v*6,t=fb(x+12,y),q=fb(x*5,y*5),f=.45+.95*t+.24*(q-.5),c=base
if(name==='Sun'){
let l=fb(x*4+t,y*4+t)*.57+fb(x*19,y*19)*.32+q*.11+rand()*.11
c=[255,Math.min(248,42+l*238),Math.max(8,l*209-65)];f=1
}else if(name==='Earth'){
let land=fb(x+t*1.4,y+t*1.5)+.12*(q-.5),ice=Math.abs(v-.5)+q*.115>.49
c=ice?[225,244,250]:land>.54?(land>.61?[92,136,85]:[155,152,88]):[22,89,176]
let cloud=Math.max(0,Math.min(1,(fb(x*2+t,y*4+t*2)-.545)*5))
c=c.map(a=>a+(255-a)*cloud);f=.76+q*.54
}else if(['Jupiter','Saturn','Neptune','Uranus','Venus'].includes(name)){
let a=y+.023*t+.035*q+.032*Math.sin(x*2+t*5)
if(name==='Venus')a+=t*.72
let stripe=noise(a*9,24)*.5+noise(a*28,40)*.24+noise(a*104,9)*.11+q*.15
if(name==='Jupiter'){
let r=Math.hypot((u-.26)*21,(v-.64)*31)
let k=Math.min(1,Math.max(0,.54+(stripe-.5)*2+.21*Math.cos(a*8)))
c=[255-99*k,241-155*k,211-163*k]
if(r<1)c=r<.75?[202,97,58]:[255,219,174]
f=.87+q*.26
}else f=1+(stripe-.5)*(name==='Uranus'?.18:name==='Neptune'?.49:.86)+.08*Math.cos(y*5)
}else{
f+=.14*(rand()-.5)+.3*(fb(x*19,y*19)-.5)
if(name==='Mars'&&Math.abs(v-.5)>.446+.055*t)c=[240,226,216]
}
let p=(j*w+i)*4
for(let m=0;m<3;m++)img.data[p+m]=c[m]*f
img.data[p+3]=255
}
ctx.putImageData(img,0,0)
if(b.parent||name==='Mercury'||name==='Mars'){
for(let k=0;k<600;k++){
let x=rand()*w,y=rand()*h,r=w*(.0006+.013*rand()**6)
ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle='#160e101c';ctx.fill()
ctx.beginPath();ctx.arc(x,y,r,0,2.8);ctx.strokeStyle='#ffffff33';ctx.lineWidth=r*.17;ctx.stroke()
}}
let map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;return map
}
export function sky(){
let ctx=canvas(1920,1080)
let d=ctx.createImageData(1920,1080)
for(let i=0;i<1920;i+=2)for(let j=0;j<1080;j+=2){
let x=i/220,y=j/220,a=fb(x,y),l=Math.exp(-(((y+x*.45-4.15)+(a-.5)*1.6)**2)*1.6)*a*fb(x*4,y*4)
for(let m of [0,1,1920,1921]){let p=(j*1920+i+m)*4;d.data.set([3+a*4+l*32,6+a*6+l*48,14+a*12+l*79,255],p)}
}
ctx.putImageData(d,0,0)
for(let i=0;i<6200;i++){
let x=rand()*1920,y=rand()*1080,r=.25+rand()**5*1.15
ctx.fillStyle=rand()<.16?'#ffe3bf':'#c2dfff';ctx.globalAlpha=.18+rand()*.73
if(r>1.31){ctx.shadowBlur=7;ctx.shadowColor='#80bbff'}
ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.shadowBlur=0
}
return ctx.canvas
}
export function halo(){
let c=canvas(512),g=c.createRadialGradient(256,256,0,256,256,256)
for(let [x,color] of [[0,'#fffacf'],[.238,'#fff1a9'],[.25,'#ffb634'],[.28,'#ff8c16ac'],[.35,'#ff630450'],[.55,'#ff610017'],[1,'#ff450000']])g.addColorStop(x,color)
c.fillStyle=g;c.fillRect(0,0,512,512)
return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c.canvas),blending:T.AdditiveBlending,depthWrite:false}))
}
export function rings(){
let group=new T.Group()
for(let i=0;i<175;i++){
let r=1.22+i*.0067
if(r>1.93&&r<2.01||r>2.23&&r<2.25)continue
let mesh=new T.Mesh(new T.RingGeometry(r,r+.0069,160),new T.MeshBasicMaterial({color:new T.Color('#ffe0ac').multiplyScalar(.5+rand()*.49),transparent:true,opacity:(r<1.5?.34:r<1.93?.95:.74)*(.63+.37*rand()),side:T.DoubleSide,depthWrite:false}))
group.add(mesh)
}
group.rotation.order='ZXY';group.rotation.x=-1.6;group.rotation.z=.34
return group
}
