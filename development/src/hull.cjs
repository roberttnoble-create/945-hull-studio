// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { legacyCurve, spline, curveAccess, boundedCurve, smoothCurve, roots, polyValues, curveExtrema, differenceMin } = require('./curves.cjs');

// Per-station profile offsets from the straight chine–sheer chord, indexed by normalized Z.
function profileCurve(pr){return spline(pr.points.map(p=>({x:p.t,v:p.offset,seg:p.seg})))}
function profileStations(d){return Object.entries(d.profiles).map(([id,p])=>({id,x:id==='T'?0:id==='B'?d.length:d.frames.find(f=>f.id===id)?.x,curve:profileCurve(p)})).filter(p=>finite(p.x)).sort((a,b)=>a.x-b.x)}
function sectionProfile(d,q,anchors,t){
 const legacy=x=>-d.sideCurve*t*(1-t)*(x.sy-x.cy);
 const arr=[...anchors];if(!arr.length)return legacy(q);
 // Virtual ends use inherited legacy shape unless explicitly edited. At a point bow the offset fades to zero.
 const a=arr[0],b=arr.at(-1);
 if(a.x>EPS)arr.unshift({x:0,virtual:true});
 if(b.x<d.length-EPS)arr.push({x:d.length,virtual:true});
 let i=arr.findIndex(a=>a.x>=q.x-EPS);
 if(i===0)return arr[0].virtual?legacy(q):arr[0].curve.value(t);
 if(i<0)i=arr.length-1;
 let p=arr[i-1],r=arr[i],u=clamp((q.x-p.x)/(r.x-p.x),0,1),w=u*u*(3-2*u);
 const val=k=>k.virtual?legacy(q):k.curve.value(t);
 return (1-w)*val(p)+w*val(r);
}
function model3(d,preview=false){
 const c=Object.fromEntries(KEYS.map(k=>[k,smoothCurve(d,k)])),errors=[],warns=[],end=c.cz.points.at(-1).x;if(KEYS.some(k=>c[k].points.some(p=>Math.abs(p.v)>100)))throw Error('Control dimensions outside ±100″ evaluation range.');
 for(let k of KEYS){let p=c[k].points,role=k==='cz'||k==='cy'?'stem':'bow';if(p[0].role!=='aft'||p.at(-1).role!==role)throw Error(NAMES[k]+': point outside endpoints.')}
 if(Math.abs(c.cy.points.at(-1).x-end)>EPS||Math.abs(c.kz.points.find(p=>p.role==='stem').x-end)>EPS)throw Error('Linked chine/stem positions disagree.');
 if(Math.abs(c.cz.value(end)-c.kz.value(end))>EPS||Math.abs(c.cy.value(end))>EPS)errors.push('Chine must meet stem on centerline.');
 const bowW=c.sy.value(d.length),depth=c.sz.value(d.length)-c.kz.value(d.length);
 if(Math.abs(depth-d.bowDepth)>EPS||bowW<0||depth<0||(bowW<=EPS&&depth>EPS))errors.push('Bow width/depth closure inconsistent.');
 if(bowW>EPS&&depth<EPS)warns.push('Nonzero bow width has a collapsed terminal section; add termination depth for a finite cap.');
 for(let k of ['cy','sy']){let e=curveExtrema(c[k]);if(e.min.v<-EPS)errors.push(NAMES[k]+' goes negative by '+fmt(-e.min.v,3)+'″.');let peak=c[k].points.find(p=>p.role==='peak');if(peak&&e.max.v>peak.v+.001)warns.push(NAMES[k]+': actual spline maximum exceeds designated peak by '+fmt(2*(e.max.v-peak.v),3)+'″ full beam.')}
 let v=differenceMin(c.cz,c.kz,end);if(v<-EPS)errors.push('Chine below keel by '+fmt(-v,4)+'″ (analytical cubic extrema).');
 v=differenceMin(c.sz,c.cz,end);if(v<-EPS)errors.push('Chine above sheer by '+fmt(-v,4)+'″ (analytical cubic extrema).');
 v=differenceMin(c.sz,c.kz,d.length);if(v<-EPS)errors.push('Sheer below keel by '+fmt(-v,4)+'″ (analytical cubic extrema).');
 for(let k of KEYS)for(let i=1;i<c[k].segs.length;i++){let a=c[k].segs[i-1],b=c[k].segs[i];if(Math.abs(a.v-b.u)>.00001)warns.push(NAMES[k]+': tangent break at X '+fmt(b.p.x)+'″ (straight conflict or legacy limiter).')}
 let anchors=profileStations(d);
 function section(x){let kz=c.kz.value(x),cz=x>=end?kz:c.cz.value(x),sz=c.sz.value(x),cy=x>=end?0:c.cy.value(x),sy=c.sy.value(x);return {x,kz,cz,sz,cy,sy,ang:cy>EPS?Math.atan2(cz-kz,cy)*180/Math.PI:null}}
 function side(q,t){return [q.x,q.cy+(q.sy-q.cy)*t+sectionProfile(d,q,anchors,t),q.cz+(q.sz-q.cz)*t]}
 function bottom(q,t){return [q.x,q.cy*t,q.kz+(q.cz-q.kz)*t]}
 let levels=[...new Set([0,1,...Object.values(d.profiles).flatMap(p=>p.points.map(p=>p.t))])].sort((a,b)=>a-b);
 let ts=[...new Set([...Array.from({length:25},(_,i)=>i/24),...levels])].sort((a,b)=>a-b);
 function half(x){let q=section(x);return [bottom(q,0),...ts.map(t=>side(q,t))]}
 function full(x){let a=half(x);return [...a.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...a]}
 function cap(x){let a=full(x);return [...a,a[0].slice()]}
 let xs=[...new Set([...Array.from({length:preview?101:801},(_,i)=>d.length*i/(preview?100:800)),...pivotXs(d),...d.frames.map(f=>f.x),end])].sort((a,b)=>a-b);
 let worstY=0,collapse=false,profileTip=false;
 // At each X profile is piecewise cubic in t. Check all extrema (across union of transverse knot intervals).
 for(let x of xs){let q=section(x);if(x<d.length-EPS&&q.sz-q.cz<EPS&&q.sy>EPS)collapse=true;
   const ys=levels.map(t=>side(q,t)[1]);
   for(let j=0;j<levels.length-1;j++){
    let a=levels[j],h=levels[j+1]-a,y0=ys[j],y1=side(q,a+h/3)[1],y2=side(q,a+2*h/3)[1],y3=ys[j+1];
    // Cubic in normalized interval u, reconstructed from four exact evaluations.
    let p=[y0,(-11*y0+18*y1-9*y2+2*y3)/2,(18*y0-45*y1+36*y2-9*y3)/2,(-9*y0+27*y1-27*y2+9*y3)/2];
    worstY=Math.min(worstY,...polyValues(p,1));
   }
   if(x>=d.length-EPS&&bowW<=EPS&&ts.some(t=>Math.abs(side(q,t)[1])>EPS))profileTip=true;
 }
 if(worstY<-EPS)errors.push('Transverse profile crosses centerline by '+fmt(-worstY,4)+'″ (sampled X, analytic transverse cubic).');
 if(collapse)errors.push('Degenerate topside height inside hull.');
 if(profileTip)errors.push('Point bow profile must converge to centerline.');
 let gaps=[0,...sortedFrames(d).map(f=>f.x),d.length].map((x,i,a)=>i?x-a[i-1]:0).slice(1);
 if(gaps.some(g=>g>d.maxSpan+.0001))errors.push('Unsupported frame bay exceeds maximum span.');
 if(gaps.some(g=>g<4-EPS))warns.push('Some pivot bays are under 4″; retained to preserve geometry rather than merge pivots.');
 if(d.frameMode==='count'&&d.frames.length>d.targetCount)warns.push('Frame count increased to honor pivots and maximum unsupported span.');
 // Sample actual arc lengths at dense X and include every section pivot. Derive global paths at constant t.
 function arc(q,a,b){let length=0,prev=side(q,a);for(let i=1;i<=32;i++){let v=side(q,a+(b-a)*i/32);length+=Math.hypot(v[1]-prev[1],v[2]-prev[2]);prev=v}return length}
 const stations=xs.map(section);let paths=[0],panelWidths=[],bottomMax=0;
 for(let q of stations)bottomMax=Math.max(bottomMax,Math.hypot(q.cy,q.cz-q.kz));
 // Recursively split normalized intervals until all sampled sections comply, allowing modest numerical reserve.
 const limit=d.plankWidth*.999;
 function split(a,b,depth=0){let w=Math.max(...stations.map(q=>arc(q,a,b)));if(w>limit&&depth<10){let mid=(a+b)/2;split(a,mid,depth+1);split(mid,b,depth+1)}else{paths.push(b);panelWidths.push(w);if(w>d.plankWidth+EPS)errors.push('Could not subdivide topside to plank width.')}}
 // Avoid extreme pathological computation; invalid input is held, never silently corrected.
 if(stations.some(q=>Math.max(Math.abs(q.sy),Math.abs(q.cy),Math.abs(q.sz),Math.abs(q.kz))>100)||levels.length>40)throw Error('Geometry exceeds supported evaluation range.');
 for(let i=1;i<levels.length;i++)split(levels[i-1],levels[i]);
 let bottomN=Math.max(2,Math.ceil(bottomMax/limit));if(bottomN>100)throw Error('Too many required bottom stringers.');
 let members=[{kind:'keel',t:0,side:'bottom',label:'Keel'}];
 for(let i=1;i<bottomN;i++)members.push({kind:'support',t:i/bottomN,side:'bottom',label:'Bottom stringer '+i});
 for(let t of paths){let kind=t===0?'chine':t===1?'sheer':levels.includes(t)?'pivot':'support';members.push({kind,t,side:'top',label:kind==='chine'?'Chine':kind==='sheer'?'Sheer rail':(kind==='pivot'?'Pivot stringer ':'Topside stringer ')+fmt(t*100,1)+'%'})}
 function member(q,m){return m.side==='bottom'?bottom(q,m.t):side(q,m.t)}
 return {c,section,half,full,cap,side,bottom,end,errors,warns,gaps,anchors,levels,ts,members,member,panelWidths,bottomWidth:bottomMax/bottomN,extrema:k=>curveExtrema(c[k]),xs};
}

module.exports = { profileCurve, profileStations, sectionProfile, model3 };
