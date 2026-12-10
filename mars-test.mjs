import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DURATION,BOSS_START,zones,zoneAt,distanceAt,timeAtDistance,speedAt,planEpisode} from './mars-plan.mjs';
const p=planEpisode(), events=p.events;
assert.equal(DURATION,240);assert.equal(BOSS_START,198);assert.equal(zones.length,5);
assert.deepEqual([0,42,88,138,198].map(zoneAt),[0,1,2,3,4]);
assert.equal(events.length,75);assert.equal(p.gaps.size,5);
const strikes=new Set(['PUNCH','HOOK','UPPERCUT']);
for(let i=0;i<events.length;i++){const e=events[i];assert(e.t>0&&e.t<237);assert.equal(e.boss,e.t>=BOSS_START);if(i){const prev=events[i-1];assert(e.t-prev.t>=(strikes.has(e.type)&&strikes.has(prev.type)?1.34:2.39));}if(e.gap){assert(Math.abs(distanceAt(e.t)/8-Math.round(distanceAt(e.t)/8))<1e-5);}}
for(let t=0;t<=BOSS_START;t+=.25)assert(Math.abs(timeAtDistance(distanceAt(t))-t)<.001);
assert.equal(speedAt(0),13);assert.equal(speedAt(198),0);
const groups=new Set(events.map(e=>e.size));for(const n of [2,3,4,6])assert(groups.has(n));
assert.equal(events.filter(e=>e.boss&&strikes.has(e.type)).length,13);
const html=readFileSync(new URL('./mars.html',import.meta.url),'utf8'),js=readFileSync(new URL('./engine-mars.js',import.meta.url),'utf8');
for(const m of js.matchAll(/\$\('([^']+)'\)/g))assert(html.includes('id="'+m[1]+'"'),m[1]);assert(html.includes('engine-mars.js'));
console.log('PASS: 75 events, 5 zones, 5 gaps, 13 boss strikes, 2/3/4/6 combos, timing and HUD DOM IDs.');
