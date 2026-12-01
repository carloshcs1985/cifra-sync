const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../routine-core.js'),L=require('../loop.js');
test('plan starts Monday 30/11 with aquecimento + CAGED págs. 8–11',()=>{const s=R.sessionFor('2026-11-30');assert.equal(s.week,1);assert.equal(s.total,30);assert.match(s.items[1].where,/8 a 11/);});
test('weekends and dates outside the plan',()=>{assert.ok(R.sessionFor('2026-12-05').weekend);assert.ok(R.sessionFor('2026-11-29').before);assert.ok(R.sessionFor('2027-01-04').after);assert.match(R.sessionFor('2027-01-01').items[2].where,/54 a 57/);});
test('every planned day matches the agenda durations',()=>{const t=[30,15,35,10,40];for(let w=0;w<5;w++)for(let d=0;d<5;d++)assert.equal(R.sessionFor(R.addDays('2026-11-30',w*7+d)).total,t[d]);});
test('streak skips empty weekends but breaks on a missed weekday',()=>{const log={'2026-12-03':{minutes:10},'2026-12-04':{minutes:5},'2026-12-07':{minutes:20}};assert.equal(R.streak(log,'2026-12-07'),3);assert.equal(R.streak(log,'2026-12-08'),3);assert.equal(R.streak({'2026-12-07':{minutes:3}},'2026-12-09'),0);});
test('week returns seven days ending today',()=>{const w=R.week({'2026-12-07':{minutes:12.4}},'2026-12-07');assert.equal(w.length,7);assert.equal(w[6].minutes,12);});
test('loop jumps back only inside a valid A–B',()=>{assert.equal(L.shouldJump(29900,10000,30000,150),true);assert.equal(L.shouldJump(20000,10000,30000,150),false);assert.equal(L.shouldJump(40000,30000,10000,150),false);assert.equal(L.shouldJump(40000,null,30000),false);});
