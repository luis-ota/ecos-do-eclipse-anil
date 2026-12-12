// Project once per camera change. Tests for pointer hits then use only the
// visible image's coordinates; no GPU readback or physics engine required.
export function makeHitMap(map, project) {
  const points = [];
  const props = [];
  for (const [y, row] of map.grid.entries()) {
    for (let x = 0; x < row.length; x++) {
      const entity = map.entities.find(e => e.x === x && e.y === y);
      if (!entity && row[x] === '#') continue;
      const foot = project(x + .5, 0, y + .5);
      const unit = Math.abs(project(x + 1.5, 0, y + .5).x - foot.x);
      const tile = {x,y};
      points.push({tile, foot, unit});
      if (entity) {
        const height = entity.kind === 'npc' ? 1.55 :
          ({window:3, door:3, tree:3.5, board:2.6, shelf:2.8, pedestal:2, lamp:2})[entity.prop] ?? 1;
        const top = project(x + .5, height, y + .5);
        const radius = entity.prop === 'window' ? 1.9 : entity.prop === 'board' ? 1.3 : .54;
        props.push({tile, left:foot.x-unit*radius, right:foot.x+unit*radius, top:top.y, bottom:foot.y+unit*.25});
      }
    }
  }
  props.sort((a,b) => b.bottom - a.bottom);
  return (x,y) => {
    for (const prop of props) {
      if (x >= prop.left && x <= prop.right && y >= prop.top && y <= prop.bottom) return prop.tile;
    }
    let nearest = null, best = .65;
    for (const {tile,foot,unit} of points) {
      const distance = ((foot.x-x)**2 + 1.7*(foot.y-y)**2) / (unit*unit);
      if (distance < best) {
        nearest = tile;
        best = distance;
      }
    }
    return nearest;
  };
}

export function drawTarget(ctx, x, y, size, t) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,.65);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffeaa5';
  ctx.fillStyle = '#ffbf4536';
  ctx.beginPath();
  ctx.arc(0,0,size*(.34+.05*Math.sin(t*8)),0,Math.PI*2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
