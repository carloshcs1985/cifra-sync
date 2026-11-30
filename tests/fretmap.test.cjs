const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../fretmap-core.js'),C=require('../core.js');
test('positions of B up to fret 12 in standard tuning',()=>{const p=F.positions(11,'padrao',12);assert.equal(p.length,6+1);assert.deepEqual(p.filter(x=>x.string===4).map(x=>x.fret),[0,12]);});
test('22 frets add the upper octave',()=>{assert.ok(F.positions(4,'padrao',22).length>F.positions(4,'padrao',12).length);});
test('names follow notation options',()=>{assert.equal(F.name(1,{}),'C♯');assert.equal(F.name(1,{flat:true}),'D♭');assert.equal(F.name(1,{flat:true,solfege:true}),'Ré♭');assert.equal(F.name(11,{solfege:true}),'Si');});
test('training steps walk six strings with N beats each',()=>{const s=[...Array(12).keys()].map(b=>F.stepAt(b,2,'down'));assert.deepEqual(s.filter(x=>x.firstBeat).map(x=>x.string),[0,1,2,3,4,5]);assert.ok(s[0].newRound);assert.equal(F.stepAt(12,2,'down').newRound,true);assert.equal(F.stepAt(0,1,'up').string,5);});
test('next target never repeats and respects naturals',()=>{for(let i=0;i<50;i++){const n=F.nextTarget(4,true,Math.random());assert.notEqual(n,4);assert.ok(F.NATURAL.includes(n));}});
test('song roots come from chord lines with transposition',()=>{const sheet='[Intro]\nC  G/B  Am  F#m7\nletra qualquer\nBb';assert.deepEqual(F.songRoots(sheet,0,C),[0,7,9,6,10]);assert.deepEqual(F.songRoots('D A',2,C),[4,11]);});
