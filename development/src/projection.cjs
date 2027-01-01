// Extracted from frozen v0.4.1; engineering behavior retained.

// One construction model drives plan/detail/3D; extrusions are outline references only.
function physical3D(m){
 let c=m.construction,a=[];if(!c?.stock)return a;
 let s=c.stock,k=c.k,w=k.width/2,valid=c.outline.length>0&&!c.errors.length;
 let p=valid?c.outline:[[s.start,s.top(s.start)],[s.end,s.top(s.end)],[s.end,s.bottom(s.end)],[s.start,s.bottom(s.start)],[s.start,s.top(s.start)]];
 for(let sign of [-1,1])a.push({kind:'keel',points:p.map(([x,z])=>[x,sign*w,z]),closed:true,fill:valid,invalid:!valid});
 for(let [x,z] of p)a.push({kind:'keel',points:[[x,-w,z],[x,w,z]],invalid:!valid});
 // For conflict state, show proposed slot locations dashed instead of rendering an invalid cut body.
 if(!valid)for(let t of c.slots)for(let sign of [-1,1])a.push({kind:'keel',id:t.id,points:[[t.left,sign*w,s.top(t.left)],[t.left,sign*w,t.floor],[t.right,sign*w,t.floor],[t.right,sign*w,s.top(t.right)]],invalid:true});
 for(let r of c.rows){let f=k.frameThickness/2;if(!r.full.length||r.errors.length){let half=m.half(r.x),full=[...half.slice(1).reverse().map(v=>[v[0],-v[1],v[2]]),...half];a.push({kind:'frame',id:r.id,points:full,closed:false,invalid:true});continue;}
  for(let sign of [-1,1])a.push({kind:'frame',id:r.id,points:r.full.map(v=>[v[0]+sign*f,v[1],v[2]]),closed:true,fill:false});
  for(let v of [r.full[0],r.full.at(-1),r.half[1],[r.x,-r.half[1][1],r.half[1][2]]])a.push({kind:'frame',id:r.id,points:[[v[0]-f,v[1],v[2]],[v[0]+f,v[1],v[2]]]})
 }
 return a
}

module.exports = { physical3D };
