// Extracted from frozen v0.4.1; engineering behavior retained.
const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');

// Construction reference, not fabrication geometry. Straight stock datum is separate from the loft.
function defaultKeel(){return {material:'Basswood',width:.5,height:1,slotDepth:.75,frameThickness:.125,fitAllowance:0,minResidual:.125,start:0,endMode:'auto',end:33.5,offset:0}}
function validateKeel(k){
 if(!k||typeof k!=='object'||typeof k.material!=='string'||!k.material.trim()||k.material.length>50||!['auto','manual'].includes(k.endMode))throw Error('Invalid keel material or end mode.');
 for(let key of ['width','height','slotDepth','frameThickness','fitAllowance','minResidual','start','end','offset'])if(!finite(k[key]))throw Error('Keel '+key+' must be numeric.');
 if(k.width<=0||k.width>6||k.height<=0||k.height>6||k.slotDepth<=0||k.slotDepth>=k.height||k.frameThickness<=0||k.frameThickness>2||k.fitAllowance<0||k.fitAllowance>1||k.minResidual<=0||k.minResidual>k.height||k.start<0||k.end<=0||Math.abs(k.offset)>6)throw Error('Invalid keel stock, slot, fit allowance or datum. Slot depth must be less than stock height.');
 return k
}
function construction4(doc,m){
 let k=doc.keel||defaultKeel(),errors=[],warnings=[],slots=[],rows=[],outline=[],stock=null;const fail=msg=>errors.push(msg);
 try{validateKeel(k)}catch(e){return {k,errors:[e.message],warnings,slots,rows,outline,stock}}
 let straight=m.c.kz.segs.filter((g,i,a)=>g.linear&&a.slice(0,i).every(p=>p.linear&&Math.abs(p.u-g.u)<EPS)).at(-1),a=k.start,b=k.endMode==='auto'?(straight?.q.x??doc.length*.7):k.end;
 if(k.endMode==='auto'&&!straight)warnings.push('No straight aft keel run; provisional end at 70% hull length. Set manual end if needed.');
 if(!(a>=0&&b>a&&b<=doc.length)){fail('Keel start/end must lie within hull and end must follow start.');return {k,errors,warnings,slots,rows,outline,stock}}
 let z0=m.section(a).kz+k.offset,z1=m.section(b).kz+k.offset,slope=(z1-z0)/(b-a);
 const bottom=x=>z0+slope*(x-a),top=x=>bottom(x)+k.height,hw=k.width/2,sw=k.frameThickness+k.fitAllowance;
 stock={start:a,end:b,z0,z1,slope,bottom,top,slotWidth:sw,residual:k.height-k.slotDepth};
 let gap=0,remove=0,topOver=0,narrow=0,stockEdges=Infinity;
 // Assess a straight raw stock envelope against theoretical V. Raw corners may be faired; lack of stock cannot.
 for(let i=0;i<=Math.max(30,Math.ceil((b-a)*8));i++){let count=Math.max(30,Math.ceil((b-a)*8)),x=a+(b-a)*i/count,q=m.section(x);
  gap=Math.max(gap,bottom(x)-q.kz);topOver=Math.max(topOver,top(x)-q.sz);narrow=Math.max(narrow,hw-q.cy);
  if(q.cy>EPS){let v=q.kz+(q.cz-q.kz)*hw/q.cy;remove=Math.max(remove,v-bottom(x));stockEdges=Math.min(stockEdges,top(x)-Math.max(bottom(x),v))}
 }
 if(gap>.002)fail('Straight stock underside is above theoretical centerline by up to '+fmt(gap,3)+'″; stock cannot be faired into missing material.');
 if(topOver>EPS)fail('Keel stock extends above the sheer by up to '+fmt(topOver,3)+'″.');
 if(narrow>EPS)fail('Keel extends into a section narrower than its width; shorten keel or change width.');
 if(stockEdges<=EPS)fail('Fairing to the V would remove all stock at an edge.');
 if(remove>EPS)warnings.push('Raw keel corner fairing demand up to '+fmt(remove,3)+'″ (sampled); no finished-skin allowance.');
 if(stock.residual<k.minResidual-EPS)fail('Nominal residual stock '+fmt(stock.residual,3)+'″ is less than configured diagnostic minimum '+fmt(k.minResidual,3)+'″.');
 let fs=sortedFrames(doc);
 for(let f of fs){
  let x=f.x,name=frameName(doc,f.id),q=m.section(x),r={id:f.id,x,name,q,eligible:x>a+EPS&&x<b-EPS,errors:[],warnings:[],half:[],full:[],slot:null};
  rows.push(r);
  if(!r.eligible){r.warnings.push('No slot: outside straight keel span; stem/endpoint connection is deferred.');continue}
  let left=x-sw/2,right=x+sw/2,floor=top(x)-k.slotDepth;
  let slot={id:f.id,x,left,right,floor,depth:k.slotDepth,rawResidual:Math.min(floor-bottom(left),floor-bottom(right)),fairResidual:Infinity,valid:true};r.slot=slot;slots.push(slot);
  let bad=msg=>{r.errors.push(msg);slot.valid=false};
  if(left<=a+EPS||right>=b-EPS)bad('Slot breaks out of keel end or leaves zero end ligament.');
  if(floor>=Math.min(top(left),top(right))-EPS)bad('Horizontal slot floor intersects stock top at a face.');
  if(slot.rawResidual<k.minResidual-EPS)bad('Insufficient raw residual at inclined slot face: '+fmt(slot.rawResidual,3)+'″.');
  if(q.cy<=hw+EPS)bad('Section at landing is too narrow for keel width.');
  // Check both actual frame faces plus slot-width samples, using the exact horizontal floor.
  for(let i=0;i<=8;i++){let sx=left+(right-left)*i/8;if(sx<a||sx>b)continue;let v=m.section(sx);if(v.cy<=hw+EPS){bad('Section at a slot face is narrower than keel.');break}let z=v.kz+(v.cz-v.kz)*hw/v.cy;slot.fairResidual=Math.min(slot.fairResidual,floor-Math.max(z,bottom(sx)))}
  if(slot.fairResidual<=EPS)bad('Fairing to the theoretical V would erase residual wood at a slot edge.');
  else if(slot.fairResidual<k.minResidual-EPS)r.warnings.push('Estimated edge residual after fairing '+fmt(slot.fairResidual,3)+'″ is below diagnostic minimum; physical check required.');
  if(q.cy>hw+EPS){
   let s=(q.cz-q.kz)/q.cy,edge=q.kz+s*hw;
   if(floor<edge-EPS)bad('Landing protrudes below intended V at keel edge.');
   if(floor>q.cz+EPS)bad('Slot floor is above chine; no monotone bottom contour can meet it.');
   if(q.sz<=floor+EPS)bad('Frame has no positive height above landing.');
   if(!r.errors.length){
    // One horizontal seat, no reciprocal notch. Blend to the V with a monotonic connector.
    let join=Math.abs(floor-edge)<=EPS?hw:Math.min(q.cy,Math.max(hw+.25,s>EPS?(floor-q.kz)/s+.25:q.cy));
    let jz=q.kz+s*join;
    if(jz<floor-EPS)bad('Cannot connect landing to theoretical bottom without a downward/re-entrant step.');
    else{
     r.half=[[x,0,floor],[x,hw,floor]];
     if(join>hw+EPS)r.half.push([x,join,jz]);if(join<q.cy-EPS)r.half.push([x,q.cy,q.cz]);
     r.half.push(...m.ts.filter(t=>t>EPS).map(t=>m.side(q,t)));
     r.full=[...r.half.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...r.half];
     r.joinY=join;r.gapAtEdge=Math.max(0,floor-edge);
     if(r.gapAtEdge>.002)r.warnings.push('Landing-to-V blend is above theoretical bottom by '+fmt(r.gapAtEdge,3)+'″ at keel edge; backing/fitting required.');
    }
   }
  }
 }
 for(let i=1;i<slots.length;i++){let p=slots[i-1],q=slots[i],web=q.left-p.right;if(web<=EPS){for(let s of [p,q]){s.valid=false;let r=rows.find(r=>r.id===s.id);r.errors.push('Adjacent slots overlap or touch.')}}else if(web<k.frameThickness)warnings.push('Small longitudinal web '+fmt(web,3)+'″ between '+frameName(doc,p.id)+' and '+frameName(doc,q.id)+'.')}
 for(let r of rows){r.errors=[...new Set(r.errors)];if(r.errors.length){r.half=[];r.full=[];for(let e of r.errors)fail(r.name+': '+e)}}
 if(m.errors.length)fail('Theoretical hull has geometry conflicts; construction references are not valid.');
 let outside=rows.filter(r=>!r.eligible).length;if(outside)warnings.push(outside+' interior station(s) outside straight keel: bow/stem connection not modeled. Transom and bow endpoint joints excluded.');
 else warnings.push('Transom and bow endpoint joints excluded.');
 if(slots.length===0)fail('No eligible interior frame slots within the defined keel.');let thin=slots.filter(s=>finite(s.fairResidual)&&s.fairResidual<k.minResidual-EPS);if(thin.length)warnings.push(thin.length+' slot(s) below the diagnostic edge residual after fairing; minimum '+fmt(Math.min(...thin.map(s=>s.fairResidual)),3)+'″. Select station for detail.');let blend=rows.filter(r=>r.gapAtEdge>.002);if(blend.length)warnings.push(blend.length+' frame landing blend(s) sit above the V; max gap at keel edge '+fmt(Math.max(...blend.map(r=>r.gapAtEdge)),3)+'″. Backing/fitting not designed.');
 if(slots.every(s=>s.valid)){outline=[[a,top(a)]];for(let s of slots)outline.push([s.left,top(s.left)],[s.left,s.floor],[s.right,s.floor],[s.right,top(s.right)]);outline.push([b,top(b)],[b,bottom(b)],[a,bottom(a)],[a,top(a)])}
 return {k,errors,warnings,slots,rows,outline,stock}
}

module.exports = { defaultKeel, validateKeel, construction4 };
