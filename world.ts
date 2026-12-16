import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function createWorld(canvas,info){
const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'}), scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.035,65)
const fog=0x192e39
scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,.052)
cam.rotation.order='YXZ'
const data=[],walls=[],targets=[],doors={},lamps=[]
let seed=171,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const noise=document.createElement('canvas');noise.width=noise.height=512
const c=noise.getContext('2d')
c.fillStyle='#dedede';c.fillRect(0,0,512,512)
for(let i=0;i<1300;i++){c.fillStyle='rgba(24,24,24,'+rand()*.1+')';c.fillRect(rand()*512,rand()*512,rand()*6,rand()*60)}
let pixels=c.getImageData(0,0,512,512)
for(let i=0;i<pixels.data.length;i+=4){let n=(rand()-.53)*64;for(let j=0;j<3;j++)pixels.data[i+j]+=n}
c.putImageData(pixels,0,0)
const tex=new T.CanvasTexture(noise);tex.wrapS=tex.wrapT=T.RepeatWrapping
const mat=new T.MeshBasicMaterial({vertexColors:true,map:tex}), torch={value:0}, blackout={value:0}
mat.onBeforeCompile=s=>{
 s.uniforms.torch=torch;s.uniforms.blackout=blackout
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
 s.fragmentShader='varying vec3 wp; uniform float torch,blackout;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p=wp;float h=mod(-p.z+1.,6.)-3.;
 float pool=exp(-.32*h*h);
 float lamp=exp(-.44*pow(abs(p.x+4.25),2.)-.72*pow(abs(mod(-p.z-.5,3.)-1.5),2.));
 float outside=step(1.6,p.x);
 vec3 shade=mix(vec3(.056,.104,.153)+vec3(.67,.92,.8)*pow(pool,1.6)*(1.-blackout*.79),vec3(.32,.235,.165)+lamp*vec3(1.35,.91,.52),1.-smoothstep(-1.65,-1.2,p.x));
 shade*=.65+.35*smoothstep(.0,.42,p.y);
 if(p.y<.012)shade+=vec3(.26,.43,.47)*pool*exp(-2.*p.x*p.x);
 if(p.z>2.5)shade=vec3(.18,.31,.36)+vec3(.65,.64,.47)*exp(-.38*(p.x-1.)*(p.x-1.));
 float f=length(vViewPosition.xy)/max(.01,vViewPosition.z);
 shade+=torch*vec3(1.25,1.1,.84)*(1.-smoothstep(.07,.48,f))/(1.+.095*dot(vViewPosition,vViewPosition));
 outgoingLight*=mix(shade,vec3(.56,.7,.78),outside);
 #include <opaque_fragment>`.replaceAll('vViewPosition','((viewMatrix*vec4(wp,1.)).xyz * -1.)'))
}
const dark=0x14212a,wood=0x77462e,cream=0xd6c8a6,green=0x46756b,red=0xc12c24,brass=0xc68e49
function geo(g,x,y,z,col,rot=0){
 g.rotateY(rot);g.translate(x,y,z)
 let a=g.attributes.position,n=g.attributes.normal,colors=[],color=new T.Color(col)
 for(let i=0;i<a.count;i++){
 let k=.75+n.getY(i)*.23+n.getZ(i)*.08+n.getX(i)*.08
 colors.push(color.r*k,color.g*k,color.b*k)
 g.attributes.uv.setXY(i,(a.getX(i)+a.getZ(i))*.47,(a.getY(i)+a.getZ(i))*.47)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));data.push(g.index?g.toNonIndexed():g)
}
function block(x,y,z,w,h,d,col,solid=false){geo(new T.BoxGeometry(w,h,d),x,y,z,col);if(solid)walls.push([x-w/2,x+w/2,z-d/2,z+d/2])}
function cyl(x,y,z,r,h,col,top=r){geo(new T.CylinderGeometry(top,r,h,16),x,y,z,col)}
function sign(x,y,z,w,h,txt,angle=0,bg='#14262a',fg='#f5dfaf'){
 const cv=document.createElement('canvas');cv.width=384;cv.height=Math.max(64,Math.round(384*h/w))
 let g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,384,cv.height);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(6,6,372,cv.height-12)
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.font='bold '+Math.floor(cv.height*.57)+'px serif';g.fillText(txt,192,cv.height*.52,350)
 let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m}));o.position.set(x,y,z);o.rotation.y=angle;scene.add(o);return o
}
function strip(x,y,z,w,h,d,color){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));o.position.set(x,y,z);scene.add(o);return o}
const side=Math.PI/2
// Match interactive surfaces independently of the broad keyboard proximity prompt.
function point(id,x,z,label){
 const bounds:T.Box3[]=[]
 function box(a,b,c,w,h,d){
  bounds.push(new T.Box3().setFromCenterAndSize(new T.Vector3(a,b,c),new T.Vector3(w,h,d)))
 }
 if(id==='lobby'){
  box(0,1.4,3.17,2.47,2.8,.12)
  box(1.43,1.18,3.26,.41,.62,.12)
  box(2.48,1.62,3.18,1.54,.74,.1)
 }else if(id==='lift')box(0,1.32,.87,2.08,2.65,.14)
 else if(id==='stairs')box(0,1.4,z,2.95,2.8,.17)
 else if(id==='plan')box(-1.31,1.6,.32,.1,.54,.81)
 else if(id.startsWith('door')){
  box(-1.43,1.14,z,.16,2.28,1.16)
  box(-1.26,1.42,z+.96,.15,.67,.54)
 }else{
  if(id==='table')box(-3.76,.34,z,1.41,.68,1.41)
  else box(x-.45,.46,z,1.06,.92,2.15)
  if(id==='prints')box(-3.78,1.49,z,.22,.72,2.23)
  else if(id==='clock')box(-5.71,1.52,z,.26,1.26,1.06)
  else box(-5.42,1.26,z,.71,.98,1.25)
 }
 targets.push({id,x,z,label,bounds})
}
const ray=new T.Raycaster(),hit=new T.Vector3(),uv=new T.Vector2()
function pick(clientX,clientY){
 if(tour.length)return null
 const rect=canvas.getBoundingClientRect()
 uv.set((clientX-rect.left)*2/rect.width-1,1-(clientY-rect.top)*2/rect.height)
 ray.setFromCamera(uv,cam)
 let nearest=null,best=Infinity
 for(const p of targets){
  if(!reachable(p))continue
  for(const box of p.bounds){
   if(!ray.ray.intersectBox(box,hit))continue
   const distance=cam.position.distanceToSquared(hit)
   if(distance<best){best=distance;nearest=p}
  }
 }
 return nearest
}
function reachable(p){
 if((p.id==='lobby')!==lobby)return false
 if(p.id.startsWith('door')&&!doors[p.id.slice(4)].visible)return false
 if(rooms.includes(p.id)?x> -1.38||Math.abs(z-p.z)>1.5:x< -1.8)return false
 return Math.hypot(p.x-x,p.z-z)<(p.id==='clock'?2.4:2.05)
}

function umbrella(x,z,y=0){
 cyl(x,y+.62,z,.015,1.24,brass);cyl(x,y+.53,z,.046,.99,red,.218)
 for(let j=0;j<9;j++){let t=j*.698;let rod=new T.CylinderGeometry(.006,.006,1.02,6);rod.rotateZ(-.17);geo(rod,x+.135*Math.cos(t),y+.53,z-.135*Math.sin(t),0x692126,t)}
 cyl(x,y+.99,z,.135,.045,0x601516)
}
// Covered lobby and replacement lift
block(0,-.075,7,7,.15,8,0x9da49b);block(0,3,7,7,.1,8,0x485657)
for(let x of [-3.5,3.5])block(x,1.5,7,.1,3,8,cream,true)
for(let i=0;i<14;i++){
 block(-3.45+i*.5,.005,7,.008,.007,8,dark)
 block(0,.005,3+i*.5,7,.007,.009,dark)
}
block(0,1.5,3,7,3,.1,cream,true)
for(let j=0;j<2;j++)block(-.57+j*1.14,1.24,3.12,1.13,2.48,.1,0x829298)
block(0,1.22,3.19,.022,2.45,.026,dark)
for(let x of [-1.17,1.17])block(x,1.27,3.19,.079,2.54,.15,dark)
block(0,2.51,3.19,2.4,.093,.15,dark)
block(1.43,1.15,3.25,.19,.42,.08,dark)
sign(1.43,1.15,3.3,.16,.18,'▲',0,'#486055','#f5bb6e')
sign(0,2.69,3.2,.72,.24,'▲  1');sign(1.5,1.6,3.2,.47,.21,'2014')
for(let i=0;i<12;i++){let x=-3+i%4*.51,y=1+Math.floor(i/4)*.4;block(x,y,3.22,.49,.37,.24,dark);sign(x,y,3.36,.39,.18,''+(101+100*Math.floor(i/4)+i%4))}
sign(2.48,1.62,3.18,1.48,.68,'青葉荘   1 · 2 · 3')
strip(0,2.91,6,2,.04,.25,0xd4efec)
point('lobby',0,3.44,'Lift  /  directory')
// Gallery
block(0,-.095,-9,3,.19,20,0x899793);block(0,2.94,-9,3,.16,20,0x919685)
for(let k=0;k<39;k++)block(0,.002,.69-k*.5,2.93,.004,.007,0x414b4b)
block(0,1.45,1,3,3,.13,cream,true)
for(let x of [-.49,.49])block(x,1.19,.89,.965,2.38,.12,brass)
sign(0,2.57,.82,.64,.23,'◆  4',Math.PI,'#2a1816','#ff9255');point('lift',0,.7,'Brass lift')
for(let i=0;i<3;i++)block(-1.2+i*.092,2.72,-9,.052,.052,19,0x785c48)
for(let j=0;j<3;j++)for(let i=0;i<5;i++){
 let z=-2-j*6-i*.35
 block(.46,.01,z,.058,.01,.127,0x31414a)
 block(.25,.01,z+.19,.058,.01,.127,0x324249)
}
block(1.4,.29,-9,.14,.58,20,green,true)
for(let i=0;i<113;i++)block(1.4,.84,.89-i*.176,.027,.7,.027,0x263f41)
for(let i=0;i<3;i++)block(1.4,.6+i*.28,-9,.066,.065,20,green)
for(let j=0;j<7;j++){block(1.4,1.48,-j*3,.15,2.96,.15,cream);block(0,2.76,-j*3,3,.23,.14,0x68736c)}
for(let i=2;i<18;i+=6){block(0,2.79,-i,.31,.12,1.55,dark);lamps.push(strip(0,2.709,-i,.19,.038,1.34,0xccfff1));strip(-1.34,.23,-i,.035,.09,.29,0xefaa61)}
for(let i=0;i<34;i++){
 let x=6+rand()*18,z=rand()*44-30,y=rand()*11-6
 block(x,y-8,z,3.5,16,4,0x213447)
 for(let j=0;j<9;j++)block(x-1.77,y-.7-rand()*8,z+rand()*3-1.5,.04,.44,.64,rand()>.55?0xffb85d:0x729aa7)
}
const rooms=['office','prints','table','clock','bed'],names=['管理室','401','402','403','404']
for(let i=0;i<5;i++){
 let z=-2-i*3,id=rooms[i]
 for(let j of [-1,1]){
 block(-1.42,1.45,z+j*1.04,.17,2.9,.92,cream,true)
 block(-1.31,.38,z+j*1.04,.055,.76,.92,green)
 block(-1.29,.78,z+j*1.04,.06,.04,.92,wood)
 block(-1.35,1.16,z+j*.615,.26,2.32,.095,dark,true)}
 block(-1.41,2.59,z,.23,.62,1.24,cream)
 sign(-1.266,1.6,z+.96,.51,.234,names[i],side)
 block(-1.16,2.22,z+.87,.54,.25,.07,dark)
 sign(-1.14,2.22,z+.92,.48,.21,i?names[i]:'OFFICE',0,'#222a29','#f9d597')
 block(-1.28,1.26,z+.96,.075,.27,.16,dark);block(-1.22,1.25,z+.96,.025,.043,.056,brass)
 if(i!==1){
 let door=new T.Group();scene.add(door);doors[id]=door;door.position.set(-1.46,0,z)
 for(let [x,y,q,w,h,d,col] of [[0,1.13,0,.09,2.26,1.15,green],[.05,1.13,0,.02,2.09,1.01,0x335953],[.072,.98,.44,.085,.195,.065,brass],[.06,.61,0,.025,.1,.45,dark],[.08,1.57,0,.04,.046,.046,brass]]){
 let o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:col}));o.position.set(x,y,q);door.add(o)}
 point('door'+id,-1.3,z,i?names[i]:'Caretaker’s office')}
 let back=i===1?-3.94:-5.85
 block(back,1.46,z,.1,3,3,cream,true)
 block(-3.7,1.45,z+1.5,4.5,3,.1,0xb7a98c,true)
 block(-3.7,2.9,z,4.5,.13,3,wood)
 for(let j=0;j<6;j++){block(-3.69,-.036,z-1.25+j*.5,4.5,.07,.488,i===2?0xd5bf81:0x976740)}
 for(let q of [-1.36,1.36])block(back+.09,1.44,z+q,.13,2.87,.12,wood)
 for(let y of [.1,2.22,2.76])block(back+.09,y,z,.15,.095,3,wood)
 block(-2,.01,z+.19,.25,.02,.26,0x3e7a9b)
 let bx=back+.62
 cyl(bx,2.62,z,.012,.55,dark);cyl(bx,2.32,z,.27,.19,brass,.12);strip(bx,2.22,z,.32,.035,.31,0xffdc8e)
 if(i!==2){block(bx,.37,z,.9,.74,2,wood,true);block(bx,.775,z,1,.065,2.1,0x9f6340)
 for(let j=-1;j<=1;j++){block(bx+.466,.43,z+j*.65,.045,.5,.61,0x563326);block(bx+.511,.5,z+j*.65,.06,.04,.2,brass)}}
 let title=['Recorder','Photograph rail','Table & television','Clock & records','Map & camcorder'][i]
 point(id,i===2?-3.73:bx+.46,z,title)
 if(i===1){
 umbrella(-1.01,z-.91)
 for(let j=0;j<4;j++){let q=z-.83+j*.55;block(back+.1,1.49,q,.14,.64,.5,wood);block(back+.18,1.49,q,.03,.55,.425,cream)
 for(let a=-1;a<=1;a++)block(back+.21,1.45+Math.abs(a)*.06,q+a*.11,.03,.22,.09,dark)}
 }else if(i===3){
 block(back+.12,1.52,z,.17,1.19,.99,wood);sign(back+.22,1.58,z,.78,.7,'◷',side,'#dfcba8','#201c16')
 block(bx,.86,z,.5,.1,.7,dark);for(let k=0;k<4;k++)block(bx,.824+k*.009,z+.6,.41,.009,.33,cream)
 }else{
 if(i===2){
 block(-3.76,.39,z,1.34,.11,1.31,wood,true)
 for(let t of [-1,1])for(let j of [-1,1])block(-3.76+.51*j,.2,z+.5*t,.09,.4,.09,dark)
 for(let t=0;t<4;t++){let a=Math.PI*t/2;cyl(-3.76+.48*Math.cos(a),.52,z+.48*Math.sin(a),.065,.16,cream,.083)}
 block(-3.76,.06,z+1,.75,.12,.54,red);block(-5.33,.33,z,.88,.66,1.5,wood,true)
 for(let j=0;j<12;j++)block(-2.1-j*.28,1.15,z-1.42,.036,2.3,.06,wood)
 }else if(i===4){umbrella(-4.94,z+.73,.83);block(-4,.14,z-1.05,2,.28,.74,cream,true)}
 block(-5.42,1.26,z,.63,.9,1.18,dark)
 sign(-5.09,1.29,z,1,.71,i===0?'CH  04':i===2?'▶  VHS':'Ⅱ  PAUSE',side,'#32484c','#bdd4c4')
 }
}
block(-3.7,1.45,-15.5,4.5,3,.12,cream,true)
block(-1.44,1.44,-17.25,.16,3,3.5,cream,true);block(-1.44,1.44,.26,.16,3,1.5,cream,true)
block(0,1.44,-19,3,3,.1,green,true);sign(0,1.98,-18.91,1.49,.4,'↓   非常口    EXIT',0,'#12493f','#dbffde')
for(let i=0;i<7;i++)block(0,-.12*i,-19+i*.24,2.68,.1,.24,dark)
point('stairs',0,-18.97,'Descend stairs');block(.41,.015,-17.61,.23,.02,.12,cream)
sign(-1.31,1.6,.32,.72,.42,'1 · 2 · 3',side);point('plan',-1.25,.25,'Evacuation plan')
let drops=[]
for(let j=0;j<860;j++){
 let a=1.6+rand()*4,b=rand()*8,c=-rand()*23
 drops.push(a,b,c,a+.026,b+.18,c)
}
let rainGeo=new T.BufferGeometry()
rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0x9dcbdb,transparent:true,opacity:.24}));scene.add(rain)
const merged=mergeGeometries(data);scene.add(new T.Mesh(merged,mat));data.forEach(g=>g.dispose())
let x=0,z=0,yaw=0,pitch=0,focus=null,lobby=false
let tour=[]
function guide(stage){
 tour=[]
 let id=['lobby','prints','table','clock','office','bed','lift','lift'][stage]
 if(doors[id]?.visible)id='door'+id
 let target=targets.find(t=>t.id===id),dest=target.z
 if(lobby)tour=[[0,5,0]]
 else if(id==='lift')tour=[[0,z,0],[0,-.7,Math.PI]]
 else tour=[[0,z,0],[0,dest,Math.PI/2],[id.startsWith('door')?0:Math.min(-1.84,target.x+1.25),dest,Math.PI/2]]
 return true
}
function spawn(l=false,back=false){tour=[];lobby=l;x=0;z=l?8.4:back?-1.05:-.18;yaw=back?Math.PI:0;pitch=-.065}
function sync(state){
 for(let k in doors)doors[k].visible=!state.open.includes(k)
 blackout.value=state.stage>=4?.75:0;lamps.forEach((o,i)=>o.visible=state.stage<4||i===0)
}
function clear(a,b){
 if(lobby)return b>3.63&&b<10&&Math.abs(a)<3.1
 if(b< -18.49||b>.52||a>1.13||a< -5.53)return false
 for(let [l,r,t,u] of walls)if(a>l-.185&&a<r+.185&&b>t-.185&&b<u+.185)return false
 return !Object.values<any>(doors).some(o=>o.visible&&Math.abs(a+1.46)<.26&&Math.abs(b-o.position.z)<.74)
}
function frame(dt,f,s,turn,look,light,low){
 rain.position.y=-1-(performance.now()*.006)%4
 if(f||s||turn||look)tour=[]
 if(tour.length){
 let [tx,tz,rot]=tour[0],dx=tx-x,dz=tz-z,l=Math.hypot(dx,dz),ang=l<.07?rot:Math.atan2(-dx,-dz)
 let diff=Math.atan2(Math.sin(ang-yaw),Math.cos(ang-yaw))
 yaw+=Math.sign(diff)*Math.min(Math.abs(diff),dt*3.6);pitch+=(-.12-pitch)*dt*5
 if(l<.07&&Math.abs(diff)<.04)tour.shift()
 else if(l>=.07&&Math.abs(diff)<.35){
 let u=Math.min(l,dt*2.7)/l
 if(clear(x+dx*u,z+dz*u)){x+=dx*u;z+=dz*u}else tour=[]
 }
 }
 yaw-=turn;pitch=Math.min(1.08,Math.max(-1.18,pitch-look))
 let speed=dt*1.8/Math.max(1,Math.hypot(f,s)),a=x+speed*(s*Math.cos(yaw)-f*Math.sin(yaw)),b=z-speed*(f*Math.cos(yaw)+s*Math.sin(yaw))
 if(clear(a,z))x=a;if(clear(x,b))z=b
 cam.position.set(x,1.59,z);cam.rotation.set(pitch,yaw,0,'YXZ');torch.value=light?1:0
 let best=0;focus=null
 for(let p of targets){
 if(!reachable(p))continue
 let dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),dot=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/(d||1)
 let score=dot-.12*d
 if(d<(p.id==='clock'?2.4:2.05)&&dot>.52&&score>best){focus=p;best=score}
 }
 let w=innerWidth,h=innerHeight,scale=Math.min(1,Math.sqrt((low?518400:921600)/(w*h)))
 if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)){r.setSize(w*scale,h*scale,false);cam.aspect=w/h;cam.fov=w/h<1?82:68;cam.updateProjectionMatrix()}
 r.render(scene,cam);info(tour.length?null:focus,x,z,r.info.render)
}
return {pick,frame,spawn,sync,guide,cancel:()=>tour=[]}
}


