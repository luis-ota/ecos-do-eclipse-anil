// World-space additions to the cutaway sets. Keep the aisles clear: the only
// pieces on walkable tiles are flat inlays, petals and other ground cover.
const ink = '#292039', brass = '#e2a55e', ivory = '#ffe4ab';
const sides = [-1, 1];
const quarter = Math.PI / 4;

// Join points in a vertical plane, e.g. tracery, cables and orbital rings.
function stroke(part, color, z, x1, y1, x2, y2, size) {
  const dx = x2-x1, dy = y2-y1;
  part(color,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(dx,dy)+size*.35,size,size,0,0,Math.atan2(dy,dx));
}

function arc(part, color, x, y, z, radius, size, steps, sweep = Math.PI*2) {
  let u = x+radius, v = y;
  for (let i=1;i<=steps;i++) {
    const a = sweep*i/steps, nextX = x+radius*Math.cos(a), nextY = y+radius*Math.sin(a);
    stroke(part,color,z,u,v,nextX,nextY,size);
    u = nextX;
    v = nextY;
  }
}

function park({box,tube,gem,shine,glow,random}, map) {
  // Keep the old oak the only fully amber crown. Cooler understory trees
  // frame it from behind the hedge, with lower branches toward the viewer.
  const trees = [[.2,.3,3],[6.7,.2,3.6],[9.5,.1,2.5],[15,.2,3.4],[19,.4,2.8],[22.6,.1,3.8]];
  for (const x of [-.35,24.35]) {
    trees.push([x,4,3.1],[x,8.6,2.75],[x,13,2.15]);
  }
  for (const [x,z,h] of trees) {
    tube('#573542',x,h*.45,z,.39,h,.4);
    for (const s of sides) {
      box('#79413c',x+s*.36,h*.65,z,.21,1.4,.24,0,0,-s*.61);
    }
    const colors = random()<.34 ? ['#75314a','#ad4050','#e86551','#ffab64']
      : ['#184853','#24655b','#64984d','#b4be5d'];
    for (let i=0;i<12;i++) {
      const a = i*2.4, r = (12-i)*.105;
      gem(colors[Math.floor(i/3)],x+Math.cos(a)*r,h+i*.12-.62,z+Math.sin(a)*r,
        1.66,1.42,1.54,a,.22);
    }
  }

  // Drifts of primroses rather than evenly distributed speckles.
  const colors = ['#ff7884','#ffdb56','#fff3cb','#c19bff'];
  const patches = [[1.9,4.9],[6,2.1],[9.9,4.9],[14,1.8],[15,5.4],[19,4.4],[22,2.4],
    [2.2,9],[3.4,12.9],[6,10.7],[9.9,12.6],[13.8,9],[16.8,11.8],[21.7,9],[21,13]];
  for (const [cx,cz] of patches) {
    const color = colors[Math.floor(random()*colors.length)];
    for (let i=0;i<6;i++) {
      const a = i*2.4, x = cx+Math.cos(a)*i*.19, z = cz+Math.sin(a)*i*.13;
      if (!'G,'.includes(map.grid[Math.floor(z)][Math.floor(x)])) continue;
      gem('#407e50',x,.06,z,.4,.13,.21,a);
      for (let j=0;j<3;j++) {
        gem(j===2 ? ivory : color,x+.105*Math.cos(a+j*2),.13+random()*.065,
          z+.105*Math.sin(a+j*2),.155,.125,.155,a);
      }
      shine('#ffbe45',x,.215,z,.082,.055,.082,a);
    }
  }
  for (let i=0;i<64;i++) {
    const x = i%2 ? 1+random()*22 : 11+random()*2;
    const z = i%2 ? 6+random()*2 : 1+random()*13;
    gem(i%3 ? '#c86a37' : '#ffcb58',x,.018,z,.17,.032,.089,i);
  }
  for (const x of [10.5,13.5]) {
    tube('#563a3b',x,1,.28,.15,2,.15);
    shine(ivory,x,1.76,.28,.36,.53,.36);
    gem('#315055',x,2.1,.28,.74,.31,.74);
    glow(x,1.75,.6,'#ffc46a',1.8);
  }
}

function library({box,tube,gem,shine,glow}, map) {
  const stone = '#47314f', gold = '#f9c87c', glass = '#76e1eb';
  // Raised clerestory behind the existing skyline window and bookcases.
  box(stone,13,3.98,.39,26,1.36,.83);
  for (const y of [3.43,4.66]) box(brass,13,y,.83,26,.1,.24);
  for (const x of [2.8,6.5,9.95,18.5,22.7]) {
    // The bay between the west bookcase and the rose is narrower.
    const r = x===9.95 ? .5 : .77;
    box(ink,x,1.88,1.14,2*r,2.83,.09);
    for (let i=-2;i<=2;i++) {
      const h = 2.57+r-Math.abs(i)*.21;
      shine(i%2 ? '#6565ba' : '#469ebd',x+i*r*.32,.54+h/2,1.205,r*.26,h,.035);
    }
    for (const s of sides) {
      box(stone,x+s*r,1.62,1.21,.2,3.24,.21);
      box(brass,x+s*r,1.62,1.33,.046,3.24,.04);
      stroke(shine,ivory,1.28,x,2.88,x+s*r*.75,2.11,.048);
      stroke(shine,glass,1.28,x,1.23,x+s*r*.75,2.11,.048);
    }
    arc(box,brass,x,3.17,1.21,r,.17,12,Math.PI);
    arc(shine,ivory,x,3.17,1.31,r-.12,.046,12,Math.PI);
    shine(gold,x,3.21,1.32,.29,.29,.06,0,0,quarter);
    glow(x,2.21,1.44,glass,2.65);
  }
  // A brass rose suspended over the city.
  for (const s of sides) {
    box(brass,13+s*2.32,1.93,1.23,.14,2.49,.12);
    box(stone,13+s*1.25,1.93,1.2,.09,2.46,.08);
  }
  arc(box,brass,13,2.94,1.22,2.32,.16,24,Math.PI);
  arc(shine,gold,13,2.36,1.32,.72,.04,20);
  for (let i=0;i<8;i++) {
    const a = i*quarter;
    gem(i%2 ? glass : gold,13+Math.sin(a)*.43,2.36+Math.cos(a)*.43,1.33,.2,.55,.07,0,0,-a);
  }
  shine(ivory,13,2.36,1.36,.23,.23,.06,0,0,quarter);

  for (const e of map.entities) {
    const x = e.x+.5, z = e.y+.5;
    if (e.prop==='shelf') {
      box(stone,x,2.91,z,1.72,.14,.76);
      box(brass,x,3,z,1.78,.05,.81);
      for (const s of sides) {
        gem(brass,x+s*.71,3.14,z,.21,.34,.21);
        box(brass,x+s*.73,1.46,z+.331,.04,2.58,.024);
      }
      box(ink,x,2.92,z+.41,.42,.42,.07,0,0,quarter);
      shine(glass,x,2.92,z+.46,.22,.22,.04,0,0,quarter);
    }
    if (e.prop==='pillar') {
      tube(stone,x,3.18,z,.94,.13,.94);
      tube(brass,x,3.27,z,.77,.06,.77);
      gem('#5a419e',x,3.58,z,.49,.76,.49);
      for (let i=0;i<6;i++) {
        const a = i*Math.PI/3;
        gem(gold,x+.34*Math.cos(a),3.4,z+.34*Math.sin(a),.14,.36,.14);
      }
    }
  }
  // Long gilt aisle borders draw the eye back from the entrance.
  for (const x of [5.5,20.5]) {
    for (const s of sides) {
      box(stone,x+s*.68,.009,8,.14,.016,13);
      box(brass,x+s*.68,.021,8,.04,.012,13);
    }
    for (let z=2.5;z<15;z+=2) {
      box(stone,x,.011,z,.82,.018,.82,quarter);
      box(brass,x,.025,z,.65,.011,.65,quarter);
      box(stone,x,.036,z,.52,.01,.52,quarter);
      box(gold,x,.046,z,.19,.01,.19,quarter);
    }
  }
}

function skyline({box,shine,random}, width) {
  for (let i=0;i<12;i++) {
    const x = (i+.5)*width/12, z = -2.6-random()*2, top = 2+random()*5;
    box(i%2 ? '#262449' : '#423663',x,top-5,z,1.84,10,1.7);
    box('#382954',x,top+.24,z,.95,.48,1);
    box(ink,x,top+.84,z,.06,.85,.06);
    shine('#ff6c81',x,top+1.28,z,.11,.11,.11);
    for (let j=0;j<9;j++) {
      shine(random()<.35 ? '#ffb076' : '#8386cd',x+(j%3-1)*.48,top-.4-Math.floor(j/3)*.6,z+.86,.25,.3,.03);
    }
  }
}

function street(kit) {
  const {box,tube,shine,glow,random} = kit;
  skyline(kit,26);
  const neon = ['#ff7399','#78faff','#ffb657','#ad8aff','#6beec4'];
  // Tile roofs and split shop curtains. Leave the striped awnings open.
  for (const [i,x] of [3,9,15,18,21,24].entries()) {
    const color = neon[i%neon.length];
    box(ink,x,2.69,1.28,2.52,.12,.88,0,.28);
    for (let j=-5;j<=5;j++) {
      tube('#415374',x+j*.23,2.77,1.28,.13,.94,.13,0,Math.PI/2+.28);
      if (j%2) continue;
      box(i%2 ? '#226273' : '#ac3458',x+j*.22,2.21,1.68,.406,.66,.052);
      shine(color,x+j*.22,2.02,1.716,.37,.045,.02);
    }
    box(brass,x,2.56,1.75,2.64,.09,.09);
  }
  // Projecting enamel signs with distinct neon pictograms.
  for (const [i,x] of [1.5,4.45,15.75,19.5,22.5].entries()) {
    const color = neon[i];
    box(ink,x,4.35,1.51,.12,.12,1.12);
    box(ink,x,3.49,2,.85,1.78,.21);
    for (const s of sides) {
      shine(color,x+s*.37,3.49,2.12,.038,1.62,.03);
      shine(color,x,3.49+s*.8,2.12,.77,.038,.03);
      shine(ivory,x,3.49+s*.52,2.13,.34,.05,.03);
    }
    if (i%2) arc(shine,color,x,3.49,2.13,.24,.063,10);
    else shine(color,x,3.49,2.13,.36,.36,.04,0,0,quarter);
    shine(brass,x,2.49,2,.08,.24,.08);
    glow(x,3.47,2.21,color,2.1);
  }
  // Scalloped strings of paper lanterns along the two pavement edges.
  for (const x of [.25,25.75]) {
    for (const z of [1.5,7.5,13.5]) box(ink,x,1.54,z,.12,3.08,.12);
    for (let i=0;i<12;i++) {
      const z = 1.5+i, y = 3-.6*Math.sin(i*Math.PI/6)**2;
      const next = 3-.6*Math.sin((i+1)*Math.PI/6)**2;
      box(ink,x,(y+next)/2,z+.5,.045,.045,Math.hypot(1,y-next),0,Math.atan(y-next));
      shine(i%3 ? '#ff674e' : ivory,x,y-.31,z,.34,.48,.34,quarter);
      for (const s of sides) tube(ink,x,y-.31+s*.25,z,.31,.07,.31);
      tube(brass,x,y-.69,z,.05,.21,.05);
    }
  }
  for (let i=0;i<74;i++) {
    box(neon[i%5],1+random()*23,.014,i%2 ? 9.2+random()*3 : 2+random()*2,.14,.018,.064,i);
  }
}

function tower(kit) {
  const {box,tube,shine,glow,random} = kit;
  skyline(kit,24);
  const steel = '#44536b', rust = '#be603c';
  // An unfinished steel bay, with the last span still open to the sky.
  for (let x=4;x<=24;x+=4) {
    box(steel,x-.35,2,.22,.29,4,.31);
    for (const y of [.6,2.1,3.65]) {
      box(rust,x-.35,y,.22,.43,.15,.44);
      if (x>4) box(steel,x-2.35,y,.22,4,.18,.21);
    }
    if (x>4) {
      for (const s of sides) stroke(box,steel,.19+s*.09,x-4.35,2.1+s*1.48,x-.35,2.1-s*1.48,.11);
    }
    shine('#ff6454',x-.35,4.1,.22,.19,.23,.19);
  }
  for (const x of [.5,23.5]) {
    for (const y of [.57,.85]) box(rust,x,y,7.5,.065,.065,13);
    for (const z of [3,11]) {
      box(steel,x,1.19,z,.12,2.38,.12);
      box(ink,x,2.38,z,.84,.56,.38,0,-.32);
      shine('#ffda88',x,2.32,z+.2,.71,.4,.04,0,-.32);
      glow(x,2.26,z+.32,'#ffab54',2.8);
    }
  }
  // Bundled conduits on the front parapet.
  for (const x of [7.5,16.5]) {
    for (let i=0;i<5;i++) {
      const y = i<3 ? .42 : .66, z = 14.18+(i<3 ? i : i-2.5)*.29;
      tube(steel,x,y,z,.27,3.54,.27,0,0,Math.PI/2);
    }
    for (const s of sides) box(brass,x+s*1.12,.57,14.47,.12,.5,.83);
  }
  // Fractures spreading from the scaffold footings.
  for (const [x,z] of [[6.5,5.5],[17.5,5.5],[19.5,13.5],[4.5,13.5]]) {
    for (let j=0;j<3;j++) {
      let u=x, v=z;
      for (let i=0;i<6;i++) {
        const a = j*.9+.5+random()-.5, dx = Math.cos(a)*.46, dz = Math.sin(a)*.46*(z>10 ? -1 : 1);
        box('#493c52',u+dx/2,.011,v+dz/2,.5,.014,.064-i*.009,Math.atan2(-dz,dx));
        u+=dx;
        v+=dz;
      }
    }
  }
}

function voidSet({box,tube,gem,shine,glow,random}, map) {
  const violet = '#ba90ff', ice = '#88eeff';
  // An astrolabe in fragments, leaving the eclipse in the sky unobstructed.
  for (const s of sides) {
    const x = 10+s*5.32;
    box('#392d64',x,1.67,.02,.62,3.34,.6);
    for (const y of [.45,2.83,3.18]) box(brass,x,y,.02,.82,.09,.76);
    shine(ice,x,1.68,.34,.055,2.07,.045);
    gem('#946cf4',x,3.8,.02,.67,1.22,.67);
    glow(x,3.8,.31,violet,2.55);
    for (let i=0;i<9;i++) {
      const a = i*.14;
      box(i%3 ? '#62519a' : brass,10+s*5.32*Math.cos(a),3.35+5.32*Math.sin(a),.02,
        .44,.67,.49,0,0,s*a);
    }
  }
  for (const e of map.entities) {
    if (e.prop!=='pillar') continue;
    const x = e.x+.5, z = e.y+.5;
    tube('#473374',x,3.17,z,.89,.11,.89);
    arc(shine,violet,x,3.74,z,.44,.042,16);
    shine(ivory,x,3.74,z,.25,.25,.25,quarter,0,quarter);
    glow(x,3.74,z+.16,violet,1.83);
  }
  // Loose folios rise from the torn edges of the room.
  for (const s of sides) {
    for (let i=0;i<17;i++) {
      const z = .7+i*.61, x = 10+s*(9.68+random()*.87);
      const y = .52+random()*2.5, a = random()*1.4-.7;
      box(i%3 ? '#c6b6ed' : '#ffe5b2',x,y,z,.47,.032,.62,a,.4);
      shine(i%2 ? ice : violet,x,y-.29,z,.061,.061,.061,0,0,quarter);
      gem('#62499f',x,.14,z,.43,.55+random(),.43,a);
    }
    for (let i=0;i<22;i++) {
      const x = 10+s*(5.2+random()*3.5), z = 1+random()*10;
      shine(i%3 ? violet : ivory,x,.011,z,.12,.012,.12,quarter);
      if (i%4===0) shine(ice,x,.018,z,.04,.012,.46);
    }
  }
}

function planter({tube,gem}, x, y, z, flowers) {
  tube('#39536a',x,y+.22,z,.53,.44,.53);
  tube(brass,x,y+.43,z,.58,.065,.58);
  for (let i=0;i<8;i++) {
    const a = i*2.4;
    gem(i%2 ? '#378279' : '#78a95c',x+.19*Math.cos(a),y+.73,z+.19*Math.sin(a),
      .21,.83,.18,-a,0,-.54);
    if (flowers && i%2) gem('#ff947d',x+.27*Math.cos(a),y+1,z+.27*Math.sin(a),.18,.21,.18);
  }
}

function office(kit) {
  const {box,shine,glow} = kit;
  for (const x of [4,16]) {
    for (let i=-2;i<=2;i++) box(ink,x+i,1.99,1.17,.076,2.03,.075);
    for (const y of [1,2.97]) box('#7995af',x,y,1.21,4.21,.08,.16);
    for (let i=0;i<4;i++) box('#58758b',x,2.87-i*.12,1.25,4,.035,.13,0,.43);
    glow(x,1.85,1.31,'#55bfff',3.16);
    // Reflected bands of light across the polished tiles.
    for (let i=0;i<4;i++) {
      for (const z of [2.5,4.5]) box('#849bb7',x+i-1.49,.008,z,.19,.012,1.85);
    }
  }
  for (const x of [.48,19.52]) {
    for (const z of [4.5,10.5]) planter(kit,x,.53,z,false);
    for (let z=5.5;z<10;z++) shine('#76c8dc',x,.54,z,.12,.025,.76);
  }
  // A scale model of the stepped tower, opposite the financial chart.
  for (let i=0;i<5;i++) {
    box('#324665',12.65,.66+i*.36,1.18,1.24-i*.2,.36,.15);
    shine('#82e5fb',12.65,.81+i*.36,1.27,1.2-i*.2,.038,.032);
  }
  shine('#ff8178',12.65,2.49,1.17,.06,.4,.06);
}

function residence(kit) {
  const {box,shine,glow,key,random} = kit;
  const past = key==='home';
  // Flowering pots and festoon bulbs give way to a cold empty sill and
  // a trail of discarded reports.
  if (past) {
    for (let i=0;i<12;i++) {
      const x = 6.3+i*.4, y = 3.15-.35*Math.sin(i*Math.PI/11);
      const next = 3.15-.35*Math.sin((i+1)*Math.PI/11);
      if (i<11) stroke(box,ink,1.59,x,y,x+.4,next,.022);
      shine(ivory,x,y-.065,1.59,.09,.14,.09);
      if (i%4===1) glow(x,y,1.64,'#ffac56',.83);
    }
  } else {
    for (let i=0;i<9;i++) {
      const x = 13+random()*2, z = 3.2+random()*1.2, a = random()-.5;
      box(i%2 ? '#cab3ba' : '#d6c7b8',x,.009+i*.005,z,.39,.008,.51,a);
      box('#785b74',x,.014+i*.005,z,.29,.004,.066,a);
    }
  }
  for (const x of [.5,17.5]) {
    for (const z of [4.5,9.5]) planter(kit,x,.53,z,past);
    // Narrow book storage built into the low cutaway returns.
    box(ink,x,.58,7,.78,.1,3.4);
    for (let i=0;i<15;i++) {
      const z = 5.52+i*.21, h = .27+random()*.19;
      box(['#ad5261','#437581','#956345','#524676'][i%4],x,.63+h/2,z,.52,h,.18);
      box(brass,x+.13,.635+h,z,.046,.014,.17);
    }
  }
  // Woven bedside runner, worn and muted in the present.
  box(ink,3,.009,3.82,3.1,.014,.86);
  box(past ? '#b74752' : '#505173',3,.02,3.82,2.98,.01,.74);
  for (let i=0;i<7;i++) {
    box(brass,1.8+i*.4,.03,3.82,.25,.009,.25,quarter);
    box(ink,1.8+i*.4,.04,3.82,.16,.009,.16,quarter);
  }
}

const sets = {park,library,street,tower,void:voidSet,office,home:residence,apartment:residence};

export function dressSet(kit, map) {
  sets[kit.key]?.(kit,map);
}
