import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {bodies as all} from './data'
import {canvas,texture,sky,rand,rings,halo} from './art'
const $=s=>document.querySelector(s),panel=$('aside'),dialog=$('dialog'),sun=all[0]
const ico=path=>'<svg viewBox="0 0 24 24">'+path+'</svg>',path=d=>ico('<path d="'+d+'"/>')
const close=path('M6 6l12 12M6 18L18 6')
for(let [id,html] of Object.entries({
orbits:ico('<ellipse cx="12" cy="12" rx="11" ry="6" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'),
names:path('M3 4h9l10 10-8 8L3 11Z M8 8h.3'),help:ico('<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01"/>'),
full:path('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5'),plus:path('M5 12h14M12 5v14'),minus:path('M5 12h14'),reset:path('M4 4v6h6M4 10a8.5 8.5 0 1 1 .8 6'),
drag:path('M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3'),wheel:ico('<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>'),click:path('M4 3l6 18 3-7 7-3Z M14 14l6 6')
}))$('#'+id).insertAdjacentHTML('afterbegin',html)
$('.close').innerHTML=close;$('.close').onclick=()=>dialog.close()
$('#help').onclick=()=>dialog.showModal()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').remove()
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,16000),renderer=new T.WebGLRenderer({alpha:true,antialias:true}),el=renderer.domElement
el.id='space';document.body.prepend(el)
let bg=sky();bg.id='sky';document.body.prepend(bg)
const controls=new OrbitControls(cam,el)
controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.12;controls.rotateSpeed=.55
cam.position.set(0,innerWidth<620?8400:2460,5550)
controls.update()
const sphere=new T.SphereGeometry(1,72,48),light=new T.DirectionalLight(0xfff7eb,2.45)
scene.add(new T.AmbientLight(0xe2edff,.31),light)
const glow=halo();glow.scale.setScalar(sun.size*8);scene.add(glow)
const orbitGeo=new T.BufferGeometry().setFromPoints(Array.from({length:384},(_,i)=>new T.Vector3(Math.cos(i*Math.PI/192),0,Math.sin(i*Math.PI/192))))
let cur=null,time=0,rate=1,paused=false,lines=true,tags=true,w,h,scale,small,base,goal=1,changing=false
for(let b of all){
let map=texture(b),group=new T.Group(),mesh=new T.Mesh(sphere,b===sun?new T.MeshBasicMaterial({map}):new T.MeshPhongMaterial({map,specular:0x181818,shininess:16}))
mesh.rotation.z=b.en==='Saturn'?.34:-.12
group.add(mesh);group.scale.setScalar(b.size);scene.add(group)
if(b.en==='Saturn')group.add(rings())
if(!b.parent&&b!==sun){
let rim=new T.Mesh(sphere,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(b.color)}},vertexShader:'varying float edge;void main(){edge=pow(1.-clamp(normalize(normalMatrix*normal).z,0.,1.),3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;varying float edge;void main(){gl_FragColor=vec4(tint,edge*.8);}' }))
rim.scale.setScalar(1.003);group.add(rim)
}
let orbit=new T.LineLoop(orbitGeo,new T.LineBasicMaterial({transparent:true,opacity:b.parent?.19:.29,color:0x93b6dc,depthWrite:false}))
orbit.scale.setScalar(b.orbit);scene.add(orbit)
let tag=document.createElement('button');tag.className='tag'+(b.parent?' moon':'');tag.textContent=b.name;tag.onclick=()=>select(b);$('#labels').append(tag)
Object.assign(b,{group,mesh,orbitLine:orbit,tag})
if(!b.parent){
let btn=document.createElement('button'),c=canvas(116,76),sat=b.en==='Saturn',r=sat?21:b===sun?30:b.size>22?28:b.size<12?18:23
c.translate(58,38)
if(b===sun){c.shadowBlur=18;c.shadowColor='orange'}
c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=b.color;c.fill();c.save();c.clip()
c.drawImage(map.image,-2*r,-r,4*r,2*r)
let g=c.createRadialGradient(-r*.4,-r*.45,0,0,0,r)
g.addColorStop(0,'#ffffff38');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,b===sun?'#ff5b0066':'#000416c4');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
if(sat){c.rotate(-.36);for(let i=30;i<51;i++){c.strokeStyle=i%4?'#dbbf95':'#8c785d';c.beginPath();c.ellipse(0,0,i,i*.28,0,-.9,4.05);c.stroke()}}
btn.append(c.canvas,b.name);btn.onclick=()=>select(b);$('nav').append(btn);b.btn=btn
}}
let beltGeo=new T.BufferGeometry(),dots=[]
for(let i=0;i<2500;i++){let a=rand()*6.283,r=324+rand()*44;dots.push(r*Math.cos(a),(rand()-.5)*13,r*Math.sin(a))}
beltGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
const belt=new T.Points(beltGeo,new T.PointsMaterial({size:1.35,color:0xd2b9a5,transparent:true,opacity:.48}));scene.add(belt)
function distance(b){
if(b.en==='Earth')return '0 千米（参照点）'
if(b===sun)return '约 1.496 亿千米'
if(b.en==='Moon')return '平均约 38.44 万千米'
return '约 '+[Math.abs(b.au-1),b.au+1].map(x=>(x*1.496).toFixed(2)).join(' – ')+' 亿千米'
}
function card(b){
let [year,who]=b.discovery,[num,e]=(4*Math.PI*b.r**3/3).toExponential(3).split('e+')
let rows=[['平均半径',b.r.toLocaleString('zh-CN')+' 千米'],['体积',num+' × 10<sup>'+e+'</sup> 立方千米'],['距地球',distance(b)],['发现时间',year],['发现者',who]]
if(b.period)rows.push([b.parent?'绕'+b.parent.name+'周期':'公转周期',b.period.toLocaleString('zh-CN')+' 天'])
let links=b.parent?[b.parent,...b.parent.moons.filter(x=>x!==b)]:b.moons
panel.innerHTML='<button class="close" title="关闭并返回全景">'+close+'</button><em>'+(b.parent?b.parent.name+' · ':'')+b.type+'</em><h1>'+b.name+'<small>'+b.en+'</small></h1><p>'+b.desc+'</p>'+rows.map(([k,v])=>'<section><span>'+k+'</span><strong>'+v+'</strong></section>').join('')+(links.length?'<h4>'+(b.parent?'所属行星与其他卫星':'主要卫星')+'</h4>'+links.map(x=>'<button class="chip"><i class="dot" style="background:'+x.color+'"></i>'+x.name+'</button>').join(''):b!==sun?'<p>没有天然卫星</p>':'')+'<details><summary>数据与距离说明</summary><p>体积按平均半径以球体估算。日地、地月距离采用平均值。其他行星按圆形共面轨道，以平均日距之差和之和估算与地球的距离范围，卫星沿用所属行星的估算值。实际距离随日期变化，可能超出此范围。资料来源见操作指南。</p></details>'
panel.querySelector('.close').onclick=reset
panel.querySelectorAll('.chip').forEach((el,i)=>el.onclick=()=>select(links[i]))
panel.scrollTop=0
}
function layout(){
if(w && (w<620)!==(innerWidth<620))cam.position.set(0,innerWidth<620?8400:2460,5550).add(controls.target);w=innerWidth;h=innerHeight;small=w<=800||h<=590
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h)
base=Math.min(w/1190,(h-(small?155:202))/595)
base=Math.max(.13,base)
let dx=cur&&!small?-178:0,dy=cur&&small?-h*.21:small?-33:-51
cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.setViewOffset(w,h,-dx,-dy,w,h)
goal=cur?Math.min(small?w*.22:(w-400)*.21,h*(small?.13:.205))/cur.size*(cur.en==='Saturn'?.79:1):base
controls.minZoom=cur?goal*.18:base*.45;controls.maxZoom=cur?goal*4:base*32
cam.zoom=goal;cam.updateProjectionMatrix()
}
function select(b){
cur=b;panel.hidden=!b;document.body.classList.toggle('focus',!!b)
if(b)card(b)
for(let x of all)x.btn?.classList.toggle('selected',x===(b?.parent||b))
if(b)(b.parent||b).btn.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})
layout()
if(b){cam.zoom=goal*.68;changing=true}
}
function reset(){time=0;changing=false;select(null);cam.position.set(0,innerWidth<620?8400:2460,5550);controls.target.set(0,0,0);controls.update()}
window.onresize=layout;layout()
for(let [id,fn] of [['orbits',()=>lines=!lines],['names',()=>tags=!tags]])$('#'+id).onclick=()=>$('#'+id).classList.toggle('active',fn())
for(let id of ['plus','minus'])$('#'+id).onclick=()=>{changing=false;cam.zoom=T.MathUtils.clamp(cam.zoom*(id==='plus'?1.35:1/1.35),controls.minZoom,controls.maxZoom);cam.updateProjectionMatrix()}
controls.addEventListener('start',()=>changing=false)
function play(){let p=$('#play');p.title=paused?'继续运动':'暂停运动';p.innerHTML=paused?ico('<path fill="currentColor" d="M6 3l14 9-14 9Z"/>'):ico('<path style="stroke-width:4" d="M8 4v16M16 4v16"/>')}
play();$('#play').onclick=()=>{paused=!paused;play()}
$('#speed').onclick=()=>{rate=({1:5,5:20,20:.25,.25:1})[rate];$('#speed').textContent=rate+'×'}
$('#reset').onclick=reset
window.onkeydown=e=>{if(dialog.open)return;if(e.key==='Escape')reset();if(e.code==='Space'){e.preventDefault();$('#play').click()}}
let down
function pick(e){return all.filter(b=>b.group.visible&&Math.hypot(e.clientX-b.x,e.clientY-b.y)<Math.max(9,b.radius)).sort((a,b)=>a.z-b.z)[0]}
el.onpointerdown=e=>down=[e.clientX,e.clientY]
el.onpointermove=e=>el.style.cursor=e.buttons?'grabbing':pick(e)?'pointer':'grab'
el.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){let b=pick(e);if(b)select(b)}down=null}
const tmp=new T.Vector3()
let last=performance.now()
renderer.setAnimationLoop(now=>{
let dt=Math.min(.06,(now-last)/1000);last=now
if(!paused&&!dialog.open)time+=dt*rate
if(changing){cam.zoom+=(goal-cam.zoom)*(1-Math.exp(-dt*8));cam.updateProjectionMatrix();if(Math.abs(cam.zoom-goal)<goal*.002)changing=false}
let family=cur?.parent||cur
belt.visible=!cur;belt.rotation.y=time*.002;glow.visible=!cur||cur===sun
for(let b of all){
let a=b.angle-time*(b.parent?.19*(b.en==='Triton'?-1:1)/Math.pow(b.period,.28):.018/Math.sqrt(b.au||1))
b.group.position.set(Math.cos(a)*b.orbit,0,Math.sin(a)*b.orbit)
if(b.parent){b.group.position.add(b.parent.group.position);b.orbitLine.position.copy(b.parent.group.position)}
b.group.visible=!cur||b===family||b.parent===family
b.orbitLine.visible=lines&&b!==sun&&b.group.visible&&(!cur||!!b.parent)&&(!b.parent||!!cur||cam.zoom*b.parent.size>54)
b.mesh.rotation.y=0+time*.043
}
tmp.copy(cur?cur.group.position:sun.group.position).sub(controls.target)
cam.position.add(tmp);controls.target.add(tmp);controls.update();cam.updateMatrixWorld()
light.position.set(-4,3,3).applyQuaternion(cam.quaternion)
if(cur?.parent){
let center=cur.group.position.clone().project(cam)
for(let b of [family,...family.moons]){
if(b===cur)continue
tmp.copy(b.group.position).project(cam)
if(tmp.z<center.z && Math.hypot((tmp.x-center.x)*w/2,(tmp.y-center.y)*h/2)<(b.size*(b.en==='Saturn'?2.4:1)+cur.size)*cam.zoom)b.group.visible=false
}}
let rects=[]
for(let b of all){
tmp.copy(b.group.position).project(cam)
b.x=(tmp.x+1)*w/2;b.y=(1-tmp.y)*h/2;b.z=tmp.z;b.radius=b.size*cam.zoom
let label=b.tag,x=b.x,y=b.y+b.radius+(b.en==='Saturn'?b.radius*.34:0)+5
if(w<620&&!cur&&b.en==='Mercury'){x-=16;y-=9}
let show=tags&&b.group.visible&&b!==cur&&(!b.parent||cur||b.radius>12)&&x>15&&x<w-15&&y>45&&y<h-(small?85:132)&&!rects.some(([a,d])=>Math.abs(a-x)<(w<620?37:58)&&Math.abs(d-y)<23)
label.hidden=!show;label.style.display=show?'flex':'none'
if(show){rects.push([x,y]);label.style.left=x+'px';label.style.top=y+'px'}
}
renderer.render(scene,cam)
})
