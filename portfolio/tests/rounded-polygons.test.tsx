import {test} from 'node:test';
import assert from 'node:assert/strict';
import { shapeOutlines, svgOutline, interpolateOutline } from '../lib/shapes/rounded-polygons';

test('all interpolated closed cubic outlines have smooth joins and wind once without crossings', () => {
  let previousArea = 0;
  for (const a of Object.values(shapeOutlines)) for (const b of Object.values(shapeOutlines)) for (let t=0;t<=100;t++) {
    const coords = svgOutline(interpolateOutline(a,b,t/100)).match(/-?[\d.]+(?:e[+-]?\d+)?/gi)!.map(Number);
    let x=coords[0], y=coords[1], sweep=0, area=0;
    for (let i=2;i<coords.length;i+=6) {
      const [cx,cy,dx,dy,ex,ey]=coords.slice(i,i+6);
      const next=i+6===coords.length?2:i+6;
      const vx=ex-dx, vy=ey-dy, wx=coords[next]-ex, wy=coords[next+1]-ey;
      assert.ok(Math.hypot(vx,vy)>0.01 && vx*wx+vy*wy>0 && Math.abs(vx*wy-vy*wx)<0.03);
      let lastX=x,lastY=y;
      let angle=Math.atan2(y-50,x-50);
      for(let step=1;step<=12;step++){
        const u=step/12,v=1-u, px=v**3*x+3*v*v*u*cx+3*v*u*u*dx+u**3*ex,py=v**3*y+3*v*v*u*cy+3*v*u*u*dy+u**3*ey;
        const current=Math.atan2(py-50,px-50), delta=(current-angle+2*Math.PI)%(2*Math.PI);
        area += lastX*py-lastY*px; lastX=px; lastY=py;
        assert.ok(delta>0 && delta<Math.PI/4);sweep+=delta;angle=current;
      }
      x=ex;y=ey;
    }
    assert.ok(Math.abs(sweep-2*Math.PI)<0.001);
    assert.ok(area > 1000 && (t === 0 || Math.abs(area - previousArea) / previousArea < .025));
    previousArea = area;
  }
});
