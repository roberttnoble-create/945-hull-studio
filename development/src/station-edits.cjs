// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames } = require('./layout.cjs');
const { model } = require('./model.cjs');

// The station transaction edits a cloned document and commits only after full geometry validation.
function stationCoord(doc,id){if(id==='T')return 0;if(id==='B')return doc.length;let f=doc.frames.find(f=>f.id===id);if(!f)throw Error('Station no longer exists.');return f.x}
function stationPoint(doc,k,x){return doc.lines[k].find(p=>Math.abs(resolveX(doc,p)-x)<EPS)}
function lockedFor(doc,p){if(!p)return false;return p.locked||(['stem','bow'].includes(p.role)&&KEYS.some(k=>doc.lines[k].some(q=>q.role===p.role&&q.locked)))}
function stationConstraint(doc,m,id,k){
 let x=stationCoord(doc,id),p=stationPoint(doc,k,x);
 if(id==='B'){if(k==='cz'||k==='cy')return 'Chine is terminated; follows stem';if(lockedFor(doc,doc.lines.kz.find(p=>p.role==='bow')))return 'Linked bow locked';return ''}
 if(x>=m.end-EPS&&(k==='cz'||k==='cy'))return Math.abs(x-m.end)<EPS&&k==='cz'&&!lockedFor(doc,p)?'':'Chine terminated; follows stem';
 if(lockedFor(doc,p))return 'Locked control';
 if(!p&&x>0&&x<doc.length){let prev=m.c[k].points.filter(p=>p.x<x).at(-1);if(prev?.locked)return 'Locked outgoing segment'}
 return ''
}
function applyStation4(doc,id,edits){
 let m=model(doc),x=stationCoord(doc,id),q=m.section(x),f=clone(doc),newV={...q};
 for(let [k,v] of Object.entries(edits)){if(!KEYS.includes(k)||!finite(v)||(k.endsWith('y')&&v<0))throw Error('Invalid '+NAMES[k]+' value.');let why=stationConstraint(doc,m,id,k);if(why)throw Error(NAMES[k]+': '+why);newV[k]=v}
 let changed=k=>Object.hasOwn(edits,k);
 function set(k,v){let p=stationPoint(f,k,x);if(p){if(lockedFor(f,p))throw Error(NAMES[k]+' is locked.');p.v=v;return}
  if(id==='T'||id==='B')throw Error('Missing endpoint control.');let prev=m.c[k].points.filter(p=>p.x<x).at(-1);if(!prev||prev.locked)throw Error(NAMES[k]+': locked or unavailable segment.');f.lines[k].push(point(0,v,prev.seg,{mode:'frame',at:id}));}
 if(id==='B'){
  let kz=newV.kz,sz=newV.sz,sy=newV.sy;
  if(sy<=EPS){if(changed('kz')&&!changed('sz'))sz=kz;else if(changed('sz')&&!changed('kz'))kz=sz;if(Math.abs(sz-kz)>EPS)throw Error('Point bow requires equal keel and sheer elevations. Set a positive bow width to separate them.')}
  if(sz<kz-EPS||sz-kz>20+EPS)throw Error('Bow depth must be 0–20″.');if(changed('kz')||changed('sz')||changed('sy')){set('kz',kz);set('sz',sz);set('sy',sy);f.bowDepth=sz-kz}
 }else if(Math.abs(x-m.end)<EPS){
  if(changed('kz')&&changed('cz')&&Math.abs(newV.kz-newV.cz)>EPS)throw Error('Keel and chine must meet at the stem; enter the same Z for both.');
  if(changed('kz')||changed('cz')){let z=changed('kz')?newV.kz:newV.cz;set('kz',z);set('cz',z)}
  for(let k of ['sz','sy'])if(changed(k))set(k,newV[k])
 }else for(let k of KEYS)if(changed(k))set(k,newV[k]);
 refreshFrames(f);let result=model(f);if(result.errors.length)throw Error('Edit rejected: '+result.errors.join(' '));return f
}

module.exports = { stationCoord, stationPoint, lockedFor, stationConstraint, applyStation4 };
