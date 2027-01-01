'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), read=n=>fs.readFileSync(path.join(root,n),'utf8');
const {checkDoc,seed3}=require('../src/project.cjs'),{model}=require('../src/model.cjs'),{migrationPlan}=require('../src/layout.cjs'),{KEYS,clone}=require('../src/common.cjs');
const archived=['945HullStudio_v0.2(1).html','945HullStudio_v0.3_Recovery.html','945HullStudio_v0.4.html','945HullStudio_v0.4.1.html'];
let total=0,worst=0;
const fixtures={};
for(const [index,name] of archived.entries()){
 const js=read('recovery/'+name).split('<script>')[1].split('</script>')[0].split('let d=buildBase(DEFAULT)')[0];
 const c=vm.createContext({});
 vm.runInContext('let seed=4812;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);',c);
 const old=vm.runInContext(js+'\n;({d:buildBase(DEFAULT),model})',c),d=clone(old.d),original=JSON.stringify(d),m=old.model(old.d),v=checkDoc(clone(d),true),n=model(v);
 fixtures[name]=d;
 assert.equal(v.version,4);assert.equal(JSON.stringify(d),original);
 for(const k of KEYS)for(let i=0;i<=1000;i++){const x=d.length*i/1000,delta=Math.abs(m.c[k].value(x)-n.c[k].value(x));assert(delta<=1e-7,name+' '+k+' '+x+' delta '+delta);worst=Math.max(worst,delta);total++}
 for(const k of KEYS)assert.deepEqual(v.lines[k],d.lines[k]);
 const persisted=checkDoc(JSON.parse(JSON.stringify(v)));
 assert.deepEqual(persisted,v);
 console.log('PASS | '+name+' to schema 4 | '+v.interpolation+'; '+d.frames.length+' → '+v.frames.length+' frames; curves preserved; schema-4 round trip exact');
 if(index===1){const anchor=clone(d),f=anchor.frames.find(f=>Math.abs(f.x*4-Math.round(f.x*4))>1e-7);assert(f);anchor.profiles[f.id]={points:[{t:0,offset:0,seg:'curve'},{t:1,offset:0,seg:'curve'}]};let p=migrationPlan(anchor);assert(p.length);let before=JSON.stringify(anchor);assert.throws(()=>checkDoc(clone(anchor)),/approval/);assert.equal(JSON.stringify(anchor),before);const changed=checkDoc(clone(anchor),true);assert.equal(changed.frames.find(g=>g.id===f.id).x,p.find(q=>q.id===f.id).to);console.log('PASS | pre-grid attached profile requires explicit approval; approved anchored station snapped; original retained');}
}
const ex=JSON.parse(read('fixtures/945HullStudio_v0.4_Example.json'));const good=checkDoc(clone(ex));assert.deepEqual(checkDoc(clone(good)),good);
for(const [name,mut] of [['version',d=>d.version=999],['duplicate frame',d=>d.frames.push(clone(d.frames[0]))],['dangling frame',d=>{d.lines.cz[1].mode='frame';d.lines.cz[1].at='missing'}],['invalid grid',d=>d.frames[0].x+=.01]]){let bad=clone(good);mut(bad);assert.throws(()=>checkDoc(bad));console.log('PASS | rejected '+name)}
fs.writeFileSync(path.join(root,'fixtures','archived-defaults.json'),JSON.stringify(fixtures,null,2)+'\n');
console.log('PASS | '+total+' original-vs-new actual archived longitudinal values, max delta '+worst+' inches; not a claim old physical frame layout remains identical');
