import {test} from 'node:test';
import assert from 'node:assert/strict';
import { expressiveShapes, morphRoundedPolygon } from '../lib/shapes/rounded-polygons';

test('all interpolated closed cubic outlines have smooth joins and wind once without crossings', () => {
  for (const a of expressiveShapes) for (const b of expressiveShapes) for (let t=0;t<=100;t++) {
    const coords = morphRoundedPolygon([a,b],t).match(/-?[\d.]+/g)!.map(Number);
    let x=coords[0], y=coords[1], sweep=0;
    for (let i=2;i<coords.length;i+=6) {
      const [cx,cy,dx,dy,ex,ey]=coords.slice(i,i+6);
      const next=i+6===coords.length?2:i+6;
      const vx=ex-dx, vy=ey-dy, wx=coords[next]-ex, wy=coords[next+1]-ey;
      assert.ok(Math.hypot(vx,vy)>0.01 && vx*wx+vy*wy>0 && Math.abs(vx*wy-vy*wx)<0.03);
      let angle=Math.atan2(y-50,x-50);
      for(let step=1;step<=12;step++){
        const u=step/12,v=1-u, px=v**3*x+3*v*v*u*cx+3*v*u*u*dx+u**3*ex,py=v**3*y+3*v*v*u*cy+3*v*u*u*dy+u**3*ey;
        const current=Math.atan2(py-50,px-50), delta=(current-angle+2*Math.PI)%(2*Math.PI);
        assert.ok(delta>0 && delta<Math.PI/4);sweep+=delta;angle=current;
      }
      x=ex;y=ey;
    }
    assert.ok(Math.abs(sweep-2*Math.PI)<0.001);
  }
});
