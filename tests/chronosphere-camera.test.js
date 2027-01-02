import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNatalChart } from '../lib/natal-chart.js';
import { cameraPoint, pinchCamera, wheelCamera, getPlanetMarkers, projectLongitude,
  planChronosphere, chartPointAt } from '../public/chronosphere.js';

const home={ spin:0, tilt:28, zoom:1, x:0, y:0 };
const near=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-7);

test('zoom holds the pinch point, pans, clamps and returns to center',()=>{
  const from={x:217,y:195}, to={x:234,y:176};
  near(cameraPoint(to,pinchCamera(home,from,to,2)),from);
  const pan=pinchCamera(home,from,to,10);
  assert.equal(pan.zoom,4);
  const reset=pinchCamera(pan,to,from,.01);
  assert.equal(reset.zoom,1);
  near(cameraPoint(from,reset),from);
});

test('after tilt, rotation, zoom and pan, every badge hits its original fact',()=>{
  const chart=calculateNatalChart({ date:'2000-08-16',time:'12:00',timeZone:'UTC',coordinates:{latitude:0,longitude:0} });
  const copy=JSON.stringify(chart);
  const {model,phases}=planChronosphere(chart,{status:'limited'});
  const pose={...home,zoom:1.8,x:30,y:-26};
  for (let spin=0;spin<360;spin+=15) for (const tilt of [0,28,50]) {
    const view={...phases[0].view,rotation:phases[0].view.rotation+spin,tilt,exploring:true};
    const marks=getPlanetMarkers(model.points,view);
    assert.equal(marks.length,10);
    for (const {item,anchor,badge} of marks) {
      near(anchor,projectLongitude(item.longitude,192,view));
      const pixel={x:300+pose.x+(badge.x-300)*pose.zoom,y:300+pose.y+(badge.y-300)*pose.zoom};
      assert.equal(chartPointAt(cameraPoint(pixel,pose),model,[],view),item);
      for(const other of marks) if(item!==other.item)
        assert.ok(Math.hypot(badge.x-other.badge.x,badge.y-other.badge.y)>=32);
    }
  }
  assert.equal(JSON.stringify(chart),copy);
});

test('one activation per tap; drag, pinch, cancel and capture loss never select',()=>{
  const buttons={},picks=[];
  const canvas={ classList:{add(){},remove(){}},removeAttribute(){},setPointerCapture(){},
    getBoundingClientRect:()=>({width:300,height:300,left:0,top:0}) };
  const win={requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
  const bar={querySelector:s=>buttons[s]??={setAttribute(k,v){this[k]=v}}};
  const cam=wheelCamera(canvas,bar,win,(el,k,f)=>el[k]=f,()=>{},p=>picks.push(p));
  const send=(type,id,x=150,y=150)=>canvas[type]?.({type,pointerId:id,button:0,clientX:x,clientY:y});
  assert.deepEqual(cam.pose,home);
  assert.equal(buttons['[data-flat]']['aria-pressed'],'false');
  assert.ok(!buttons['[data-view-in]']&&!buttons['[data-view-out]']);
  send('pointerdown',1); send('pointerup',1); send('click',1);
  send('pointerdown',1); send('pointerup',1); send('click',1);
  assert.equal(picks.length,2);
  send('pointerdown',1); send('pointermove',1,192,118); send('pointerup',1,192,118);send('click',1);
  assert.ok(cam.pose.spin>0 && cam.pose.tilt>28);
  send('pointerdown',1,100); send('pointerdown',2,200); send('pointermove',2,250);
  assert.equal(cam.pose.zoom,1.5);
  send('pointerup',2,250);send('pointermove',1);send('pointerup',1);send('click',1);
  for (const event of ['lostpointercapture','pointercancel']) {
    send('pointerdown',1);send(event,1);send('pointerup',1);
  }
  assert.equal(picks.length,2);
  buttons['[data-view-reset]'].click();assert.deepEqual(cam.pose,home);
  buttons['[data-flat]'].click();assert.equal(cam.pose.tilt,0);
  send('pointerdown',1);send('pointermove',1,185,102);send('pointerup',1,185,102);
  assert.equal(cam.pose.spin,0);assert.equal(cam.pose.tilt,0);
  send('pointerdown',1);send('pointerup',1);send('click',1);assert.equal(picks.length,3);
  buttons['[data-view-reset]'].click();assert.deepEqual(cam.pose,home);
  send('pointerdown',1,100);send('pointerdown',2,200);send('pointermove',1,50);send('pointermove',2,250);
  assert.equal(cam.pose.zoom,2);
  send('pointermove',1,100);send('pointermove',2,200);assert.equal(cam.pose.zoom,1);
  send('pointerup',2,200);send('pointerup',1,100);assert.equal(picks.length,3);
  cam.destroy();
});
