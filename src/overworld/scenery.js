// Each prop is assembled in local tile units. Heights are measured from the floor.
const brass = '#edb96e', ink = '#30233c', timber = '#77404a', oak = '#b76c4d', paper = '#ffe8bb';
const books = ['#984051','#39878a','#d28b49','#64487c','#47618e','#b76160'];
const signs = ['#ffac60','#60faff','#fc77ac','#98ffba','#bf95ff'];

export function furnish(kit, entity) {
  const {box, gem, tube, shine, glow, random, key} = kit;
  const {prop, id, x, y} = entity;
  const b = (color, ...args) => box(color,...args);
  const legs = (width, depth, height, color = ink) => {
    for (const u of [-width,width]) for (const v of [-depth,depth]) b(color,u,height/2,v,.09,height,.09);
  };
  function sheets(base) {
    for (let i=0;i<4;i++) b(i%2 ? paper : '#ddc4ad',random()*.16-.12,base+.015+i*.021,0,.46,.023,.51,random()-.5);
    for (let i=0;i<4;i++) b('#78617a',-.05,base+.095,i*.06-.12,.24,.008,.018);
  }
  switch (prop) {
    case 'tv':
      legs(.66,.24,.55);
      b(timber,0,.55,0,1.6,.18,.71);
      b(ink,0,1.12,0,1.48,.94,.25);
      shine('#779cd1',0,1.12,.14,1.31,.77,.03);
      shine('#ff7167',0,.84,.17,1.31,.16,.025);
      for (let i=0;i<7;i++) shine(paper,i*.17-.52,.84,.19,.14,.04,.015);
      gem(ink,.26,1.22,.16,.48,.46,.09);
      glow(0,1.04,.31,'#759fff',1.68);
      break;
    case 'window': case 'door': {
      const door = prop==='door';
      const width = door ? 1.05 : key==='street' ? 2.8 : 4.6;
      const z = y===0 ? .59 : -.39;
      b(ink,0,1.39,z,width+.26,2.8,.18);
      if (door) {
        b(timber,0,1.28,z+.11,width,2.56,.1);
        for (const v of [.56,1.77]) {
          b(oak,0,v,z+.18,.83,.95,.06);
          b('#563249',0,v,z+.22,.69,.81,.04);
        }
        gem(brass,.33,1.13,z+.31,.15,.15,.15);
        if (entity.action) glow(0,2.76,z+.3,'#ffbb72',1.7);
      } else {
        kit.view(0,1.58,z+.11,width,2.24);
        for (const side of [-1,1]) {
          b(ink,side*width*.24,1.56,z+.15,.087,2.25,.1);
          for (let i=0;i<4;i++) b(i%2?'#752e54':'#9c4261',side*(width/2+.17-i*.115),1.6,z+.22+random()*.1,.16,2.85-i*.12,.19);
          b(brass,side*width/2,1.37,z+.41,.54,.1,.08);
        }
        b(ink,0,2.3,z+.16,width,.07,.09);
        b(oak,0,.41,z+.18,width+.56,.16,.51);
        glow(0,1.5,z+.5,'#af93ff',5);
      }
      if (key==='street') for (let i=-6;i<=6;i++) b(i%2?paper:'#b54258',i*.24,2.87,.95,.24,.18,1.25,0,.26);
      break;
    }
    case 'bed':
      b(ink,0,.23,0,2.35,.43,1.54);
      b(oak,-1.14,.52,0,.15,1.04,1.65);
      b(paper,0,.5,0,2.23,.26,1.47);
      for (const side of [-1,1]) b('#ffdfc3',-.76,.69,side*.35,.52,.21,.59,side*.13);
      b('#584278',.35,.62,.025,1.57,.19,1.56);
      for (let i=0;i<5;i++) b(i ? '#836497' : '#b390ad',i*.3-.37,.73,.015,.106,.05,1.54);
      break;
    case 'sofa':
      legs(.93,.32,.29);
      b('#603053',0,.39,0,2.53,.42,1.07);
      for (const side of [-1,1]) {
        b('#9a4766',side*.56,.84,-.38,1.11,.88,.3);
        b('#bd6576',side*.51,.62,.09,.99,.22,.77);
        b('#883452',side*1.15,.68,0,.29,.5,1.08);
        b(side<0?brass:'#54918c',side*.82,.94,-.07,.44,.47,.23,.1,0,side*.21);
      }
      break;
    case 'desk': case 'table': {
      const desk = prop==='desk';
      const width = key==='office' && !desk ? 1 : desk ? 1.83 : 1.43;
      legs(width/2-.1,.31,.86);
      b(timber,0,.77,0,width,.17,.83);
      b(oak,0,.89,0,width,.1,.93);
      sheets(.94);
      if (desk) {
        b(ink,.32,1.28,-.33,.69,.53,.12);
        shine('#7accef',.32,1.28,-.26,.6,.45,.02);
        for (let i=0;i<4;i++) b('#3c5277',.29,1.15+i*.08,-.24,random()*.39+.08,.023,.02);
        tube('#d3b8a1',-.58,1.07,.23,.21,.27,.21);
        tube(ink,-.58,1.21,.23,.16,.012,.16);
      } else if (id==='pill') {
        tube('#e76b36',.39,1.09,.12,.24,.31,.24);
        tube(paper,.39,1.26,.12,.26,.07,.26);
      } else if (key==='street') {
        for (const side of [-1,1]) b(ink,side*.63,1.43,-.26,.07,1.12,.07);
        for (let i=-4;i<=4;i++) b(i%2?paper:'#bd4655',i*.2,2,0,.2,.12,1.16,0,.23);
      }
      break;
    }
    case 'papers': sheets(0); break;
    case 'bench': case 'chair': {
      const width = prop==='bench' ? 1.85 : .72;
      legs(width/2-.11,.23,.5);
      for (const side of [-1,1]) b(ink,side*(width/2-.11),.77,-.27,.085,.72,.085);
      for (let i=0;i<3;i++) {
        b(oak,0,.5,i*.22-.22,width,.1,.19);
        b(i%2 ? timber:oak,0,.73+i*.17,-.26,width,.14,.1);
      }
      break;
    }
    case 'plant': case 'tree': {
      const tree = prop==='tree', size = tree ? id==='oak' ? 1.52 : 1 : .36;
      if (!tree) {
        tube('#be6342',0,.29,0,.52,.58,.52);
        tube('#efa566',0,.55,0,.62,.12,.62);
      }
      tube(timber,0,size,0,.34*size,2*size,.34*size);
      for (let i=0;i<11;i++) {
        const a=i*2.4, r=size*(1-i/13);
        const u=Math.cos(a)*r, v=Math.sin(a)*r;
        if (i<4) b(timber,u*.45,1.62*size,v*.45,.14*size,1.47*size,.14*size,-a,0,-.72);
        const leaves = key==='park'? ['#b74d3e','#df713c','#fba64d','#ffcf69'] : ['#205364','#347569','#559267','#a5b666'];
        gem(leaves[Math.floor(i/3)],u,(2+i*.087)*size,v,size*1.41,size*1.23,size*1.37,a);
      }
      break;
    }
    case 'lamp': {
      const height = key==='street'?2.53:1.53;
      tube(ink,0,.092,0,.48,.18,.48);
      tube(ink,0,height/2,0,.095,height,.095);
      for (const v of [-.3,.3]) tube(brass,0,height+v,0,.54,.08,.54);
      shine('#ffe5a0',0,height,0,.38,.54,.38);
      gem(ink,0,height+.4,0,.68,.35,.68);
      glow(0,height,.18,'#ffae52',2.45);
      break;
    }
    case 'shelf':
      b(ink,0,1.39,-.29,1.5,2.78,.16);
      for (const u of [-.73,.73]) b(timber,u,1.42,0,.15,2.84,.64);
      for (let j=0;j<6;j++) {
        b(oak,0,.15+j*.52,0,1.65,.11,.66);
        if (j===5) break;
        for (let i=0;i<9;i++) {
          const high=.25+random()*.16;
          b(books[Math.floor(random()*6)],i*.144-.58,.21+j*.52+high/2,.065,.129,high,.41);
          b(brass,i*.144-.58,.29+j*.52,.28,.12,.024,.02);
        }
      }
      break;
    case 'bookpile': case 'rugbook':
      for (let i=0;i<5;i++) {
        const angle = random()-.5, v = .09+i*.17+(key==='void' ? .45 : 0);
        b(books[i],0,v,0,.73,.18,.52,angle);
        b(paper,0,v,0,.74,.093,.53,angle);
      }
      break;
    case 'pedestal': case 'statue': case 'pillar': {
      const height = prop==='pillar'? 3.11 : .84;
      tube('#9384a0',0,height/2,0,.6,height,.6);
      for (const v of [.11,height-.1]) tube('#d2ae94',0,v,0,.86,.21,.86);
      for (const v of [.26,height-.26]) tube(brass,0,v,0,.67,.07,.67);
      if (prop==='pillar' && key==='library') {
        b(brass,0,1.5,.31,.1,.11,.46);
        b(brass,0,1.5,.52,.78,.08,.1);
        for (const offset of [-.27,0,.27]) {
          const h = offset ? .35 : .56;
          tube('#ffe2a3',offset,1.5+h/2,.52,.12,h,.12);
          shine('#ffe897',offset,1.6+h,.52,.083,.18,.083);
        }
        glow(0,2,.61,'#fe9a46',2.4);
      } else if (prop==='statue') {
        gem('#a49cbf',0,1.48,0,.75,1.56,.64);
        gem('#e5d7ce',0,2.26,0,.57,.67,.56);
        for (const side of [-1,1]) gem('#756ca0',side*.43,1.82,0,.39,1.27,.39,0,0,side*-.49);
      } else if (prop==='pedestal') {
        const color=signs[Number(id.at(-1))-1] ?? paper;
        shine(color,0,1.37,0,.41,.56,.41,.71,0,.76);
        glow(0,1.4,.24,color,2.05);
      }
      break;
    }
    case 'board': {
      const width = key==='office'?3.6:.97;
      b(brass,0,1.49,.56,width,1.85,.12);
      b('#262d4b',0,1.49,.64,width-.09,1.74,.07);
      for (let i=0;i<7;i++) {
        const high = .24+random();
        b(i===5?'#ff685b':'#76c4ce',width*(i-3)*.118,.82+high/2,.69,width*.071,high,.03);
      }
      break;
    }
    case 'projector':
      legs(.23,.16,.81); b(ink,0,.87,0,.75,.34,.52);
      shine('#ccffff',.19,.89,.28,.21,.21,.08); glow(.19,.89,.34,'#89ceff',1.3); break;
    case 'scaffold': case 'fence': case 'crane': {
      const crane = prop==='crane', levels=crane?5:prop==='fence'?1:3;
      for (const side of [-1,1]) b(ink,side*.43,levels*.5,0,.088,levels,.1);
      for (let i=0;i<levels;i++) {
        b(brass,0,i+.93,0,1.12,.13,.62);
        for (const side of [-1,1]) b(crane?brass:ink,0,i+.47,side*.07,.068,1.24,.08,0,0,side*.74);
      }
      if (crane) {
        b('#dc7636',1,5,0,4.4,.28,.51); b(ink,2.9,4,0,.044,2,.041);
        b(ink,2.9,3,0,.34,.25,.31); glow(3,5,.12,'#ff5c54',1.24);
      }
      break;
    }
    default: b(oak,0,.43,0,.87,.86,.87);
  }
}
