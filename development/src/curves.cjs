// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');

function legacyCurve(d,k){
 let a=d.lines[k].map(p=>({...p,x:resolveX(d,p)})).sort((a,b)=>a.x-b.x);
 if(a.length<2||a.some(p=>!finite(p.x)||!finite(p.v)||p.x<0||p.x>d.length)||a.some((p,i)=>i&&p.x-a[i-1].x<1e-6))throw Error(NAMES[k]+': overlapping or invalid point locations.');
 let h=[],s=[],m=[];for(let i=0;i<a.length-1;i++){h.push(a[i+1].x-a[i].x);s.push((a[i+1].v-a[i].v)/h[i])}
 m[0]=s[0];m[a.length-1]=s[s.length-1];for(let i=1;i<a.length-1;i++){if(s[i-1]*s[i]<=0)m[i]=0;else{let w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/s[i-1]+w2/s[i])}}
 // Match straight neighbor tangents when monotonic Hermite limit allows it; otherwise preserve straight segment and report tangent discontinuity.
 for(let i=0;i<a.length-1;i++)if(a[i].seg==='straight'){m[i]=s[i];m[i+1]=s[i]}
 const segs=a.slice(0,-1).map((p,i)=>{let q=a[i+1],slope=s[i],u=m[i],v=m[i+1];if(p.seg==='straight')u=v=slope;else if(Math.abs(slope)<1e-12)u=v=0;else {if(u/slope<0)u=0;if(v/slope<0)v=0;let sum=(u/slope)**2+(v/slope)**2;if(sum>9){let t=3/Math.sqrt(sum);u*=t;v*=t}}return {p,q,h:h[i],u,v,linear:p.seg==='straight'}});
 function value(x){if(x<=a[0].x)return a[0].v;if(x>=a[a.length-1].x)return a[a.length-1].v;let g=segs.find(t=>x<=t.q.x)||segs.at(-1),t=(x-g.p.x)/g.h;if(g.linear)return g.p.v+(g.q.v-g.p.v)*t;return (2*t*t*t-3*t*t+1)*g.p.v+(t*t*t-2*t*t+t)*g.h*g.u+(-2*t*t*t+3*t*t)*g.q.v+(t*t*t-t*t)*g.h*g.v}
 return {points:a,value,segs};
}
// C2 cubic spline on each contiguous curved run; clamp derivatives against exact straight neighbors.
// Thomas solve of second-derivative equations, then Hermite coefficients.
function spline(points){
 const a=points.map(p=>({...p})), n=a.length, h=[],s=[];
 if(n<2||a.some(p=>!finite(p.x)||!finite(p.v))||a.some((p,i)=>i&&p.x-a[i-1].x<EPS))throw Error('Coincident or invalid interpolation points.');
 for(let i=0;i<n-1;i++){h[i]=a[i+1].x-a[i].x;s[i]=(a[i+1].v-a[i].v)/h[i]}
 let segs=[];
 function segment(i,u,v){segs[i]={p:a[i],q:a[i+1],h:h[i],u,v,linear:a[i].seg==='straight',coef:[a[i].v,u, (3*s[i]-2*u-v)/h[i],(u+v-2*s[i])/(h[i]*h[i])]}}
 for(let i=0;i<n-1;){
  if(a[i].seg==='straight'){segment(i,s[i],s[i]);i++;continue}
  let j=i;while(j+1<n-1&&a[j+1].seg!=='straight'&&!finite(a[j+1].slope))j++;
  let count=j-i+2,lo=Array(count).fill(0),di=lo.slice(),hi=lo.slice(),rhs=lo.slice();
  if(i>0||finite(a[i].slope)){let tangent=finite(a[i].slope)?a[i].slope:s[i-1];if(i>0&&a[i-1].seg==='straight')tangent=s[i-1];di[0]=2*h[i];hi[0]=h[i];rhs[0]=6*(s[i]-tangent)}else di[0]=1;
  for(let k=1;k<count-1;k++){let l=i+k-1,r=i+k;lo[k]=h[l];di[k]=2*(h[l]+h[r]);hi[k]=h[r];rhs[k]=6*(s[r]-s[l])}
  let last=count-1;if(j+1<n-1||finite(a[j+1].slope)){let tangent=finite(a[j+1].slope)?a[j+1].slope:s[j+1];if(j+1<n-1&&a[j+1].seg==='straight')tangent=s[j+1];lo[last]=h[j];di[last]=2*h[j];rhs[last]=6*(tangent-s[j])}else di[last]=1;
  for(let k=1;k<count;k++){let w=lo[k]/di[k-1];di[k]-=w*hi[k-1];rhs[k]-=w*rhs[k-1]}
  let M=Array(count);M[last]=rhs[last]/di[last];for(let k=last-1;k>=0;k--)M[k]=(rhs[k]-hi[k]*M[k+1])/di[k];
  for(let k=i;k<=j;k++){let m=k-i;segment(k,s[k]-h[k]*(2*M[m]+M[m+1])/6,s[k]+h[k]*(M[m]+2*M[m+1])/6)}
  i=j+1;
 }
 return curveAccess(a,segs);
}
function curveAccess(a,segs){
 for(const g of segs)if(!g.coef){let s=(g.q.v-g.p.v)/g.h;g.coef=[g.p.v,g.u,(3*s-2*g.u-g.v)/g.h,(g.u+g.v-2*s)/(g.h*g.h)]}
 function find(x){return segs.find(g=>x<=g.q.x+1e-12)||segs.at(-1)}
 function poly(x){let g=find(x),t=clamp(x-g.p.x,0,g.h),[a,b,c,d]=g.coef;return [a+t*(b+t*(c+t*d)),b+t*(2*c+3*d*t),c+3*d*t,d]}
 function value(x){return x<=a[0].x?a[0].v:x>=a.at(-1).x?a.at(-1).v:poly(x)[0]}
 return {points:a,segs,value,poly};
}
// Shape-preserving Hermite: sufficient monotonicity bound, exact straight segments.
function boundedCurve(a){
 let h=[],s=[],m=[],n=a.length;if(n<2||a.some((p,i)=>!finite(p.x)||!finite(p.v)||(i&&p.x-a[i-1].x<EPS)))throw Error('Invalid curve points.');
 for(let i=0;i<n-1;i++){h[i]=a[i+1].x-a[i].x;s[i]=(a[i+1].v-a[i].v)/h[i]}
 m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++){let w=2*h[i]+h[i-1],v=h[i]+2*h[i-1];m[i]=s[i-1]*s[i]<=0?0:(w+v)/(w/s[i-1]+v/s[i])}
 for(let i=0;i<n-1;i++)if(a[i].seg==='straight')m[i]=m[i+1]=s[i];
 a.forEach((p,i)=>{if(finite(p.slope))m[i]=p.slope});
 let segs=a.slice(0,-1).map((p,i)=>{let t=s[i],u=m[i],v=m[i+1],linear=p.seg==='straight';if(linear)u=v=t;else if(p.seg==='free'){/* unrestricted Hermite */}else if(p.seg==='up'||p.seg==='down'){let sign=p.seg==='up'?1:-1;let delta=Math.abs(t)*.5||.1;u=t-sign*delta;v=t+sign*delta;}else if(Math.abs(t)<EPS)u=v=0;else{u=t*clamp(u/t,0,3);v=t*clamp(v/t,0,3);let r=Math.hypot(u/t,v/t);if(r>3){u*=3/r;v*=3/r}}return {p,q:a[i+1],h:h[i],u,v,linear}});return curveAccess(a,segs)
}
function smoothCurve(d,k){
 let a=d.lines[k].map(p=>({...p,x:resolveX(d,p)})).sort((a,b)=>a.x-b.x);
 if(a.some(p=>p.x<0||p.x>d.length))throw Error(NAMES[k]+': location outside hull.');
 if(k.endsWith('y'))a.forEach(p=>{if(p.role==='peak')p.slope=0});return d.interpolation==='legacy'?(()=>{let g=legacyCurve(d,k);return curveAccess(g.points,g.segs)})():d.interpolation==='bounded'?boundedCurve(a):spline(a);
}
function roots(a,b,c){if(Math.abs(a)<1e-13)return Math.abs(b)<1e-13?[]:[-c/b];let disc=b*b-4*a*c;if(disc<0)return [];let q=-.5*(b+(b<0?-1:1)*Math.sqrt(disc));return q===0?[-b/(2*a)]:[q/a,c/q]}
function polyValues(p,h){let [a,b,c,d]=p;return [0,h,...roots(3*d,2*c,b).filter(t=>t>0&&t<h)].map(t=>a+t*(b+t*(c+t*d)))}
function curveExtrema(c){let pairs=[];for(let g of c.segs){let [a,b,q,r]=g.coef;for(let t of [0,g.h,...roots(3*r,2*q,b).filter(t=>t>0&&t<g.h)])pairs.push({x:g.p.x+t,v:a+t*(b+t*(q+t*r))})}return {min:pairs.reduce((a,b)=>a.v<b.v?a:b),max:pairs.reduce((a,b)=>a.v>b.v?a:b)}}
function differenceMin(a,b,end){let breaks=[...new Set([0,end,...a.points.map(p=>p.x),...b.points.map(p=>p.x)].filter(x=>x>=0&&x<=end))].sort((a,b)=>a-b),min=Infinity;for(let i=0;i<breaks.length-1;i++){let x=breaks[i],h=breaks[i+1]-x,mid=x+h/2; // expand polynomial of correct interval around midpoint then shift to left boundary
 let p=a.poly(mid).map((v,j)=>v-b.poly(mid)[j]),[A,B,C,D]=p,t=-h/2,shift=[A+t*(B+t*(C+t*D)),B+t*(2*C+3*D*t),C+3*D*t,D];min=Math.min(min,...polyValues(shift,h))}return min}

module.exports = { legacyCurve, spline, curveAccess, boundedCurve, smoothCurve, roots, polyValues, curveExtrema, differenceMin };
