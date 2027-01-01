// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames } = require('./layout.cjs');
const { defaultKeel, validateKeel, construction4 } = require('./construction.cjs');
const { model } = require('./model.cjs');

function buildBase(p){
 const L=p.length;
 const m=Object.assign({},p);
 let d={version:2,length:L,spacing:p.spacing,frameMode:'auto',targetCount:Math.max(1,Math.ceil(L/p.spacing)-1),sideCurve:p.sideCurve,params:m,frames:[],lines:{}};
 let stem={role:'stem',mode:'fraction',at:p.chineEndX,v:p.chineEnd};
 let bow={role:'bow',mode:'fraction',at:1,v:p.bowSheer};
 d.lines.kz=[point(0,p.keelAft,'straight',{role:'aft'}),point(p.keelRun,p.keelAft-p.keelRise,'curve'),point(stem.at,stem.v,'curve',stem),point(1,bow.v,'curve',bow)];
 d.lines.cz=[point(0,p.chineAft,'straight',{role:'aft'}),point(Math.min(.65,p.chineEndX-.08),p.chineMid,'curve'),point(stem.at,stem.v,'curve',stem)];
 d.lines.sz=[point(0,p.aftSheer,'straight',{role:'aft'}),point(1,p.bowSheer,'curve',bow)];
 d.lines.cy=[point(0,p.chineTransom/2,'curve',{role:'aft'}),...(p.chinePeak===0?[]:[point(p.chinePeak,p.chineBeam/2,'curve',{role:'peak'})]),point(stem.at,0,'curve',{...stem,v:0})];
 d.lines.sy=[point(0,p.sheerTransom/2,'curve',{role:'aft'}),...(p.sheerPeak===0?[]:[point(p.sheerPeak,p.sheerBeam/2,'curve',{role:'peak'})]),point(1,0,'curve',{...bow,v:0})];
 seed3(d);seed4(d);d.interpolation="bounded";distribute(d,'auto',p.spacing);return d;
}
function seed3(d,legacy=false){
 d.version=3;d.hullType='monohull';d.interpolation=legacy?'legacy':'smooth';d.bowDepth=0;
 d.maxSpan=clamp(d.spacing||6,4,8);d.plankWidth=4;d.profiles={};d.showMembers=true;
 return d;
}
function seed4(d){d.version=4;d.keel=defaultKeel();d.showTheory=true;d.showConstruction=true;return d}
function validateProfile(pr){if(!pr||!Array.isArray(pr.points)||pr.points.length<2||pr.points.length>14)throw Error('Use 2–14 profile points.');
 const a=pr.points;
 if(a[0].t!==0||a.at(-1).t!==1||a[0].offset!==0||a.at(-1).offset!==0||a.some((p,i)=>!finite(p.t)||!finite(p.offset)||Math.abs(p.offset)>12||p.t<0||p.t>1||!['straight','curve'].includes(p.seg)||(i&&p.t-a[i-1].t<.001)))throw Error('Profile points must be ordered, with fixed zero-offset endpoints and unique interior heights.');
 return pr;
}
function profilePreset(q,type){
 if(type==='straight')return {points:[{t:0,offset:0,seg:'straight'},{t:1,offset:0,seg:'straight'}]};
 let sign=type==='tumblehome'?1:-1,amount=Math.min(.5,Math.max(0,Math.max(q.cy,q.sy)*.22));
 return {points:[{t:0,offset:0,seg:'curve'},{t:.5,offset:sign*amount,seg:'curve'},{t:1,offset:0,seg:'curve'}]};
}
function checkDoc(obj,approveMigration=false){
 if(![2,3,4].includes(obj.version))throw Error('Not a v0.2/v0.3/v0.4 project.');if(!finite(obj.length)||obj.length<30||obj.length>72||!Array.isArray(obj.frames)||obj.frames.length>200||!finite(obj.sideCurve)||obj.sideCurve<0||obj.sideCurve>1)throw Error('Invalid hull length, frame list or curvature.');
 const idok=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,32}$/.test(x);
 let fs=new Set();for(let f of obj.frames){if(!idok(f.id)||['T','B'].includes(f.id)||fs.has(f.id)||!finite(f.x)||f.x<=0||f.x>=obj.length)throw Error('Invalid frame.');fs.add(f.id)}
 for(let k of KEYS){let a=obj.lines?.[k];if(!Array.isArray(a)||a.length<2||a.length>150)throw Error('Invalid curve '+k);let s=new Set();for(let p of a){if(!idok(p.id)||s.has(p.id)||!finite(p.v)||!['fraction','inches','frame'].includes(p.mode)||!['straight','curve','up','down','free'].includes(p.seg)||typeof p.locked!=='boolean'||(p.mode==='frame'?!fs.has(p.at):!finite(p.at)))throw Error('Invalid curve point '+k);s.add(p.id)}}
 for(let [k,roles] of Object.entries({kz:['aft','stem','bow'],cz:['aft','stem'],sz:['aft','bow'],cy:['aft','stem'],sy:['aft','bow']}))for(let role of roles)if(obj.lines[k].filter(p=>p.role===role).length!==1)throw Error('Missing or duplicate endpoint '+k+' '+role);
 if(obj.version===2)seed3(obj,true);
 if(obj.hullType!=='monohull'||!['smooth','legacy','bounded'].includes(obj.interpolation)||!finite(obj.bowDepth)||obj.bowDepth<0||obj.bowDepth>20||!finite(obj.maxSpan)||obj.maxSpan<4||obj.maxSpan>8||!finite(obj.plankWidth)||obj.plankWidth<1||obj.plankWidth>4||!obj.profiles||typeof obj.profiles!=='object'||Array.isArray(obj.profiles)||!['auto','spacing','count'].includes(obj.frameMode)||!finite(obj.targetCount)||typeof obj.showMembers!=='boolean'||obj.targetCount<1||obj.targetCount>200)throw Error('Invalid v0.3 settings.');
 for(let [id,pr] of Object.entries(obj.profiles)){if(!fs.has(id)&&!['T','B'].includes(id))throw Error('Missing section anchor.');validateProfile(pr);}
 for(let i=1,a=sortedFrames(obj);i<a.length;i++)if(a[i].x-a[i-1].x<EPS)throw Error('Duplicate frame station.');
 if(obj.version!==4){let plan=migrationPlan(obj);if(plan.length&&!approveMigration)throw Error('Migration needs approval: '+plan.map(p=>p.name+' '+fmt(p.from,3)+' → '+fmt(p.to,2)).join('; '));applyMigration(obj,plan);seed4(obj);refreshFrames(obj);let m=model(obj);if(m.errors.length)throw Error('Migrated geometry invalid: '+m.errors.join(' '));}else{if(!obj.keel)obj.keel=defaultKeel();if(obj.showTheory===undefined)obj.showTheory=true;if(obj.showConstruction===undefined)obj.showConstruction=true;if(typeof obj.showTheory!=='boolean'||typeof obj.showConstruction!=='boolean')throw Error('Invalid 3D visibility settings.');validateKeel(obj.keel);if(obj.frames.some(f=>!onGrid(f.x)))throw Error('v0.4 stations must lie on the ¼″ grid.');refreshFrames(obj)}
 return obj;
}

module.exports = { buildBase, seed3, seed4, validateProfile, profilePreset, checkDoc };
