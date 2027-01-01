// Extracted from frozen v0.4.1; engineering behavior retained.

// Deterministic line geometry. All coordinates are skeleton-reference model inches.
const COLORS={kz:'#34495b',cz:'#aa762c',sz:'#397cb2',cy:'#aa762c',sy:'#397cb2'};
const NAMES={kz:'Keel / stem elevation',cz:'Chine elevation',sz:'Sheer elevation',cy:'Chine half-beam',sy:'Sheer half-beam'};
const KEYS=Object.keys(NAMES);
const DEFAULT={length:48,sheerBeam:12,sheerPeak:.43,sheerTransom:10,chineBeam:10,chinePeak:.35,chineTransom:9,keelAft:-1.6,keelRun:.70,keelRise:.75,aftSheer:3.4,bowSheer:6.7,chineAft:-.8,chineMid:-.1,chineEnd:1.8,chineEndX:.94,spacing:6,sideCurve:.65};
const clone=o=>JSON.parse(JSON.stringify(o));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=v=>Number.isFinite(v);
const fmt=(v,n=2)=>finite(v)?v.toFixed(n):'—';
const uid=()=>Math.random().toString(36).slice(2,11);
const point=(f,v,seg='curve',extra={})=>({id:uid(),mode:'fraction',at:f,v,seg,locked:false,...extra});
const EPS=1e-7;
const defaultProfile=()=>({points:[{t:0,offset:0,seg:'curve'},{t:1,offset:0,seg:'curve'}]});

module.exports = { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile };
