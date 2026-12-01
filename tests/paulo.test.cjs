const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../paulo/lessons.js');
test('course has 10 modules with 10 complete lessons each',()=>{assert.equal(C.LESSONS.length,100);for(let m=1;m<=10;m++)assert.equal(C.LESSONS.filter(l=>l.module===m).length,10);for(const l of C.LESSONS)for(const k of ['title','goal','conduct','mission','check'])assert.ok(l[k]&&l[k].length>3,l.id+k);});
test('every chord used in figures and audio has a shape and fingering',()=>{for(const l of C.LESSONS)for(const n of [...(l.fig?.names||[]),...(l.audio?.chords||[])]){assert.ok(C.CH[n],n);assert.equal(C.CH[n].length,6);assert.ok(C.FINGERS[n],n);}});
test('melodies stay on playable strings and frets',()=>{for(const l of C.LESSONS)for(const [s,f,d] of l.audio?.seq||[]){assert.ok(s>=1&&s<=6&&f>=0&&f<=15&&d>0,l.id);}});
test('Ode to Joy starts E E F G on string 1 (0 0 1 3)',()=>{const l=C.LESSONS.find(x=>x.title.startsWith('Ode à Alegria (Beethoven)'));assert.deepEqual(l.audio.seq.slice(0,4).map(([s,f])=>[s,f]),[[1,0],[1,0],[1,1],[1,3]]);});
