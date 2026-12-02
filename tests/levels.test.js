import test from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../src/data/courses.js';
import { ProgressManager, defaultProgress, validateProgress } from '../src/systems/ProgressManager.js';
import LevelManager from '../src/systems/LevelManager.js';
import { PlayerState } from '../src/entities/playerState.js';

const manager=()=>{const p=new ProgressManager();p.data=defaultProgress();return p;};
test('winning unlocks next season, pays collected items and awards first-win bonus once',()=>{
  const p=manager();
  assert.equal(p.completeLevel(2,{coins:1,time:1000}),null);
  assert.equal(p.completeLevel(1,{coins:2,gifts:1,time:5000}).reward,145);
  assert.deepEqual(p.data.unlockedLevels,[1,2]);
  assert.equal(p.completeLevel(1,{coins:1,time:6000}).reward,10);
  assert.equal(p.data.coins,155);
  assert.deepEqual(p.data.records[1],{time:5000,score:45});
  p.completeLevel(1,{coins:0,time:4000});
  assert.deepEqual(p.data.records[1],{time:4000,score:45});
});
test('invalid outcomes cannot alter balance or unlocks',()=>{
  const p=manager();
  for(const result of [{coins:-1,time:1},{coins:8,time:1},{gifts:3,time:1},{time:0},{time:NaN},{time:1.5}])assert.equal(p.completeLevel(1,result),null);
  assert.deepEqual(p.data,defaultProgress());
});
test('the fifth victory unlocks the special outfit and saves progress',()=>{
  const p=manager();
  for(let id=1;id<5;id++)p.completeLevel(id,{coins:7,gifts:2,time:10000+id});
  assert.ok(!p.data.purchases.includes('special'));
  assert.ok(!validateProgress({...p.data,purchases:[...p.data.purchases,'special']}).purchases.includes('special'));
  assert.equal(p.completeLevel(5,{coins:7,gifts:2,time:10005}).specialUnlocked,true);
  assert.equal(p.completeLevel(6,{time:10006}),null);
  assert.ok(p.data.purchases.includes('special'));
  const legacy={...p.data, purchases:['white'], completedLevels:[1,2,3,4,5,6], unlockedLevels:[1,2,3,4,5,6]};
  assert.ok(validateProgress(legacy).purchases.includes('special'));
  const loaded=validateProgress(JSON.parse(JSON.stringify(p.data)));
  assert.deepEqual(loaded,p.data);
  assert.deepEqual(loaded.unlockedLevels,[1,2,3,4,5]);
  assert.deepEqual(loaded.completedLevels,[1,2,3,4,5]);
  assert.equal(loaded.coins,1100);
});
test('mandatory gaps fit running jump and patrols stay on ground',()=>{
  // At 340 px/s, a full jump (-570, gravity 1000) covers 387.6 px.
  for(const c of Object.values(courses)) {
    assert.ok(c.goal<c.width&&c.goal>0);
    assert.equal(c.coins.length,7);
    for(const [x,width] of c.gaps)assert.ok(width<250&&x+width<c.goal);
    for(const [x,left,right] of c.enemies) {
      assert.ok(x>=left&&x<=right);
      assert.ok(c.platforms.some(([px,py,w])=>py===620&&left-20>=px&&right+20<=px+w));
    }
  }
});
test('courses grow within each world and keep patrols apart', () => {
  let previousWidth = 8000;
  let previousSpeed = 65;
  let previousPatrols = 3;
  for (const [id, course] of Object.entries(courses)) {
    if (Number(id) % 3 !== 1) assert.ok(course.width > previousWidth);
    previousWidth = course.width;
    assert.ok(course.speed > previousSpeed);
    previousSpeed = course.speed;
    assert.ok(course.enemies.length > previousPatrols);
    let previousRight = course.spawn[0] + 180;
    for (const [, left, right] of course.enemies) {
      assert.ok(left > previousRight && right > left);
      previousRight = right;
    }
    if (course.boss) assert.ok(previousRight + 80 < course.boss.left);
    previousPatrols = course.enemies.length;
  }
});
test('each stage has at least 12,500 pixels of width', () => {
  for (const [id, course] of Object.entries(courses)) {
    assert.ok(course.width >= 12500, `Stage ${id} is ${course.width}px wide`);
  }
});
test('only Billie Jean has the urban enemies and their boss', () => {
  const stages = [courses[1], courses[2], courses[3]];
  const distance = stages.reduce((sum, course) => sum + course.goal - course.spawn[0], 0);
  assert.ok(distance / 340 > 130 && distance / 230 < 215);
  const [billieJean] = stages;
  assert.deepEqual(new Set(billieJean.enemies.map(patrol => patrol[3])), new Set(['shadow', 'cat', 'dancer']));
  assert.equal(billieJean.boss.name, 'El Misterioso del Callejón');
  assert.ok(billieJean.platforms.some(([x, y, width]) =>
    y === 620 && x < billieJean.boss.left && x + width >= billieJean.goal));
  assert.ok(billieJean.hazards.every(([x,,width]) => x + width / 2 < billieJean.boss.left));
  const arena = billieJean.sections[billieJean.boss.arenaSection];
  assert.ok(arena.end - arena.start >= 1000);
  assert.ok(arena.spawn[0] - arena.start <= 96);
  assert.ok(billieJean.platforms.every(([x, y, width]) => y === 620 || x + width <= arena.start));
  assert.ok(billieJean.gaps.every(([x, width]) => x + width <= arena.start));
  for (const course of Object.values(courses).slice(1)) {
    assert.notEqual(course.boss?.kind, 'mystery');
  }
});
test('Only Smooth Criminal uses the club enemies and boss', () => {
  const clubKinds = new Set(['gangster', 'bruiser', 'knife']);
  for (const other of Object.values(courses).slice(2)) {
    assert.ok(other.enemies.every(patrol => !clubKinds.has(patrol[3])));
    assert.notEqual(other.boss?.kind, 'club');
  }
  const course = courses[2];
  assert.deepEqual(new Set(course.enemies.map(patrol => patrol[3])), clubKinds);
  const { kind, x, left, right, arenaSection } = course.boss;
  const arena = course.sections[arenaSection];
  assert.equal(kind, 'club');
  assert.ok(arena.end - arena.start >= 1800);
  assert.equal(arena.spawn[0] - arena.start, 26);
  assert.ok(course.enemies.every(([, , patrolEnd]) => patrolEnd < arena.start));
  assert.ok(arena.start < left && left < x && x < course.goal && course.goal < right && right < arena.end);
  assert.ok(course.platforms.some(([px, y, width]) => y === 620 && px <= arena.start && px + width === arena.end));
  assert.ok(course.platforms.every(([px, y, width]) => y === 620 || px + width <= arena.start));
});
test('Thriller places its three enemies before the crypt and its boss inside it', () => {
  const course = courses[3];
  const arena = course.sections[course.boss.arenaSection];
  assert.deepEqual(new Set(course.enemies.map(patrol => patrol[3])),
    new Set(['zombie', 'werewolf', 'zombieDancer']));
  assert.ok(course.enemies.every(([, , right]) => right < arena.start));
  assert.equal(course.boss.kind, 'deadKing');
  assert.ok(arena.spawn[0] < course.boss.left && course.boss.x < course.goal);
  assert.ok(course.platforms.some(([x, y, width]) =>
    y === 620 && x <= arena.start && x + width === arena.end));
});
test('campaign sections connect and checkpoints have clear ground', () => {
  for (const course of Object.values(courses)) {
    assert.ok(course.sections.length >= 4);
    let edge = 0;
    for (const { start, end, spawn: [x] } of course.sections) {
      assert.equal(start, edge);
      assert.ok(x > start && x < end);
      assert.ok(course.platforms.some(([left, y, width]) => y === 620 && x - 48 >= left && x + 48 <= left + width));
      assert.ok(course.enemies.every(([, left, right]) => x + 100 < left || x - 100 > right));
      assert.ok(course.hazards.every(([hazardX]) => Math.abs(x - hazardX) > 100));
      edge = end;
    }
    assert.equal(edge, course.width);
  }
});
test('Billie Jean retries restore the latest checkpoint and its collected items', () => {
  const overlaps = new Map();
  const state = new PlayerState();
  state.fall(0);
  const scene = {
    level: { id: 1 },
    player: { state },
    playTime: 3000,
    physics: { add: { collider() {}, overlap(_player, target, callback) { overlaps.set(target, callback); } } },
    services: { audio: { effect() {} } },
  };
  const level = new LevelManager(scene);
  level.pickups = {};
  level.hazards = {};
  const light = { setFillStyle() {} };
  const first = {};
  const second = {};
  level.markers = [
    { trigger: first, pole: light, lamp: light, section: 1 },
    { trigger: second, pole: light, lamp: light, section: 2 },
  ];
  level.connect();
  const collect = (kind, index) => overlaps.get(level.pickups)(scene.player, {
    kind, active: true, pickupKey: `${kind}-${index}`, destroy() {},
  });
  collect('coin', 0);
  assert.equal(state.lives, 2);
  overlaps.get(second)();
  collect('gift', 0);
  assert.equal(state.lives, 3);
  overlaps.get(first)();
  assert.deepEqual(level.checkpoint, { section: 2, collected: ['coin-0'], time: 3000 });

  const retry = new LevelManager(scene, level.checkpoint);
  retry.pickup(...retry.course.coins[0], 'coin', 0);
  assert.equal(retry.coins, 1);
  assert.equal(retry.gifts, 0);
  assert.deepEqual(retry.spawn, retry.course.sections[2].spawn);
});
test('a living boss, no lives or falling below the flag prevent victory',()=>{
  const scene={level:{id:4},player:{state:{lives:3},body:{bottom:620}},combat:{boss:{active:true}}};
  const level=new LevelManager(scene);
  assert.equal(level.canFinish(),false);
  scene.combat.boss.active=false;
  assert.equal(level.canFinish(),true);
  scene.player.body.bottom=800;
  assert.equal(level.canFinish(),false);
  scene.player.body.bottom=620; scene.player.state.lives=0;
  assert.equal(level.canFinish(),false);
});
import {levels} from '../src/data/levels.js';
import {stageMusic} from '../src/data/stageMusic.js';

test('Thriller occupies level 3 and each level has its own song reference, course and fallback pattern',()=>{
  assert.equal(levels.length,5);
  assert.equal(levels[1].name,'Smooth Criminal');
  assert.equal(levels[1].track,'Smooth Criminal');
  assert.equal(levels[2].name,'Thriller');
  assert.equal(levels[2].track,'Thriller');
  assert.equal(new Set(levels.map(level => level.track)).size,5);
  assert.equal(new Set(Object.values(courses).map(course=>JSON.stringify(course.gaps))).size,5);
  assert.equal(new Set(stageMusic.map(track=>JSON.stringify(track.notes))).size,5);
  assert.ok(courses[5].boss);
});

test('every collectible and obstacle is positioned over solid ground',()=>{
  for(const course of Object.values(courses)) {
    const ground=course.platforms.filter(([,y])=>y===620);
    for(const [x] of [...course.coins,...course.gifts,...course.hazards])
      assert.ok(ground.some(([left,,width])=>x>=left&&x<=left+width),`No ground at ${x}`);
    for(const [x,,width] of course.hazards)
      assert.ok(ground.some(([left,,w])=>x-width/2>=left&&x+width/2<=left+w));
  }
});
