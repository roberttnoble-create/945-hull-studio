// Drawing adapters; model and current UI context supplied by controller.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames } = require('./layout.cjs');
const { physical3D } = require('./projection.cjs');
const { $, esc, opts, num, field } = require('./dom.cjs');
const { memberColor, WOOD, FRAMEWOOD, rectPath, constructionStatus, path, line, textAt } = require('./drawing.cjs');

function createViews(ctx){
function drawSection(m){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;

 const q=m.section(stationX()),a=m.half(q.x),b=[...a.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...a],W=720,H=330;
 let maxY=Math.max(.25,...b.map(v=>Math.abs(v[1]))),minZ=Math.min(0,...b.map(v=>v[2])),maxZ=Math.max(0,...b.map(v=>v[2])),scale=Math.min((W-70)/(2*maxY),(H-65)/(maxZ-minZ||1)),P=([,y,z])=>[W/2+y*scale,H/2+((maxZ+minZ)/2-z)*scale];
 let [cx,cy]=P([0,0,0]),out=line(cx,15,cx,H-15,'datum')+line(20,cy,W-20,cy,'datum')+textAt(24,cy-5,'DWL')+'<path d="'+path(b,P)+(selectedFrame==='T'||selectedFrame==='B'?' Z':'')+'" fill="none" stroke="#203748" stroke-width="2.2"/>';
 if(q.sz-q.cz>EPS)for(let mem of m.members){let v=m.member(q,mem);for(let sign of mem.kind==='keel'?[1]:[-1,1]){let [x,y]=P([v[0],sign*v[1],v[2]]);out+='<circle cx="'+x+'" cy="'+y+'" r="'+(mem.kind==='pivot'?5:4)+'" fill="'+memberColor(mem)+'" stroke="#fff" stroke-width="1"><title>'+esc(mem.label)+' · Y '+fmt(v[1])+'″ · Z '+fmt(v[2])+'″</title></circle>'}}
 let pr=d.profiles[selectedFrame];if(pr&&q.sz>q.cz)for(let p of pr.points.slice(1,-1)){let [x,y]=P(m.side(q,p.t));out+='<text x="'+(x+9)+'" y="'+(y-7)+'" class="axisText">'+fmt(p.t*100,0)+'%</text>'}
 $('sectionView').innerHTML=out;$('sectionLabel').textContent=frameName(d,selectedFrame)+' · X '+fmt(q.x)+'″ · '+(selectedFrame==='T'?'closed transom':selectedFrame==='B'?'bow termination':activeFrame(d,selectedFrame)?'geometry pivot':'support');
 $('memberSummary').textContent='Red: pivot stringers · green: intermediate stringers · blue: sheer · gold: chine · navy: keel. Maximum sampled strip width: bottom '+fmt(m.bottomWidth,3)+'″, topside '+fmt(Math.max(...m.panelWidths),3)+'″. '+(m.errors.length?'Geometry conflict: reference only.':'Section outline is not a cut template.');
}

function drawConstruction(m){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;

 let c=m?.construction;
 $('constructionStatus').innerHTML=constructionStatus(c);$('constructionStatus').className='status '+(!c||c.errors.length?'error':'warn');
 let blank=(id,why)=>$(id).innerHTML=textAt(20,32,why);
 $('jointRows').innerHTML='';$('jointSummary').textContent='';if(!c?.stock){for(let id of ['keelView','jointView','slotView'])blank(id,'Keel construction unavailable.');return}
 $('jointRows').innerHTML=c.rows.map(r=>{let t=r.slot,vals=[fmt(r.x,2),t?fmt(t.left,3):'—',t?fmt(t.right,3):'—',t?fmt(t.floor,3):'—',t?fmt(t.rawResidual,3):'—',t?fmt(t.fairResidual,3):'—',r.errors.length?'Invalid':!r.eligible?'Stem deferred':r.warnings.length?'Advisory':'Reference'];return '<tr data-frame="'+esc(r.id)+'" class="'+(r.id===selectedFrame?'active':'')+'"><td>'+esc(r.name)+'</td>'+vals.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>'}).join('');$('jointRows').querySelectorAll('[data-frame]').forEach(r=>r.onclick=()=>selectFrame(r.dataset.frame));let s=c.stock,k=c.k,W=860,H=175,lo=Math.min(s.z0,s.z1),hi=Math.max(s.z0,s.z1)+k.height,scale=Math.min((W-80)/(s.end-s.start),(H-55)/(hi-lo)),X=x=>40+(x-s.start)*scale,Y=z=>H/2+(hi+lo)/2*scale-z*scale;
 let P=([x,z])=>[X(x),Y(z)],raw=[[s.start,s.top(s.start)],[s.end,s.top(s.end)],[s.end,s.bottom(s.end)],[s.start,s.bottom(s.start)]],out='<path d="'+path(c.outline.length?c.outline:raw,P)+' Z" fill="#e6c89d" stroke="'+WOOD+'" stroke-width="1.4"/>';
 for(let row of c.rows.filter(r=>r.slot)){let t=row.slot,Q=t.valid?WOOD:'#b54440';out+='<path d="'+path([[t.left,s.top(t.left)],[t.left,t.floor],[t.right,t.floor],[t.right,s.top(t.right)]],P)+'" fill="none" stroke="'+Q+'" stroke-width="1.3"/>';out+=line(X(row.x),14,X(row.x),H-23,row.id===selectedFrame?'frameLine selected':'frameLine');out+=textAt(X(row.x),12,row.name+' · '+fmt(row.x,2), 'text-anchor="middle"')}
 let theory=Array.from({length:101},(_,i)=>{let x=s.start+(s.end-s.start)*i/100;return [x,m.section(x).kz]});out+='<path d="'+path(theory,P)+'" fill="none" stroke="#397cb2" stroke-width="1.2" stroke-dasharray="4 3"/>';out+=textAt(40,H-8,'X '+fmt(s.start,2)+'″ to '+fmt(s.end,3)+'″ · equal X/Z scale · blue dashed = theoretical keel');$('keelView').innerHTML=out;
 let id=selectedFrame,r=c.rows.find(r=>r.id===id),x=stationX(),q=m.section(x),reference=m.full(x);
 let maxY=Math.max(.5,...reference.map(v=>Math.abs(v[1])),k.width/2),minZ=Math.min(q.kz,r?.slot?s.bottom(x):q.kz),maxZ=Math.max(q.sz,r?.slot?s.top(x):q.sz),sc=Math.min(640/(2*maxY),235/(maxZ-minZ||1)),P2=([,y,z])=>[360+y*sc,140+((maxZ+minZ)/2-z)*sc];
 out='<path d="'+path(reference,P2)+'" fill="none" stroke="#397cb2" stroke-width="1.5" stroke-dasharray="5 3"/>';
 if(r?.slot){let t=r.slot,y=k.width/2,box=[[x,-y,s.bottom(x)],[x,y,s.bottom(x)],[x,y,t.floor],[x,-y,t.floor]];
 out+='<path d="'+path(box,P2)+' Z" fill="#c99c65" stroke="'+WOOD+'"/>';
 let rawBox=[[x,-y,s.bottom(x)],[x,y,s.bottom(x)],[x,y,s.top(x)],[x,-y,s.top(x)]];
 out+='<path d="'+path(rawBox,P2)+' Z" fill="none" stroke="'+WOOD+'" stroke-dasharray="3 2"/>';
 if(r.full.length){out+='<path d="'+path(r.full,P2)+' Z" fill="#e1b875" fill-opacity=".28" stroke="'+FRAMEWOOD+'" stroke-width="2"/>';let p0=P2([x,-y,t.floor]),p1=P2([x,y,t.floor]);out+='<path d="M'+p0.join(' ')+' L'+p1.join(' ')+'" stroke="#a33b27" stroke-width="3"/>';out+=textAt(360,P2([x,0,t.floor])[1]+14,'Landing '+fmt(k.width,3)+'″ · floor Z '+fmt(t.floor,3)+'″','text-anchor="middle"')}
 out+=textAt(20,18,r.name+' @ X '+fmt(x,2)+'″ · '+(r.errors.length?'INVALID JOINT':'reference only'));out+=textAt(20,290,'Blue dashed: theoretical V · brown: raw keel/slot · amber: frame reference');
 $('jointSummary').textContent=[...r.errors,...r.warnings].join(' ')||'Landing aligned to slot floor; construction reference only.';
 // Magnified side detail of exact slot face and floor, with actual frame thickness within clearance.
 let ex=Math.max(.12,s.slotWidth),pad=Math.max(.25,ex),l=t.left-pad,h=t.right+pad,bot=Math.min(s.bottom(l),s.bottom(h)),up=Math.max(s.top(l),s.top(h)),sc3=Math.min(580/(h-l),140/(up-bot)),P3=([x,z])=>[360+(x-r.x)*sc3,100+(up+bot)/2*sc3-z*sc3];
 let poly=[[l,s.top(l)],[t.left,s.top(t.left)],[t.left,t.floor],[t.right,t.floor],[t.right,s.top(t.right)],[h,s.top(h)],[h,s.bottom(h)],[l,s.bottom(l)]];
 let dx=k.frameThickness/2,fr=[[x-dx,t.floor],[x+dx,t.floor],[x+dx,Math.max(s.top(x-dx),s.top(x+dx))+.12],[x-dx,Math.max(s.top(x-dx),s.top(x+dx))+.12]];
 $('slotView').innerHTML='<path d="'+path(poly,P3)+' Z" fill="#e6c89d" stroke="'+(t.valid?WOOD:'#b54440')+'"/><path d="'+path(fr,P3)+' Z" fill="#d5af76" fill-opacity=".65" stroke="#896138"/>'+textAt(16,15,'Slot '+fmt(s.slotWidth,3)+'″ · frame '+fmt(k.frameThickness,3)+'″ · center depth '+fmt(k.slotDepth,3)+'″')+textAt(16,193,'Min raw residual at slot faces '+fmt(t.rawResidual,3)+'″ · horizontal floor Z '+fmt(t.floor,3)+'″');
 }else{out+=textAt(18,20,'No modeled keel slot at this station.');$('jointSummary').textContent=r?.warnings.join(' ')||'Transom/bow endpoint joint deferred. Select an interior station within the defined keel.';blank('slotView','Select an eligible interior station for slot detail.')}
 $('jointView').innerHTML=out;
}

function drawLong(m,id){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;

 let svg=$(id),isPlan=id==='plan',ks=isPlan?['cy','sy']:['kz','cz','sz'],W=860,margin=45,sc=(W-2*margin)/d.length;
 let sample=[...new Set([...Array.from({length:201},(_,i)=>d.length*i/200),...pivotXs(d),...d.frames.map(f=>f.x)])].sort((a,b)=>a-b).map(x=>m.section(x));let zmin=Math.min(0,...sample.map(q=>q.kz),...sample.map(q=>q.cz),...sample.map(q=>q.sz)),zmax=Math.max(0,...sample.map(q=>q.sz),...sample.map(q=>q.cz),...sample.map(q=>q.kz));
 let bmax=Math.max(1,...sample.flatMap(q=>m.half(q.x).map(v=>Math.abs(v[1]))));let H=isPlan?Math.max(160,bmax*2*sc+65):Math.max(150,(zmax-zmin)*sc+72);let offset=isPlan?H/2:26+zmax*sc;if(drag?.id===id){H=drag.map.H;offset=drag.map.offset}let X=x=>margin+x*sc,Y=v=>offset-v*sc;
 svg.setAttribute('viewBox','0 0 '+W+' '+H);viewMaps[id]={X,Y,sc,offset,margin,H};
 let out='';let tick=d.length>60?10:5;for(let x=0;x<=d.length;x+=tick){out+=line(X(x),12,X(x),H-24,'gridline');out+=textAt(X(x),H-8,fmt(x,0),'text-anchor="middle"')}
 let lo=isPlan?-bmax:zmin,hi=isPlan?bmax:zmax;for(let y=Math.floor(lo);y<=Math.ceil(hi);y++){let py=Y(y);if(py<10||py>H-25)continue;out+=line(margin,py,W-margin,py,'gridline');if(y!==0&&Math.abs(y)%2===0)out+=textAt(margin-5,py+3,String(y),'text-anchor="end"')}
 for(let f of [{id:'T',x:0},...sortedFrames(d),{id:'B',x:d.length}]){let x=X(f.x),active=selectedFrame===f.id;out+=line(x,13,x,H-27,'frameLine'+(active?' selected':'')+(activeFrame(d,f.id)?' pivot':' support'));out+='<text data-frame="'+f.id+'" x="'+x+'" y="12" text-anchor="middle" class="axisText" style="cursor:pointer;fill:'+(active?'#137e87':'#667a8c')+'">'+frameName(d,f.id)+(activeFrame(d,f.id)?'•':'')+'</text>'}
 out+=line(margin,Y(0),W-margin,Y(0),'datum');out+=textAt(margin+4,Y(0)-5,isPlan?'CL':'DWL = 0');
 if(d.showMembers)for(let mem of m.members.filter(u=>u.kind==='support'||u.kind==='pivot'))for(let sign of isPlan?[1,-1]:[1])out+='<path fill="none" stroke="'+memberColor(mem)+'" stroke-opacity=".6" stroke-width="1.1" d="'+path(sample.map(q=>m.member(q,mem)),v=>[X(v[0]),Y(isPlan?sign*v[1]:v[2])])+'"/>';
 const vals=k=>sample.filter(q=>(k==='cz'||k==='cy')?q.x<m.end:true).map(q=>[q.x,q[k]]).concat((k==='cz'||k==='cy')?[[m.end,m.c[k].value(m.end)]]:[]);
 if(isPlan){let a=vals('sy'),b=[...a,...a.slice().reverse().map(v=>[v[0],-v[1]])];out+='<path d="'+path(b,([x,y])=>[X(x),Y(y)])+' Z" fill="#397cb2" fill-opacity=".045"/>'}else{
  let a=vals('sz'),b=vals('kz').reverse();out+='<path d="'+path([...a,...b],([x,y])=>[X(x),Y(y)])+' Z" fill="#397cb2" fill-opacity=".035"/>'}
 for(let k of ks){let a=vals(k);for(let sign of isPlan?[1,-1]:[1])out+='<path data-curve="'+k+'" class="curve '+(k===selectedKey?'sel':'')+'" d="'+path(a,([x,y])=>[X(x),Y(y*sign)])+'" stroke="'+COLORS[k]+'"/>';
  for(let p of m.c[k].points){let px=X(p.x),py=Y(p.v),active=selectedKey===k&&selectedPoint===p.id,attr=' data-k="'+k+'" data-p="'+p.id+'"';out+='<circle class="knot '+(active?'sel':'')+'"'+attr+' cx="'+px+'" cy="'+py+'" r="'+(active?5.5:4)+'" fill="'+COLORS[k]+'"/><circle class="hit"'+attr+' cx="'+px+'" cy="'+py+'" r="12"/>';if(p.locked)out+='<rect x="'+(px-3)+'" y="'+(py-3)+'" width="6" height="6" fill="#fff" pointer-events="none"/>'}
 }
 svg.innerHTML=out;
}
function stationRows(m){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;
const fs=[{id:'T',x:0},...sortedFrames(d),{id:'B',x:d.length}];$('stations').innerHTML=fs.map(f=>{let q=m.section(f.x);return '<tr data-frame="'+f.id+'" class="'+(f.id===selectedFrame?'active':'')+'"><td>'+frameName(d,f.id)+(activeFrame(d,f.id)?' • pivot':f.id==='T'?' · transom':f.id==='B'?' · bow':' · support')+'</td>'+[q.x,q.kz,q.cz,q.cy*2,q.sz,q.sy*2,q.ang].map((v,i)=>'<td>'+fmt(v,i===6?1:2)+(i===6&&finite(v)?'°':'')+'</td>').join('')+'</tr>'}).join('');$('stations').querySelectorAll('[data-frame]').forEach(r=>r.onclick=()=>selectFrame(r.dataset.frame))}
function drawBody(m){
 const {d,selectedFrame,stationX,bodyLayers}=ctx;
 const W=420,H=265,frames=[{id:'T',x:0},...sortedFrames(d),{id:'B',x:d.length}],fs=frames.map(f=>f.x),sections=fs.map(x=>m.section(x));
 const sample=[...new Set([...fs,...Array.from({length:201},(_,i)=>d.length*i/200),m.end])].sort((a,b)=>a-b);
 const ext=sample.map(x=>m.section(x));
 const maxY=Math.max(1,...fs.flatMap(x=>m.half(x).map(v=>Math.abs(v[1]))),...ext.flatMap(q=>[Math.abs(q.cy),Math.abs(q.sy)])),minZ=Math.min(0,...ext.flatMap(q=>[q.kz,q.cz,q.sz])),maxZ=Math.max(0,...ext.flatMap(q=>[q.kz,q.cz,q.sz]));
 const s=Math.min((W-50)/(maxY*2),(H-45)/(maxZ-minZ||1)),base=H-22+minZ*s;
 const P=([,y,z])=>[W/2+y*s,base-z*s];let out=line(W/2,12,W/2,H-12,'datum')+line(12,base,W-12,base,'datum')+textAt(15,base-4,'DWL');
 for(const f of [...frames.filter(f=>f.id!==selectedFrame),...frames.filter(f=>f.id===selectedFrame)]){const sel=f.id===selectedFrame;if(bodyLayers.isolate&&!sel)continue;let a=m.half(f.x),b=[...a.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...a];out+='<path data-frame="'+f.id+'" d="'+path(b,P)+'" fill="none" stroke="'+(sel?'#137e87':'#9aabb6')+'" stroke-width="'+(sel?2.6:1.1)+'" style="cursor:pointer"/>'}
 for(const [key,y,z,color] of [['chine','cy','cz','#aa762c'],['sheer','sy','sz','#397cb2']])if(bodyLayers[key]){const xs=sample.filter(x=>key!=='chine'||x<=m.end);for(const sign of [-1,1])out+='<path data-layer="'+key+'" d="'+path(xs.map(x=>[x,sign*m.c[y].value(x),m.c[z].value(x)]),P)+'" fill="none" stroke="'+color+'" stroke-width="1.5" pointer-events="none"/>'}
 let q=m.section(stationX());$('bodyLabel').textContent=frameName(d,selectedFrame)+' · X '+fmt(q.x)+'″';out+=textAt(15,H-5,'Selected: sheer '+fmt(q.sy*2)+'″ · chine '+fmt(q.cy*2)+'″');$('bodyPlan').innerHTML=out;
}
function drawThree(m){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;

 let W=420,H=265,rows=[...new Set([...Array.from({length:65},(_,i)=>d.length*i/64),...pivotXs(d),...d.frames.map(f=>f.x)])].map(x=>m.half(x)),all=rows.flatMap(a=>[...a,...a.map(v=>[v[0],-v[1],v[2]])]);
 let physical=physical3D(m);if(d.showConstruction)all.push(...physical.flatMap(o=>o.points));let rotate=([x,y,z])=>{x-=d.length/2;let u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);return [u,v*Math.sin(pitch)-z*Math.cos(pitch)]};let rp=all.map(rotate),x0=Math.min(...rp.map(p=>p[0])),x1=Math.max(...rp.map(p=>p[0])),y0=Math.min(...rp.map(p=>p[1])),y1=Math.max(...rp.map(p=>p[1]));let s=Math.min((W-30)/(x1-x0||1),(H-30)/(y1-y0||1)),P=v=>{let [x,y]=rotate(v);return[W/2+(x-(x0+x1)/2)*s,H/2+(y-(y0+y1)/2)*s]};
 let out='';let xs=[...new Set([...Array.from({length:97},(_,i)=>d.length*i/96),...pivotXs(d)])].sort((a,b)=>a-b);
 if(d.showTheory)for(let x of [0,d.length]){let b=m.cap(x);out+='<path d="'+path(b,P)+' Z" fill="#c2d9d3" fill-opacity=".4" stroke="#203748" stroke-width="1.6"/>'}
 for(let mem of m.members){if(!d.showTheory)continue;if(!d.showMembers&&['pivot','support'].includes(mem.kind))continue;for(let sign of mem.kind==='keel'?[1]:[-1,1])out+='<path d="'+path(xs.map(x=>{let v=m.member(m.section(x),mem);return [v[0],sign*v[1],v[2]]}),P)+'" stroke="'+memberColor(mem)+'" stroke-width="'+(['pivot','support'].includes(mem.kind)?1:1.7)+'" fill="none"/>'}
 if(d.showTheory)for(let f of [{id:'T',x:0},...sortedFrames(d),{id:'B',x:d.length}]){let x=f.x,a=m.half(x),b=[...a.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...a],sel=f.id===selectedFrame;out+='<path d="'+path(b,P)+(f.id==='T'||f.id==='B'?' Z':'')+'" stroke="'+(sel?'#137e87':activeFrame(d,f.id)?'#9d3e42':'#8b9eab')+'" stroke-width="'+(sel?2.2:1)+'" fill="none"/>'}

 if(d.showConstruction)for(let o of physical)out+='<path data-physical="'+o.kind+'" d="'+path(o.points,P)+(o.closed?' Z':'')+'" fill="'+(o.fill?'#e4bf89':'none')+'" fill-opacity=".19" stroke="'+(o.invalid?'#b54440':o.id===selectedFrame?'#237c70':o.kind==='keel'?'#936b3c':'#b88448')+'" stroke-width="'+(o.id===selectedFrame?2:1.2)+'"'+(o.invalid?' stroke-dasharray="4 3"':'')+'/>';
 $('three').innerHTML=out
}
function renderViews(m){
 const {d,drag,selectedFrame,selectedKey,selectedPoint,yaw,pitch,viewMaps,stationX,selectFrame}=ctx;

 if(!m){drawConstruction(null);$('stations').innerHTML='';$('memberSummary').textContent='Geometry cannot be evaluated.';$('sectionLabel').textContent='';for(let id of ['profile','plan','bodyPlan','three','sectionView'])$(id).innerHTML='<text x="18" y="30" class="axisText">Resolve conflicting curve point positions.</text>';return}
 drawLong(m,'profile');drawLong(m,'plan');drawBody(m);drawThree(m);stationRows(m);drawSection(m);drawConstruction(m)
}

return {drawSection,drawConstruction,drawLong,stationRows,drawBody,drawThree,renderViews};
}
module.exports={createViews};
