// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');

function resolveX(d,p){return p.role==='aft'?0:p.role==='bow'?d.length:p.mode==='frame'?(d.frames.find(f=>f.id===p.at)?.x??NaN):p.mode==='inches'?p.at:p.at*d.length}
function sortedFrames(d){return [...d.frames].sort((a,b)=>a.x-b.x)}
function frameName(d,id){if(id==='T')return 'T';if(id==='B')return 'B';let i=sortedFrames(d).findIndex(f=>f.id===id);return i<0?'?':'F'+(i+1)}
// Stable explicit frame anchors, plus physical frames at *all* geometric control locations.
function pivotXs(d){return KEYS.flatMap(k=>d.lines[k].map(p=>resolveX(d,p))).filter(x=>finite(x)&&x>EPS&&x<d.length-EPS)}

module.exports = { resolveX, sortedFrames, frameName, pivotXs };
