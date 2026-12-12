// Painted surfaces use tile coordinates, with north at the top of the canvas.
export function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  return canvas;
}

export function halo(c, x, y, radius, color) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function ring(c, x, y, r, color, width = 0.025) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function seal(c, x, y, r, ink) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (const radius of [.38, .45, .85, .92]) ring(c, 0, 0, radius, ink, .015);
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    c.beginPath();
    c.moveTo(0, -.28);
    c.lineTo(.094, -.49);
    c.lineTo(0, i % 2 ? -.73 : -.99);
    c.lineTo(-.094, -.49);
    c.closePath();
    c.stroke();
    c.fillStyle = ink;
    c.fillRect(-.022, -.25, .044, .044);
  }
  c.restore();
}

export function floorArt(map, key, w, h, random) {
  return paint(w * 72, h * 72, c => {
    c.scale(72, 72);
    const rect = (color, ...args) => { c.fillStyle = color; c.fillRect(...args); };
    const wood = ['library', 'home', 'apartment'].includes(key);
    const park = key === 'park';
    const rugs = [];
    rect('#271e36', 0, 0, w, h);
    if (wood) {
      const tones = key === 'home' ? ['#ac6a54','#bc7d64','#b5725a'] : key === 'library' ? ['#88524a','#985e48','#a56750'] : ['#835461','#905e68','#805361','#99656b'];
      for (let y = 0; y < h; y += .4) {
        for (let x = -random() * 3; x < w; x += 3) {
          rect(tones[Math.floor(random() * tones.length)], x, y, 2.99, .386);
          rect('#ffd8a343', x, y, 2.98, .023);
          for (let i = 0; i < 16; i++) rect(i % 2 ? '#ffdaab18' : '#31173727', x + random()*2, y + random()*.37, random(), .013);
          for (const dy of [.08,.3]) rect('#432b42', x+.065, y+dy, .033, .033);
        }
      }
    }
    map.grid.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === ',' && !park) rugs.push([x, y]);
      if (ch === 'G' || park && ch === ',') {
        rect(ch === ',' ? '#769b54' : '#629767', x, y, 1, 1);
        for (let i = 0; i < 32; i++) rect(i%2 ? '#163e433b' : '#f3ef8e45', x+random(), y+random(), random()*.15, .043);
      } else if (!wood) {
        const base = { street:'#79718a', tower:'#94888c', park:'#dbab74', office:'#788ca0', void:'#2c2559' }[key];
        rect(ch === '~' ? '#161137' : base, x+.008, y+.008, .984, .984);
        rect(`rgba(25,12,51,${random()*.16})`, x, y, 1, 1);
        rect('#fff6e33d', x, y, 1, .027);
        for (let i = 0; i < 12; i++) rect('#16133329', x+random(), y+random(), random()*.09, .02);
        if (key === 'street' && [5,8].includes(y)) rect('#ffcf8a99', x, y+.47, .8, .06);
        if (key === 'tower' && (x === 1 || x === w-2 || y === 1 || y === h-2)) {
          c.save(); c.translate(x+.5,y+.5); c.rotate(y===1 || y===h-2 ? 0 : Math.PI/2);
          rect('#42374b', -.5, -.15, 1, .3);
          c.transform(1,0,.65,1,0,0);
          for (const u of [-.4,.1]) rect('#f3ad50', u,-.15,.22,.3);
          c.restore();
        }
      }
      if (ch === 'D') {
        rect('#422745', x,y,1,1);
        rect('#eab565', x+.05,y+.05,.9,.9);
        rect('#692f50', x+.09,y+.09,.82,.82);
        seal(c, x+.5, y+.5, .38, '#ffdca0');
      }
    }));
    if (park) {
      // Break up the path edges and paint pools of filtered canopy light.
      for (let i=0;i<440;i++) {
        const x=random()*w, y=random()*h;
        const horizontal=i%2;
        const edge=6+(random()>.5?0:2)+(random()-.5)*.54;
        rect(i%3?'#54773c94':'#deae65ad', horizontal?x:edge+5, horizontal?edge:y, .13,.096);
        if (i%4===0) halo(c,x,y,.15+random()*.72,'#fff69e66');
        if (i%5===0) rect('#ffcd59',x,y,.12,.064);
      }
      for (let i=0;i<140;i++) {
        const a=random()*Math.PI*2, r=random()*3.3;
        rect(i%2?'#df7338':'#ffc465',3.5+Math.cos(a)*r,2.5+Math.sin(a)*r,.12,.07);
      }
    }
    if (key==='street') {
      for (const x of [1,14,22]) for (let y=5.7;y<8.5;y+=.42) {
        rect('#e4d5b699',x,y,1.7,.22);
      }
      for (const lamp of map.entities.filter(e=>e.prop==='lamp')) {
        halo(c,lamp.x+.5,lamp.y+.5,2.6,'#ffb36463');
        for(let i=0;i<36;i++) {
          const y=random()*3;
          rect('#ffcc8c48',lamp.x+.3+(random()-.5)*y*.37,lamp.y+.6+y,.1+random()*.4,.024);
        }
      }
    }
    if (rugs.length) {
      const x = rugs[0][0], y = rugs[0][1];
      const [endX,endY] = rugs.at(-1);
      const width = endX-x+1, height = endY-y+1;
      const cloth = key === 'office' ? '#244961' : '#822f52';
      const gold = '#f0b677';
      for (let i=0;i<width;i+=.07) rect('#d5a170',x+i,y-.1,.035,height+.2);
      for (const [pad,color] of [[0,'#361e3d'],[.045,gold],[.085,cloth],[.31,gold],[.345,'#341f40'],[.41,gold],[.435,cloth]]) {
        rect(color,x+pad,y+pad,width-pad*2,height-pad*2);
      }
      for (let i=0;i<width*4;i++) for (const v of [.2,height-.2]) rect(gold,x+i*.25+.08,y+v-.04,.08,.08);
      for (const u of [.8,width-.8]) for (const v of [.8,height-.8]) seal(c,x+u,y+v,.35,gold);
      seal(c,x+width/2,y+height/2,height*.37,gold);
      for (const side of [-1,1]) seal(c,x+width/2+side*width*.31,y+height/2,.48,gold);
    }
    if (key === 'void' || key === 'library') seal(c,w/2,key==='void'? h/2:4.5,key==='void'?4.8:2.25,'#e4bdff99');
    for (const e of map.entities ?? []) {
      if (e.kind==='npc' || !e.y) continue;
      c.save(); c.translate(e.x+.5,e.y+.5); c.scale(1,.7);
      halo(c,0,0,.94,'#130b2db0'); c.restore();
    }
    for (let i=0;i<30;i++) {
      c.strokeStyle='#12092b0b'; c.lineWidth=.09;
      c.strokeRect(.6+i*.043,.65+i*.043,w-1.2-i*.086,h-1.25-i*.086);
    }
  });
}

export function skyline(random, dark = false) {
  return paint(1024, 512, c => {
    const sky = c.createLinearGradient(0,0,0,512);
    sky.addColorStop(0,'#131037'); sky.addColorStop(.47,'#6754c2'); sky.addColorStop(.8,dark?'#8263c9':'#ff9478');
    c.fillStyle=sky; c.fillRect(0,0,1024,512);
    for (let i=0;i<440;i++) {
      c.fillStyle = '#fff4debb'; c.fillRect(random()*1024,random()*380,2,2);
    }
    halo(c,512,202,205,'#ffb5fd');
    ring(c,512,202,87,'#ffe5ac',9);
    ring(c,512,202,102,'#fff3cc88',2);
    c.beginPath(); c.arc(512,202,85,0,Math.PI*2); c.fillStyle='#181334'; c.fill();
    halo(c,453,267,54,'#fff5bf');
    if (dark) return;
    for (let j=0;j<3;j++) for (let x=0;x<1024;) {
      const y=310+j*53-random()*104, width=32+random()*60;
      c.fillStyle=['#615597','#3d386e','#211e46'][j];
      c.fillRect(x,y,width,512-y); c.fillRect(x+10,y-20,4,20);
      for (let u=8;u<width-5;u+=12) for (let v=y+10;v<512;v+=17) {
        if (random()<.5) { c.fillStyle=random()<.4?'#ffb885':'#938cd4'; c.fillRect(x+u,v,5,8); }
      }
      x+=width;
    }
  });
}
