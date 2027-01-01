'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), read=n=>fs.readFileSync(path.join(root,n),'utf8');
const src=read('recovery/945HullStudio_v0.4.1.html').split('\n');
const range=(a,b)=>src.slice(a-1,b).join('\n');
const ctx=vm.createContext({});
const names=['DEFAULT','KEYS','buildBase','model','spline','boundedCurve','curveExtrema','refreshFrames','checkDoc','applyStation4','physical3D','skeletonCSV','jointCSV','profilePreset','migrationPlan'];
const old=vm.runInContext([range(14,294),'\n',range(341,350),range(470,498),range(541,555),range(600,612),range(614,614),range(616,616),'\n;({'+names.join(',')+'})'].join('\n'),ctx);
const modern=Object.assign({},...['common','references','curves','layout','hull','construction','project','model','station-edits','exports','projection'].map(n=>require('../src/'+n+'.cjs')));
const cp=x=>JSON.parse(JSON.stringify(x));
const plain=x=>JSON.stringify(x,(_,v)=>typeof v==='function'?undefined:v);
let comparisons=0, maxDiff=0, nonfinite=0;
function eq(a,b,path='value'){
 if(typeof a==='number'&&typeof b==='number'){if(!Number.isFinite(a)||!Number.isFinite(b)){assert(Object.is(a,b),path+' nonfinite mismatch');nonfinite++;return;}maxDiff=Math.max(maxDiff,Math.abs(a-b));assert(Math.abs(a-b)<=1e-7,path+': '+a+' / '+b);comparisons++;return;}
 if(typeof a==='function'&&typeof b==='function')return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.equal(Object.keys(a).join('|'),Object.keys(b).join('|'),path+' keys');for(const k of Object.keys(a))eq(a[k],b[k],path+'.'+k);return}
 assert.equal(a,b,path);
}
const fixtures={};
const base=cp(old.buildBase(old.DEFAULT));
fixtures.J48=base;
fixtures.SMOOTH={...cp(base),interpolation:'smooth'};
fixtures.LEGACY={...cp(base),interpolation:'legacy'};
fixtures.EXAMPLE=cp(old.checkDoc(JSON.parse(read('fixtures/945HullStudio_v0.4_Example.json'))));
fixtures.TUMBLE=cp(base);let f=fixtures.TUMBLE.frames.find(f=>f.x===16.75)||fixtures.TUMBLE.frames[2];fixtures.TUMBLE.profiles[f.id]={points:[{t:0,offset:0,seg:'curve'},{t:.5,offset:1,seg:'curve'},{t:1,offset:0,seg:'curve'}]};
fixtures.PINCH=cp(base);for(const k of ['cy','sy'])fixtures.PINCH.lines[k].push({id:'pinch_'+k,mode:'inches',at:12,v:0,seg:'curve',locked:false});old.refreshFrames(fixtures.PINCH);
fixtures.NO_STOCK=cp(base);fixtures.NO_STOCK.keel.start=40;
fixtures.FALLBACK=cp(base);fixtures.FALLBACK.lines.kz[0].seg='free';
fixtures.FRM=cp(base);for(const [i,x] of [15.11,15.14].entries())fixtures.FRM.lines.cz.push({id:'free_'+i,mode:'inches',at:x,v:old.model(base).c.cz.value(x),seg:'curve',locked:false});old.refreshFrames(fixtures.FRM);
fixtures.LOCK=cp(base);fixtures.LOCK.lines.kz[0].locked=true;
fixtures.STOCK=cp(base);Object.assign(fixtures.STOCK.keel,{width:.4,frameThickness:.1875,fitAllowance:.025});
fixtures.INVALID_JOINT=cp(base);fixtures.INVALID_JOINT.keel.slotDepth=.99;
for(const [L,mode] of [[36.125,'bounded'],[52.875,'smooth'],[72,'legacy']]){let doc=cp(old.buildBase({...old.DEFAULT,length:L}));doc.interpolation=mode;fixtures['L'+L]=doc;}
const fixturePath=path.join(root,'fixtures','equivalence-fixtures.json');
// Commit exact original-generated IDs as immutable input after first run.
let data=fixtures;if(fs.existsSync(fixturePath))data=JSON.parse(fs.readFileSync(fixturePath));else fs.writeFileSync(fixturePath,JSON.stringify(fixtures,null,2)+'\n');
function csv(api,doc,m,fn){try{return {text:api[fn](doc,m)}}catch(e){return {error:e.message}}}
for(const [name,doc] of Object.entries(data)){
 let aDoc=cp(doc),bDoc=cp(doc),a=old.model(aDoc),b=modern.model(bDoc);
 assert.equal(plain(aDoc),plain(doc));assert.equal(plain(bDoc),plain(doc));
 const select=m=>Object.fromEntries(Object.entries(m).filter(([k])=>!['section','half','full','cap','side','bottom','member','extrema'].includes(k)));
 eq(select(a),select(b),name);
 const xs=[...new Set([...Array.from({length:1001},(_,i)=>doc.length*i/1000),0,doc.length,...doc.frames.map(f=>f.x),...old.KEYS.flatMap(k=>[...a.c[k].points.map(p=>p.x),a.extrema(k).min.x,a.extrema(k).max.x])])];
 for(const x of xs){let q=a.section(x),r=b.section(x);eq(q,r,'section');
  for(const k of old.KEYS){eq(a.c[k].value(x),b.c[k].value(x),'curve');eq(a.c[k].poly(x),b.c[k].poly(x),'poly')}
  for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1]){eq(a.side(q,t),b.side(r,t),'side');eq(a.bottom(q,t),b.bottom(r,t),'bottom')}
  eq(a.half(x),b.half(x),'half');eq(a.full(x),b.full(x),'full');
  if(a.construction.stock){eq(a.construction.stock.top(x),b.construction.stock.top(x),'top');eq(a.construction.stock.bottom(x),b.construction.stock.bottom(x),'bottom-stock')}
  for(const mem of a.members)eq(a.member(q,mem),b.member(r,mem),'member');
 }
 for(const k of old.KEYS)eq(a.extrema(k),b.extrema(k),'extrema');
 for(const x of [0,doc.length,...doc.frames.map(f=>f.x)])eq(a.cap(x),b.cap(x),'cap');
 eq(old.physical3D(a),modern.physical3D(b),'physical');
 for(const fn of ['skeletonCSV','jointCSV'])assert.deepEqual(csv(old,aDoc,a,fn),csv(modern,bDoc,b,fn));
 console.log('PASS | '+name+' | '+xs.length+' X locations, curves/coefficients, section, members, joints, projection and CSV');
}
const b=data.J48,m=modern.model(b),c=m.construction;
const slot=c.slots.find(s=>s.x===33.5);assert(slot);assert(Math.abs(slot.fairResidual-.0159549)<1e-6);
assert.equal(modern.model(data.PINCH).errors.length,0);
assert.deepEqual([modern.model(data.PINCH).section(12).cy,modern.model(data.PINCH).section(12).sy],[0,0]);
assert.equal(modern.physical3D(modern.model(data.NO_STOCK)).length,0);
assert(modern.model(data.FALLBACK).construction.warnings.some(s=>s.includes('70%')));
assert(data.FRM.frames.some(f=>f.x===15)&&data.FRM.frames.some(f=>f.x===15.25));
const lockDoc=cp(data.LOCK),lf=lockDoc.frames.find(f=>f.x===33.5);
assert(lf);const rule=lockDoc.lines.kz[1];rule.mode='frame';rule.at=lf.id;
const before=modern.model(lockDoc).c.kz.segs[0].u;
const edit={kz:rule.v+.05},oldLock=old.applyStation4(cp(lockDoc),lf.id,edit),newLock=modern.applyStation4(cp(lockDoc),lf.id,edit);
eq(oldLock,newLock,'LOCK station transaction');
const after=modern.model(newLock).c.kz.segs[0].u;assert.notEqual(before,after);
const tm=modern.model(data.TUMBLE),anchor=Object.keys(data.TUMBLE.profiles)[0],tx=data.TUMBLE.frames.find(f=>f.id===anchor).x,tq=tm.section(tx),ty=tm.side(tq,.5)[1];assert(ty>Math.max(tq.cy,tq.sy));console.log('REPRODUCED | TUMBLE half breadth '+ty+' exceeds sheer '+tq.sy+' and chine '+tq.cy);
const dip=[{x:0,v:-1.75,seg:'straight'},{x:24.7,v:-2.4083,seg:'curve'},{x:35.28,v:2,seg:'curve'},{x:36,v:4.27,seg:'curve'}];
for(const fn of ['spline','boundedCurve']){const u=old.curveExtrema(old[fn](cp(dip))),v=modern.curveExtrema(modern[fn](cp(dip)));eq(u,v,'DIP36');console.log('REPRODUCED | DIP36 '+fn+' min '+v.min.v+' at '+v.min.x)}
console.log('REPRODUCED | PINCH accepted; NO-STOCK physical paths absent; FRM free knots add 15/15.25; FALLBACK warning; default fair residual '+slot.fairResidual+'; locked outgoing straight slope can change on endpoint mutation '+before+' → '+after);
console.log('PASS | G-00 | '+Object.keys(data).length+' fixtures, '+comparisons+' scalar comparisons; max absolute delta '+maxDiff+' in respective units; matching nonfinite legacy values '+nonfinite);
