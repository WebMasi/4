import './style.css';
import * as THREE from 'three';

const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x080b13,.025);
const camera=new THREE.PerspectiveCamera(37,innerWidth/innerHeight,.1,100);
camera.position.set(0,10,20);
const root=new THREE.Group();scene.add(root);
scene.add(new THREE.AmbientLight(0x91a9d8,1.25));
const key=new THREE.PointLight(0x6d9fff,95,45);key.position.set(-5,8,5);scene.add(key);
const rim=new THREE.PointLight(0x315dba,120,35);rim.position.set(5,3,-8);scene.add(rim);
const rings=[],cards=[],ringSpeeds=[.10,-.085,.075,-.065];
const projectNames=['Aster Studio','Nocturne','Form & Field','Otherworld','Still Life','Monument','New Ritual','Soft Signal','Auré','Common Ground','Northstar','Morrow','Archive 01','Atelier One','Slow Bloom','Parallel','Sunday Objects','Vanta','Blue Hour','Kindred','Field Notes','Offscript','Lumen','Open Form','Afterimage','Cinder','Almost Home','Tender Systems','Studio June','Solace','The New Local','Matter','Quiet Hours','Good Company','Future Folk','A Small World'];
const descriptions=['A digital identity shaped by atmosphere, clarity and a confident sense of restraint.','A considered online experience where typography and motion find their balance.','A flexible visual system made to feel both familiar and entirely new.'];
const palette=[0x395a87,0x4a536d,0x6d7891,0x304a68,0x4b6177,0x4c5267];
const screenGeo=new THREE.PlaneGeometry(1.22,.78);
const frameGeo=new THREE.BoxGeometry(1.28,.84,.055);
for(let r=0;r<4;r++){
 const group=new THREE.Group();root.add(group);rings.push(group);
 const radius=3.05+r*.88,count=9;
 for(let i=0;i<count;i++){
  const idx=r*9+i,angle=i/count*Math.PI*2;
  const holder=new THREE.Group();holder.position.set(Math.cos(angle)*radius, (r-1.5)*.52,Math.sin(angle)*radius);holder.lookAt(0,holder.position.y,0);holder.rotateY(Math.PI);
  const frame=new THREE.Mesh(frameGeo,new THREE.MeshStandardMaterial({color:0x111b2a,metalness:.65,roughness:.32}));
  const mat=new THREE.MeshStandardMaterial({color:palette[idx%palette.length],emissive:palette[idx%palette.length],emissiveIntensity:.12,roughness:.55,metalness:.18});
  const screen=new THREE.Mesh(screenGeo,mat);screen.position.z=.034;
  const art=new THREE.Mesh(new THREE.PlaneGeometry(.56,.37),new THREE.MeshBasicMaterial({color:0xa9c5ee,transparent:true,opacity:.22}));art.position.set(0,0,.04);
  holder.add(frame,screen,art);holder.userData={idx,screen,frame,base:holder.position.clone()};
  group.add(holder);cards.push(holder);
 }
}
const floor=new THREE.Mesh(new THREE.CircleGeometry(10,96),new THREE.MeshBasicMaterial({color:0x101b2c,transparent:true,opacity:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.35;scene.add(floor);
const ripples=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.RingGeometry(2.8+i*.3,2.83+i*.3,100),new THREE.MeshBasicMaterial({color:0x6c9eff,transparent:true,opacity:.18,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=-1.3+i*.002;scene.add(m);ripples.push(m)}
// A minimal procedural designer silhouette; replaceable with a locally stored Mixamo GLB.
const person=new THREE.Group();scene.add(person);
const skin=new THREE.MeshStandardMaterial({color:0x9b887b,roughness:.85}),cloth=new THREE.MeshStandardMaterial({color:0x101722,roughness:.9});
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,5,10),cloth);torso.position.y=-.15;person.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),skin);head.position.y=.78;person.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.35,20,12,0,Math.PI*2,0,Math.PI*.52),new THREE.MeshStandardMaterial({color:0x171719}));hair.position.y=.88;person.add(hair);
for(let s of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.72,4,8),cloth);arm.position.set(s*.58,-.1,0);arm.rotation.z=s*.22;person.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.78,4,8),cloth);leg.position.set(s*.22,-1.05,0);person.add(leg)}
person.scale.setScalar(.9);
const dustGeo=new THREE.BufferGeometry(),dustCount=650,positions=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){positions[i*3]=(Math.random()-.5)*24;positions[i*3+1]=(Math.random()-.5)*12;positions[i*3+2]=(Math.random()-.5)*24}dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x9ab8e8,size:.018,transparent:true,opacity:.48}));scene.add(dust);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let hovered=null,dragRing=null,lastX=0,velocity=0,selected=0,scroll=0;
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);
function setPointer(e){pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1}
canvas.addEventListener('pointermove',e=>{setPointer(e);if(dragRing!==null){const dx=e.clientX-lastX;rings[dragRing].rotation.y+=dx*.008;velocity=dx*.0008;lastX=e.clientX}});
canvas.addEventListener('pointerdown',e=>{setPointer(e);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(cards.map(c=>c.children[1]),false)[0];if(hit){const card=cards.find(c=>c.children[1]===hit.object);dragRing=Math.floor(card.userData.idx/9);lastX=e.clientX;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointerup',()=>{dragRing=null});
canvas.addEventListener('click',e=>{setPointer(e);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(cards.map(c=>c.children[1]),false)[0];if(hit){const c=cards.find(x=>x.children[1]===hit.object);openCase(c.userData.idx)}});
const hoverCard=document.querySelector('#hoverCard');
function openCase(i){selected=(i+36)%36;const v=document.querySelector('#caseView');v.classList.add('open');v.setAttribute('aria-hidden','false');document.querySelector('#caseIndex').textContent=`${String(selected+1).padStart(2,'0')} / 36`;document.querySelector('#caseArtNo').textContent=String(selected+1).padStart(2,'0');const name=projectNames[selected];document.querySelector('#caseTitle').innerHTML=`${name.split(' ').slice(0,-1).join(' ')||name}<br/><em>${name.split(' ').slice(-1)}</em>`;document.querySelector('#caseDesc').textContent=descriptions[selected%3];document.body.style.overflow='hidden'}
function closeCase(){document.querySelector('#caseView').classList.remove('open');document.body.style.overflow=''}
function next(d){openCase(selected+d)}
document.querySelector('.case-close').onclick=closeCase;document.querySelector('#prevCase').onclick=()=>next(-1);document.querySelector('#nextCase').onclick=()=>next(1);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCase();closeGrid()}if(document.querySelector('#caseView').classList.contains('open')){if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}});
function openGrid(){const v=document.querySelector('#gridView');v.classList.add('open');v.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';const grid=document.querySelector('#projectGrid');if(!grid.children.length){projectNames.forEach((name,i)=>{const b=document.createElement('button');b.className='project-tile';b.innerHTML=`<div class="tile-art" style="--glow:#${palette[i%6].toString(16)}"><b>${String(i+1).padStart(2,'0')}</b></div><div class="tile-meta"><span>${name}</span><small>202${2+i%5}</small></div>`;b.onclick=()=>{closeGrid();openCase(i)};grid.append(b)})}}
function closeGrid(){document.querySelector('#gridView').classList.remove('open');document.querySelector('#gridView').setAttribute('aria-hidden','true');if(!document.querySelector('#caseView').classList.contains('open'))document.body.style.overflow=''}
document.querySelector('#allWorks').onclick=openGrid;document.querySelector('.close-grid').onclick=closeGrid;
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();scroll=window.scrollY/(document.querySelector('#stage').offsetHeight-innerHeight||1);const p=THREE.MathUtils.clamp(scroll,0,1);
 camera.position.lerp(new THREE.Vector3(0,10-p*6,20-p*5),.035);camera.lookAt(0,-p*1.3,0);
 root.rotation.y+=.0008;
 rings.forEach((g,i)=>{if(dragRing!==i)g.rotation.y+=ringSpeeds[i]*(hovered&&Math.floor(hovered/9)===i?.08:1)*.006+velocity*.15;});
 velocity*=.96;
 cards.forEach((c,i)=>{const active=hovered===i;const dim=hovered!==null&&!active;const target=active?1.22:1;c.scale.lerp(new THREE.Vector3(target,target,target),.12);c.children[1].material.emissiveIntensity=active?.42:(dim?.015:.12);c.children[0].material.opacity=dim?.28:1;});
 ripples.forEach((r,i)=>{const s=1+((t*.16+i*.24)%1)*1.6;r.scale.setScalar(s);r.material.opacity=.15*(1-((s-1)/1.6))});
 person.position.y=Math.sin(t*1.2)*.025;person.rotation.y=Math.sin(t*.28)*.12;head.rotation.y=Math.sin(t*.42)*.12;dust.rotation.y=t*.008;
 raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(cards.map(c=>c.children[1]),false)[0];hovered=hit?cards.findIndex(c=>c.children[1]===hit.object):-1;if(hovered<0)hovered=null;
 if(hovered!==null){const c=cards[hovered],idx=c.userData.idx;hoverCard.classList.add('visible');hoverCard.style.left=Math.min(innerWidth-220,Math.max(12,event.clientX+18))+'px';hoverCard.style.top=Math.min(innerHeight-90,Math.max(12,event.clientY+18))+'px';hoverCard.querySelector('.hc-number').textContent=`${String(idx+1).padStart(2,'0')} / 36`;hoverCard.querySelector('strong').textContent=projectNames[idx];hoverCard.querySelector('small').textContent='Digital experience — 2026';canvas.style.cursor='pointer'}else{hoverCard.classList.remove('visible');canvas.style.cursor='grab'}
 renderer.render(scene,camera)}
animate();
