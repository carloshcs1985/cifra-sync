const P=require('../plan-core.js'),assert=require('assert');
const p=P.build(['G','D','Em','C']);assert.equal(p.days.length,30);
p.days.forEach((d,i)=>{assert.equal(d.day,i+1);assert(d.tasks.length>=1);d.tasks.forEach(t=>assert(t.min>0))});
assert.deepEqual(P.WEEKS.map(w=>p.days.filter(d=>d.week===w.n).length),[7,7,7,9]);
assert.equal(P.build([]).chords.length,4);
const pr=P.progress(p,{'1.0':1,'1.1':1,'1.2':1});assert.equal(pr.daysDone,1);
assert.equal(P.dayIndex('2026-03-07','2026-03-09'),3);
console.log('plan ok');
