// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');

function activeFrame(d,id){return pivotFrame(d,id)}
function distribute(d,mode,value){return distribute3(d,mode,value)}
// Physical grid: measured from transom; free curve coordinates are not changed.
const GRID=.25;
function snapX(x){return Math.round(x/GRID)*GRID}
function onGrid(x){return finite(x)&&Math.abs(x-snapX(x))<EPS}
function nearGrid(d,x){const last=Math.ceil(d.length/GRID-EPS)-1;return clamp(Math.round(x/GRID),1,last)*GRID}
function physicalX(d,raw,except=null){if(raw===''||!finite(Number(raw)))throw Error('Enter a numeric station position.');let v=Number(raw);if(v<=0||v>=d.length)throw Error('Station must be inside the hull.');let x=snapX(v);if(x<=0||x>=d.length||d.frames.some(f=>f.id!==except&&Math.abs(f.x-x)<EPS))throw Error('Snapped station '+fmt(x,2)+'″ is outside the hull or already occupied.');return x}
function frameBound(d,id){return KEYS.some(k=>d.lines[k].some(p=>p.mode==='frame'&&p.at===id))}
function protectedFrame(d,f){return frameBound(d,f.id)||!!d.profiles?.[f.id]||!!f.manual}
function pivotFrame(d,id){let f=d.frames.find(f=>f.id===id);return !!f&&(frameBound(d,id)||!!d.profiles?.[id]||pivotXs(d).some(x=>Math.abs(x-f.x)<EPS))}
function migrationPlan(d){let req=sortedFrames(d).filter(f=>protectedFrame(d,f)),plan=[];for(let f of req){let to=nearGrid(d,f.x);if(Math.abs(to-f.x)>EPS){if(KEYS.some(k=>d.lines[k].some(p=>p.mode==='frame'&&p.at===f.id&&(p.locked||(['stem','bow'].includes(p.role)&&KEYS.some(j=>d.lines[j].some(q=>q.role===p.role&&q.locked)))))))throw Error('A locked frame-bound control at '+fmt(f.x,3)+'″ is off grid. Unlock or reposition it in the previous release before migration.');plan.push({id:f.id,name:frameName(d,f.id),from:f.x,to})}}
 let used=new Set();for(let f of req){let x=plan.find(p=>p.id===f.id)?.to??f.x;if(used.has(x))throw Error('Two anchored stations snap to '+fmt(x,2)+'″. Resolve their positions in v0.3 before migration.');used.add(x)}return plan}
function applyMigration(d,plan){for(let p of plan)d.frames.find(f=>f.id===p.id).x=p.to;d.frames=d.frames.filter(f=>protectedFrame(d,f));}
function requiredFrames(d){
 let old=sortedFrames(d),r=[];function add(f){if(!r.some(q=>Math.abs(q.x-f.x)<EPS))r.push(f)}
 for(let f of old)if(protectedFrame(d,f)){if(!onGrid(f.x)||f.x<=0||f.x>=d.length)throw Error('Required frame is off grid or outside hull: '+fmt(f.x,3)+'″.');if(r.some(q=>q.x===f.x))throw Error('Duplicate required station.');add(f)}
 for(let x of pivotXs(d)){let sx=nearGrid(d,x);if(!r.some(f=>f.x===sx))add(old.find(f=>f.x===sx)||{id:uid(),x:sx})}
 return r.sort((a,b)=>a.x-b.x)
}
function distribute3(d,mode,value){
 if(!d.profiles)d.profiles={};let L=d.length,old=sortedFrames(d),required=requiredFrames(d),positions=[...required],max=mode==='auto'?clamp(Math.round(L/8*2)/2,4,8):mode==='spacing'?clamp(value,4,8):d.maxSpan||6;
 if(!finite(max)||max<GRID)throw Error('Maximum bay spacing is infeasible.');
 let bounds=[0,...required.map(f=>f.x),L],create=x=>old.find(f=>f.x===x)||{id:uid(),x};
 for(let i=1;i<bounds.length;i++){let a=bounds[i-1],b=bounds[i];while(b-a>max+EPS){let n=Math.ceil((b-a-EPS)/max),x=Math.min(snapX(a+(b-a)/n),Math.floor((a+max+EPS)/GRID)*GRID);if(x<=a||x>=b)throw Error('Cannot distribute this bay on the quarter-inch grid.');positions.push(create(x));a=x}}
 if(mode==='count'){let target=Math.round(value);if(!finite(target)||target<1||target>200)throw Error('Invalid minimum frame count.');while(positions.length<target){let a=[0,...positions.map(f=>f.x).sort((x,y)=>x-y),L],choices=[];for(let i=1;i<a.length;i++){let x=snapX((a[i]+a[i-1])/2);if(x>a[i-1]&&x<a[i])choices.push({x,w:a[i]-a[i-1]})}choices.sort((a,b)=>b.w-a.w);if(!choices.length)throw Error('Requested count exceeds available quarter-inch stations.');positions.push(create(choices[0].x))}d.targetCount=target}
 if(positions.length>200)throw Error('More than 200 physical frames required.');d.maxSpan=max;d.spacing=max;d.frameMode=mode;d.frames=positions.sort((a,b)=>a.x-b.x);return d.frames
}
function refreshFrames(d){return distribute3(d,d.frameMode,d.frameMode==='count'?d.targetCount:d.maxSpan)}

module.exports = { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames };
