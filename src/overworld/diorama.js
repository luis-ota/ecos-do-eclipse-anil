import * as THREE from '../vendor/three.module.min.js';
import { floorArt, halo, paint, skyline } from './surfaces.js';
import { furnish } from './scenery.js';
import { dressSet } from './set-dressing.js';
import { drawSprite, spriteScale } from './sprites.js';
import { makeHitMap, drawTarget } from './picking.js';

function randomStream(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function texture(canvas) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Build once per location. Every static piece shares one of four instance buffers.
function build(map, key) {
  const scene = new THREE.Scene();
  const w = Math.max(...map.grid.map(row => row.length)), h = map.grid.length;
  const random = randomStream(392 + w * h);
  const park = key === 'park', abyss = key === 'void', street = key === 'street';
  const outdoor = street || park || key === 'tower';
  const indoor = !outdoor && !abyss;
  const warm = park || key === 'home' || key === 'library';
  const wall = {apartment:'#494068',home:'#714055',library:'#603447',office:'#425876',street:'#524267'}[key];
  const trim = '#302438', gold = '#d19a60';
  const groups = { box:[], tube:[], gem:[], shine:[] };
  const transform = new THREE.Object3D();
  let ox=0, oz=0;
  const part = kind => (color,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0) => {
    transform.position.set(x+ox,y,z+oz);
    transform.scale.set(sx,sy,sz);
    transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();
    groups[kind].push([transform.matrix.clone(),new THREE.Color(color)]);
  };
  const box=part('box'), tube=part('tube'), gem=part('gem'), shine=part('shine');
  const sky = texture(skyline(random,abyss));
  const bloom = texture(paint(128,128,c => halo(c,64,64,64,'#ffffff')));
  function glow(x,y,z,color,size) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:bloom,color,opacity:.43,blending:THREE.AdditiveBlending,depthWrite:false}));
    sprite.position.set(ox+x,y,oz+z);
    sprite.scale.set(size,size,1);
    scene.add(sprite);
  }
  function view(x,y,z,width,height) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:sky}));
    pane.position.set(x+ox,y,z+oz);
    scene.add(pane);
  }
  function light(x,y,z,color,power,range) {
    const lamp = new THREE.PointLight(color,power,range,1.5);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  scene.background = texture(paint(960,600,c => {
    c.fillStyle=park?'#172e3c':'#0c0921'; c.fillRect(0,0,960,600);
    halo(c,490,80,570,park?'#b09c68':'#553f8a');
    halo(c,180,350,380,'#3e427768');
    for (let i=0;i<650;i++) { c.fillStyle=i%3?'#fff0cb55':'#ad9ff397'; c.fillRect(random()*960,random()*600,1.3,1.3); }
  }));
  scene.fog = new THREE.Fog(park?'#ffdb9c':'#7060ac',22,39);
  scene.add(new THREE.HemisphereLight(park?'#ffecc5':'#e1dcff','#b678a1',1.49));
  const sun = new THREE.DirectionalLight(abyss?'#9985ff':warm?'#ffd195':'#ffe4ca',2.12);
  sun.position.set(w/2-7,12,h/2-6);
  sun.target.position.set(w/2,0,h/2);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:40});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.024;
  sun.shadow.bias=-.00025;
  scene.add(sun,sun.target);
  const art = texture(floorArt(map,key,w,h,random));
  art.anisotropy=4;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:art}));
  plane.rotation.x=-Math.PI/2;
  plane.position.set(w/2,0,h/2);
  plane.receiveShadow=true;
  scene.add(plane);
  box('#1e162f',w/2,-.59,h/2,w,1.16,h);
  box('#855375',w/2,-.33,h/2,w+.08,.07,h+.08);
  box('#352447',w/2,-.94,h/2,w+.16,.15,h+.16);

  // Cutaway architecture: fully dressed rear elevation, descending returns and a low sill.
  for (let z=0;z<h;z++) for (let x=0;x<w;x++) {
    const ch=map.grid[z][x];
    ox=x+.5; oz=z+.5;
    if (ch==='G') {
      for (let i=0;i<5;i++) {
        const u=random()-.5, v=random()-.5;
        gem(i%2?'#8daa52':'#41764b',u,.065,v,.072,.21,.065,i,0,random()-.5);
        if (random()<.095) gem(i%2?'#ffcf72':'#ffe8bb',u,.17,v,.13,.095,.13);
      }
    }
    if (ch!=='#') continue;
    if (park) {
      for (let i=0;i<3;i++) gem(['#285958','#3b7557','#71984d'][i],random()-.5,.22,random()-.5,1.37,z===h-1 ? .54 : 1+random(),1.16,i);
    } else if (abyss) {
      gem('#493974',0,-.31,0,1.42,1.07,1.27,x);
      if (x%4===0 && !z) gem('#8965c1',0,.5,0,.55,1.74,.65,x);
    } else if (!z && wall) {
      const height = street ? 4.4 : 3.22;
      box(wall,0,height/2,0,1,height,1);
      box(trim,0,.48,.52,1,.96,.08);
      for (const level of [.1,1, height-.16]) box(gold,0,level,.58,1,.068,.11);
      box(trim,0,height,0,1,.16,1.17);
      if (x%3===1) {
        box(trim,0,height/2,.57,.15,height,.18);
        if (street || x===1 || x===w-2) {
          shine('#ffcf7f',0,1.92,.76,.24,.59,.24);
          for (const level of [1.59,2.25]) box(trim,0,level,.76,.37,.11,.36);
          glow(0,1.95,.95,'#ffa359',2);
        }
      }
      if (street && x%3!==1) {
        for (const v of [1.4,3.6]) {
          box(trim,0,v,.52,.85,1.13,.11);
          shine(random()<.48?'#fdaf7a':'#727bb4',0,v,.59,.7,.94,.07);
          box(trim,0,v,.66,.06,.99,.06);
        }
      }
    } else {
      const height = indoor && z!==h-1 ? Math.max(.48,3.18-z*.69) : .23;
      box(trim,0,height/2,0,1,height,1);
      box(indoor?'#84536a':'#79657b',0,height,0,1,.083,1);
      box(gold,0,height+.05,0,z===h-1?1:.038,.025,z===h-1 ? .038 : 1);
      if (!indoor && z!==h-1) box('#302642',0,.42,0,.12,.86,.12);
    }
  }
  ox=oz=0;
  if (abyss) {
    view(w/2,1.67,-.46,10,5);
    glow(w/2,2,.1,'#af7cff',6);
    light(w/2,2.5,2,'#a478ff',28,9);
  }
  if (indoor) {
    for (const x of [1.75,w-1.75]) light(x,1.95,2,'#ffa555',8,5.4);
    if (key==='library') {
      view(w/2,1.89,1.13,4.7,2.42);
      light(w/2,2.22,4,'#ffae5e',19,7);
    } else if (key==='office') {
      for (const x of [4,w-4]) view(x,1.99,1.12,4.1,1.98);
    } else {
      // A brass orrery above the writing desk and a paired set of mountain prints.
      for (let i=0;i<24;i++) {
        const a=i*Math.PI/12;
        box(gold,13.45+Math.sin(a)*.75,1.98+Math.cos(a)*.75,1.22,.21,.046,.055,0,0,-a);
        if (i%3===0) gem('#ffe09a',13.45+Math.sin(a)*.61,1.98+Math.cos(a)*.61,1.23,.08,.08,.08);
      }
      gem(gold,13.45,1.98,1.24,.19,.19,.09);
      for (const a of [.71,-1.25]) box(gold,13.45-Math.sin(a)*.26,1.98+Math.cos(a)*.26,1.24,.044,.53,.04,0,0,a);
      for (const x of key==='home' ? [2.4] : [3.35,4.46]) {
        box(gold,x,1.93,1.17,.93,1.36,.08);
        box('#293158',x,1.93,1.23,.8,1.22,.06);
        gem('#ffb674',x-.11,2.16,1.29,.34,.34,.04);
        for (const side of [-1,1]) gem(side<0?'#596792':'#63416a',x+.18*side,1.61,1.31,.5,.57,.06,0,0,.14);
      }
      light(8.5,2.1,2.4,'#9798ff',21,8);
      // Window light broken by mullions, painted on the floor in perspective.
      const spill = texture(paint(512,512,c => {
        const fade=c.createLinearGradient(0,0,0,512);
        fade.addColorStop(0,'#a4bcff98'); fade.addColorStop(1,'#867dff00');
        c.fillStyle=fade; c.transform(1,0,.31,1,0,0);
        for (let i=0;i<4;i++) { c.fillRect(i*89,0,81,137); c.fillRect(i*89,149,81,362); }
      }));
      const rays = new THREE.Mesh(new THREE.PlaneGeometry(6.72,6.3),new THREE.MeshBasicMaterial({map:spill,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
      rays.rotation.x=-Math.PI/2; rays.position.set(9.54,.012,4.2); scene.add(rays);
    }
  }
  // Beyond the playable footprint: receding buildings, treetops or drifting fragments.
  for (let i=0;i<90;i++) {
    const x=random()*(w+24)-12, z=random()*(h+19)-12;
    if (x>-1.2 && z>-1.2 && x<w+1.2 && z<h+1.2) continue;
    const top = (z<0 && outdoor?3:-1.8)-random()*5;
    if (park) gem(i%2?'#2f6560':'#cd6548',x,top,z,3.4,3.9,3.6,i);
    else if (abyss) gem('#55467a',x,top,z,1,2,1,i,i);
    else {
      box(i%2?'#292144':'#211d40',x,top-3,z,1.84,6,1.55);
      for (let j=0;j<8;j++) shine(j%3?'#675998':'#e79a78',x+random()*1.45-.72,top-.25-random()*4,z+.78,.13,.23,.025);
    }
  }
  const kit={box,tube,gem,shine,glow,view,key,random};
  dressSet(kit,map);
  for (const e of map.entities ?? []) {
    if (!e.prop && e.kind!=='object') continue;
    ox=e.x+.5; oz=e.y+.5;
    furnish(kit,e);
    if (e.prop==='lamp') light(ox,1.65,oz+.31,'#ffac50',9,5);
    if (e.prop==='desk' && key==='apartment') light(ox,1.62,oz+.29,'#6dcfff',3,3);
    if (e.prop==='tv') light(ox,1.43,oz+.38,'#789bff',5,4);
  }
  for (const [kind,items] of Object.entries(groups)) {
    if (!items.length) continue;
    const shape = kind==='tube'?new THREE.CylinderGeometry(.5,.5,1,10):kind==='gem'?new THREE.DodecahedronGeometry(.57):new THREE.BoxGeometry();
    const material=kind==='shine'?new THREE.MeshBasicMaterial():new THREE.MeshLambertMaterial({flatShading:true});
    const mesh=new THREE.InstancedMesh(shape,material,items.length);
    items.forEach(([matrix,color],i) => { mesh.setMatrixAt(i,matrix); mesh.setColorAt(i,color); });
    mesh.receiveShadow=mesh.castShadow=kind!=='shine';
    scene.add(mesh);
  }
  return {scene,w,h,sky,bloom};
}

function release(world) {
  if (!world) return;
  const textures = new Set([world.sky,world.bloom,world.scene.background]);
  world.scene.traverse(object => {
    if (object.isInstancedMesh || object.isLight) object.dispose?.();
    if (!object.isSprite) object.geometry?.dispose();
    if (object.material?.map) textures.add(object.material.map);
    object.material?.dispose();
  });
  for (const map of textures) map.dispose();
}

export function createDiorama(normDir) {
  if (typeof document==='undefined' || typeof WebGL2RenderingContext==='undefined') return null;
  // Present the cached world directly behind the transparent sprite layer.
  // This avoids a WebGL-to-2D framebuffer readback on every animation frame.
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true});
  if (!context) return null;
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:false,antialias:true});
  canvas.style.cssText='position:fixed;left:0;top:0;pointer-events:none;will-change:transform';
  canvas.setAttribute('aria-hidden','true');
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const camera=new THREE.PerspectiveCamera(32,1,.1,70);
  const point=new THREE.Vector3();
  const random=randomStream(401);
  const motes=Array.from({length:88},()=>({u:random(),v:random(),speed:random()*.039+.008,phase:random()*6.28}));
  const dust=paint(32,32,c=>halo(c,16,16,16,'#ffd995'));
  const shade=paint(128,128,c=>halo(c,64,64,64,'#09051ef2'));
  const frames=new Map();
  // Sprite sheets have a fixed 14 × 18 contract. Avoid reading pixels back
  // from the renderer to establish the size of each pose.
  function frame(name,dir,index) {
    const id=name+dir+index;
    if (frames.has(id)) return frames.get(id);
    const sheet=paint(14,18,c=>drawSprite(c,name,dir,index,7,18,1));
    const image={sheet,scale:1.48*spriteScale(name)/2};
    frames.set(id,image);
    return image;
  }
  let world, location, width=0, height=0, focusX=0, focusZ=0, lastTime=0;
  let fullW, fullH, hitMap, left=0, top=0;
  // A run returns to the library six times, so the last three sets stay warm.
  // Cache is insertion-ordered: re-adding a hit moves it to the newest slot.
  const cache=new Map();
  const CACHE_LIMIT=3;
  function project(x, height, z) {
    point.set(x, height, z).project(camera);
    return { x:(1+point.x)*fullW*.5, y:(1-point.y)*fullH*.5 };
  }
  function pick(x, y) {
    for (const marker of markers) {
      if (Math.hypot(x-left-marker.sx, y-top-marker.sy) < 17) return marker.entity;
    }
    return hitMap?.(x-left, y-top);
  }
  let actors=[], markers=[];
  const hero={name:'malady',hero:true};
  const sortDepth=(a,b)=>a.z-b.z;
  const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
  function draw(ctx,map,key,player,tile,time,vw,vh,dpr,destination,examined) {
    if (context.isContextLost()) return false;
    const changed=map!==location;
    if (changed) {
      const id=map.id;
      let entry=cache.get(id);
      if (entry) cache.delete(id);
      else {
        entry={world:build(map,key),markers:[]};
        for (const e of map.entities ?? []) {
          if (e.action || e.obsId) entry.markers.push({entity:e,x:e.x+.5,z:e.y+.5,y:e.kind==='npc'?1.97:!e.y?3.03:e.prop==='door'?2.9:e.prop==='tree'?4.8:e.prop==='chair'?1.45:1.94});
        }
        if (cache.size>=CACHE_LIMIT) {
          const [oldest,evicted]=cache.entries().next().value;
          cache.delete(oldest);
          release(evicted.world);
        }
      }
      cache.set(id,entry);
      world=entry.world;
      markers=entry.markers;
      location=map;
      renderer.shadowMap.needsUpdate=true;
      actors=[hero];
      for (const e of map.entities ?? []) {
        if (e.kind==='npc') actors.push({name:e.sprite || 'malady',dir:normDir(e.dir),x:e.x+.5,z:e.y+.5});
      }
    }
    const {w,h,scene}=world;
    const previousZ=hero.z;
    hero.x=player.px/tile; hero.z=player.py/tile; hero.dir=player.dir;
    const aspect=vw/vh;
    const span=clamp((w+1)/aspect,10.35,13.1);
    const resized=width!==vw || height!==vh;
    const minimal=document.body.classList.contains('reduced');
    if (changed || resized) {
      width=vw; height=vh;
      const distance=span/(2*Math.tan(Math.PI*16/180));
      // Overscan the entire walkable floor, then pan the compositor layer.
      // Camera, lighting, geometry and shadows need only one pass per viewport.
      const nearScale=vh/span*distance/(distance-(h/2-1)*.71);
      fullW=Math.ceil(Math.max(vw,(w+1)*nearScale));
      fullH=Math.ceil(Math.max(vh,(h*.76+2)*nearScale));
      const scale=Math.min(dpr,3072/fullW,2048/fullH,Math.sqrt(2900000/(fullW*fullH)));
      const pw=Math.max(1,Math.round(fullW*scale)), ph=Math.max(1,Math.round(fullH*scale));
      renderer.setSize(pw,ph,false);
      canvas.style.width=fullW+'px';
      canvas.style.height=fullH+'px';
      if (!canvas.isConnected) ctx.canvas.before(canvas);
      camera.setViewOffset(vw,vh,(vw-fullW)/2,(vh-fullH)/2,fullW,fullH);
      const yaw=.074;
      const elevation=.78;
      camera.position.set(w/2+Math.sin(yaw)*distance*Math.cos(elevation),.63+distance*Math.sin(elevation),h/2+Math.cos(yaw)*distance*Math.cos(elevation));
      camera.lookAt(w/2,.63,h/2);
      renderer.render(scene,camera);
      hitMap=makeHitMap(map, project);
      for (const marker of markers) {
        point.set(marker.x,marker.y,marker.z).project(camera);
        marker.sx=(1+point.x)*fullW*.5; marker.sy=(1-point.y)*fullH*.5;
      }
    }
    point.set(hero.x,.6,hero.z).project(camera);
    const horizontal = point.x*fullW*.5;
    const vertical = -point.y*fullH*.5;
    const dx=clamp(horizontal-clamp(horizontal,-vw*.28,vw*.28),-(fullW-vw)/2,(fullW-vw)/2);
    const dy=clamp(vertical-clamp(vertical,-vh*.20,vh*.13),-(fullH-vh)/2,(fullH-vh)/2);
    const follow=changed || resized || minimal ? 1 : 1-Math.exp(-Math.max(0,time-lastTime)*12);
    lastTime=time;
    focusX+=(dx-focusX)*follow;
    focusZ+=(dy-focusZ)*follow;
    left=Math.round((vw-fullW)/2-focusX);
    top=Math.round((vh-fullH)/2-focusZ);
    const transform=`translate3d(${left}px,${top}px,0)`;
    if (transform!==canvas.style.transform) canvas.style.transform=transform;
    ctx.clearRect(0,0,vw,vh);
    const t=minimal?0:time;
    if (destination) {
      const ground=project(destination.x+.5,.02,destination.y+.5);
      drawTarget(ctx,ground.x+left,ground.y+top,vh/span,t);
    }
    // Project feet and a world-space unit onto the image plane. Drawing these
    // cutouts last keeps the player readable behind canopies and tall shelving.
    if (changed || previousZ!==hero.z) actors.sort(sortDepth);
    ctx.imageSmoothingEnabled=false;
    for (const actor of actors) {
      point.set(actor.x,.025,actor.z).project(camera);
      const x=(1+point.x)*fullW*.5+left, y=(1-point.y)*fullH*.5+top;
      const unit=vh/(2*Math.tan(Math.PI*16/180)*-point.set(actor.x,0,actor.z).applyMatrix4(camera.matrixWorldInverse).z);
      const index=actor.hero?player.frame:0;
      if (actor.index!==index || actor.facing!==actor.dir) {
        actor.image=frame(actor.name,actor.dir,index);
        actor.index=index;
        actor.facing=actor.dir;
      }
      const image=actor.image;
      const size=unit*image.scale;
      const bob=actor.hero?0:Math.sin(2*t+actor.x)*unit*.022;
      ctx.drawImage(shade,x-unit*.57,y-unit*.24,unit*1.14,unit*.48);
      ctx.drawImage(image.sheet,Math.round(x-size*7/18),Math.round(y-size+bob),size*14/18,size);
    }
    ctx.imageSmoothingEnabled=true;
    for (const marker of markers) {
      const x=marker.sx+left, y=marker.sy+top+Math.sin(t*2.3+marker.x)*3;
      const s=clamp(vh*.008,3.6,7);
      const complete=examined?.has(marker.entity);
      if (!complete) ctx.drawImage(dust,x-s*3,y-s*3,s*6,s*6);
      ctx.fillStyle='#fff3bb'; ctx.strokeStyle='#512b48'; ctx.lineWidth=1.3;
      ctx.beginPath(); ctx.moveTo(x,y-s*1.26); ctx.lineTo(x+s*.74,y); ctx.lineTo(x,y+s*1.26); ctx.lineTo(x-s*.74,y); ctx.closePath();
      if (complete) {
        ctx.strokeStyle='#9ee4da';
        ctx.lineWidth=2;
      } else ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle=key==='void'?'#e7cfff':'#ffeab5';
    for (const mote of motes) {
      const x=vw*((mote.u+2-focusX/vw*.12+mote.speed*Math.sin(t*.56+mote.phase))%1);
      const y=vh*((mote.v+2-focusZ/vh*.12+t*mote.speed)%1);
      ctx.globalAlpha=.36+.31*Math.sin(t*1.42+mote.phase);
      if (mote.speed>.039) ctx.drawImage(dust,x-5,y-5,12,12);
      ctx.fillRect(x,y,key==='park'?5:1.7,1.8);
    }
    ctx.globalAlpha=1;
    return true;
  }
  canvas.addEventListener('webglcontextrestored',()=>{width=0; renderer.shadowMap.needsUpdate=true;});
  return {draw,pick,dispose(){canvas.remove();for(const entry of cache.values()) release(entry.world); cache.clear(); renderer.dispose();}};
}
