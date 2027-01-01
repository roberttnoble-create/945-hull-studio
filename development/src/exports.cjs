// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames } = require('./layout.cjs');

function skeletonCSV(d,m){if(m.errors.length)throw Error('Resolve geometry conflicts before exporting skeleton dimensions.');let lines=['station,x_in,classification,member,side,y_in,z_in'];for(let f of [{id:'T',x:0},...sortedFrames(d),{id:'B',x:d.length}]){let q=m.section(f.x),name=frameName(d,f.id),type=f.id==='T'?'transom':f.id==='B'?'bow':activeFrame(d,f.id)?'pivot':'support';for(let mem of m.members){let v=m.member(q,mem);for(let sign of mem.kind==='keel'?[1]:[-1,1])lines.push([name,fmt(f.x,6),type,mem.label,mem.kind==='keel'?'center':sign<0?'port':'starboard',fmt(sign*v[1],6),fmt(v[2],6)].join(','))}}return lines.join('\n')+'\n'}
 function jointCSV(doc,m){let c=m.construction;if(!c?.stock||c.errors.length)throw Error('Construction conflicts prevent joint reference export. Resolve them first.');let lines=['station,x_in,slot_left_in,slot_right_in,floor_z_in,landing_width_in,raw_residual_in,estimated_faired_edge_residual_in,status'];for(let r of c.rows){let t=r.slot;lines.push([r.name,fmt(r.x,6),t?fmt(t.left,6):'',t?fmt(t.right,6):'',t?fmt(t.floor,6):'',t?fmt(c.k.width,6):'',t?fmt(t.rawResidual,6):'',t?fmt(t.fairResidual,6):'',r.eligible?'REFERENCE ONLY - NOT CUT READY':'STEM JOINT DEFERRED'].join(','))}return lines.join('\n')+'\n'}

module.exports = { skeletonCSV, jointCSV };
