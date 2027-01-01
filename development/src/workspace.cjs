// Presentation-only navigation, disclosure and draft state. Never calls a geometry mutator.
const STAGES=[{"id": "setup", "label": "Bounding dimensions", "tabs": ["setup", "hull"], "view": "long"}, {"id": "skeleton", "label": "Hull skeleton", "tabs": ["curves", "shaping", "section", "frames", "keel", "structure", "review"], "view": "sheet"}, {"id": "planking", "label": "Hull planking plan", "tabs": ["planking"], "view": "long"}, {"id": "cabin", "label": "Cabin and internal components", "tabs": ["cabin"], "view": "long"}, {"id": "topside", "label": "Topside planking", "tabs": ["topside"], "view": "long"}, {"id": "running", "label": "Running gear", "tabs": ["running"], "view": "long"}];
const VIEWS=['long','body','section','three','construction','stations','all','sheet'];
const stageFor=tab=>STAGES.find(s=>s.tabs.includes(tab))||STAGES[0];
const byId=id=>STAGES.find(s=>s.id===id);
function stageStatus(m){
 const g=!m||m.errors.length?'Attention':m.warns.length?'Advisory':'Reference';
 const c=!m?.construction||m.construction.errors.length?'Attention':m.construction.warnings.length?'Advisory':'Reference';
 return {setup:g,skeleton:g==='Attention'||c==='Attention'?'Attention':g==='Advisory'||c==='Advisory'?'Advisory':'Reference',planking:'Deferred',cabin:'Deferred',topside:'Deferred',running:'Deferred'};
}
const details=(id,title,html)=>'<details id="'+id+'" class="advanced"><summary>'+title+'</summary>'+html+'</details>';
module.exports={STAGES,VIEWS,stageFor,byId,stageStatus,details};
