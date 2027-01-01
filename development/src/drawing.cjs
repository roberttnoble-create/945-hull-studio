// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { $, esc, opts, num, field } = require('./dom.cjs');

function memberColor(p){return {keel:'#34495b',chine:'#aa762c',sheer:'#397cb2',pivot:'#9d3e42',support:'#237c70'}[p.kind]}
const WOOD='#ad8254', FRAMEWOOD='#b88448';
function rectPath(x0,y0,x1,y1){return [[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]}
function constructionStatus(c){
 if(!c)return 'Construction cannot be evaluated.';
 let r=c.rows.filter(r=>r.slot),valid=r.filter(r=>!r.errors.length&&r.slot.valid).length;
 return '<strong>'+valid+'/'+r.length+' eligible joints have computable reference outlines</strong> · '+(c.errors.length?'Construction conflicts — not valid for cutting':'Evaluation geometry only — not cut-ready')+
 '<ul>'+[...c.errors,...c.warnings].map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>'
}
function path(points,P){return points.map((v,i)=>{let [x,y]=P(v);return (i?'L':'M')+fmt(x,2)+' '+fmt(y,2)}).join(' ')}
function line(x1,y1,x2,y2,cls){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'"/>'}
function textAt(x,y,s,attrs=''){return '<text x="'+x+'" y="'+y+'" class="axisText" '+attrs+'>'+esc(s)+'</text>'}

module.exports = { memberColor, WOOD, FRAMEWOOD, rectPath, constructionStatus, path, line, textAt };
