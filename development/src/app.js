const { COLORS, NAMES, KEYS, DEFAULT, clone, clamp, finite, fmt, uid, point, EPS, defaultProfile } = require('./common.cjs');
const { resolveX, sortedFrames, frameName, pivotXs } = require('./references.cjs');
const { legacyCurve, spline, curveAccess, boundedCurve, smoothCurve, roots, polyValues, curveExtrema, differenceMin } = require('./curves.cjs');
const { activeFrame, distribute, GRID, snapX, onGrid, nearGrid, physicalX, frameBound, protectedFrame, pivotFrame, migrationPlan, applyMigration, requiredFrames, distribute3, refreshFrames } = require('./layout.cjs');
const { profileCurve, profileStations, sectionProfile, model3 } = require('./hull.cjs');
const { defaultKeel, validateKeel, construction4 } = require('./construction.cjs');
const { model } = require('./model.cjs');
const HULL_BENCHMARKS = require('./hull-benchmarks.cjs');
const { buildBase, seed3, seed4, validateProfile, profilePreset, checkDoc } = require('./project.cjs');
const { stationCoord, stationPoint, lockedFor, stationConstraint, applyStation4 } = require('./station-edits.cjs');
const { skeletonCSV, jointCSV } = require('./exports.cjs');
const { physical3D } = require('./projection.cjs');
const { $, esc, opts, num, field } = require('./dom.cjs');
const { memberColor, WOOD, FRAMEWOOD, rectPath, constructionStatus, path, line, textAt } = require('./drawing.cjs');
const {createViews}=require('./views.cjs');
const {pushSnapshot,undoSnapshot,redoSnapshot}=require('./history.cjs');
const {STAGES,VIEWS,stageFor,byId,stageStatus,details}=require('./workspace.cjs');
let d=buildBase(DEFAULT), tab='setup', selectedKey='cz',selectedPoint=null,selectedFrame='T', yaw=.62,pitch=.5,history=[],redoStack=[],drag=null,viewMaps={},gen=clone(DEFAULT);
const bodyLayers={chine:false,sheer:false,isolate:false};
const {drawSection,drawConstruction,drawLong,stationRows,drawBody,drawThree,renderViews}=createViews({
 get bodyLayers(){return bodyLayers},get d(){return d},get drag(){return drag},get selectedFrame(){return selectedFrame},get selectedKey(){return selectedKey},get selectedPoint(){return selectedPoint},get yaw(){return yaw},get pitch(){return pitch},get viewMaps(){return viewMaps},stationX,selectFrame
});
// Workspace state is not serialized into the engineering document or history.
const descriptions={setup:'Set basic proportions or generate/open a hull.',skeleton:'Shape the hull and inspect frames, stock and reference joints.',planking:'Deferred: hull skin and seams.',cabin:'Deferred: cabin and internal arrangement.',topside:'Deferred: deck and superstructure skin.',running:'Deferred: propulsion and steering installation.'};
let activeStage='setup',viewMode='long',stageViews={},stageTabs={},lastModel=null;
const drafts=new Map(),stationDrafts=new Map(),disclosure=new Map();
let stationInitial={},stationRenderedKey='',stationRenderedDoc='';
let renderedDraftKey='',renderedDocument='',initialFields={};
function draftKey(){return tab==='curves'?tab+':'+selectedKey+':'+(selectedPoint||'none'):['frames','section'].includes(tab)?tab+':'+selectedFrame:tab}
function inputs(){return Array.from($('editor').querySelectorAll('input[id],select[id],textarea[id]'))}
function rawFields(){return Object.fromEntries(inputs().map(e=>[e.id,e.type==='checkbox'?e.checked:e.value]))}
function rememberDisclosures(){for(const e of $('editor').querySelectorAll('details[id]'))disclosure.set(e.id,e.open)}
function stationFields(){return Object.fromEntries(KEYS.map(k=>['s_'+k,$('s_'+k)]).filter(([,el])=>el&&!el.disabled).map(([id,el])=>[id,el.value]))}
function saveStationDraft(){if(!stationRenderedKey)return;let changed=Object.fromEntries(Object.entries(stationFields()).filter(([k,v])=>v!==stationInitial[k]));if(Object.keys(changed).length)stationDrafts.set(stationRenderedKey,{fields:changed,doc:stationRenderedDoc});else if(stationDrafts.get(stationRenderedKey)?.doc===stationRenderedDoc)stationDrafts.delete(stationRenderedKey)}
function finishStation(){stationRenderedKey=selectedFrame;stationRenderedDoc=JSON.stringify(d);stationInitial=stationFields();let stored=stationDrafts.get(selectedFrame);if(stored){let message=$('stationDraftNotice');message.hidden=false;if(stored.doc===stationRenderedDoc){restoreFields(stored.fields);message.textContent='Unapplied station draft restored.';$('stationDraftActions').hidden=true}else{message.textContent='Earlier station draft retained; inspect current dimensions before restoring.';$('stationDraftActions').hidden=false}}else{$('stationDraftNotice').hidden=true;$('stationDraftActions').hidden=true}}
$('stationRestore').onclick=()=>{let v=stationDrafts.get(selectedFrame);if(v){restoreFields(v.fields);v.doc=stationRenderedDoc;$('stationDraftActions').hidden=true;$('stationDraftNotice').textContent='Draft values restored; inspect before applying.'}};
$('stationDiscard').onclick=()=>{stationDrafts.delete(selectedFrame);render(true,false)};
function saveDraft(){
 rememberDisclosures();saveStationDraft();
 if(!renderedDraftKey)return;
 let fields=rawFields(),changed=Object.fromEntries(Object.entries(fields).filter(([k,v])=>v!==initialFields[k]));
 if(Object.keys(changed).length)drafts.set(renderedDraftKey,{fields:changed,doc:renderedDocument});
 else if(drafts.get(renderedDraftKey)?.doc===renderedDocument)drafts.delete(renderedDraftKey);
}
function restoreFields(saved){for(const id of ['pointMode','k_endMode'])if(Object.hasOwn(saved,id)&&$(id)&&!$(id).disabled){let e=$(id);e.value=saved[id];e.onchange?.({target:e})}for(const [id,v] of Object.entries(saved)){let e=$(id);if(!e||e.disabled)continue;if(e.type==='checkbox')e.checked=v;else e.value=v}}
function finishEditor(){
 for(const e of $('editor').querySelectorAll('details[id]'))e.open=disclosure.get(e.id)||false;
 renderedDraftKey=draftKey();renderedDocument=JSON.stringify(d);initialFields=rawFields();
 const draft=drafts.get(renderedDraftKey),notice=$('draftNotice'),actions=$('draftActions');notice.hidden=true;actions.hidden=true;
 if(!draft)return;
 if(draft.doc===renderedDocument){restoreFields(draft.fields);notice.hidden=false;notice.textContent='Unapplied draft restored. Apply to commit.'}
 else{notice.hidden=false;actions.hidden=false;notice.textContent='A draft from an earlier design state is retained. Review before restoring its values.'}
}
let enlarged=null,editorClosed=false;
function showView(mode){if(!VIEWS.includes(mode))return;enlarged=null;$('restoreSheet').hidden=true;$('profileBlock').hidden=false;$('planBlock').hidden=false;document.querySelectorAll('.work').forEach(e=>e.classList.toggle('sheetMode',mode==='sheet'));viewMode=mode;stageViews[activeStage]=mode;$('viewPick').value=mode;for(const v of VIEWS.filter(v=>v!=='all'&&v!=='sheet'))$('view_'+v).hidden=mode!=='all'&&mode!==v&&!(mode==='sheet'&&['long','body','section'].includes(v));$('view_bottom').hidden=!['all','body','three','sheet'].includes(mode);
}
function syncWorkspace(m){
 const stage=stageFor(tab);if(activeStage!==stage.id){enlarged=null;activeStage=stage.id;viewMode=stageViews[activeStage]||stage.view}stageTabs[stage.id]=tab;
 const statuses=stageStatus(m);for(const a of STAGES){let e=$('stage_'+a.id);e.classList.toggle('active',a.id===stage.id);e.setAttribute('aria-current',a.id===stage.id?'step':'false');$('state_'+a.id).textContent=statuses[a.id]}
 $('sheetId').textContent='Sheet '+String(STAGES.indexOf(stage)+1).padStart(2,'0')+' · model inches';$('stagePick').value=stage.id;$('stageTitle').textContent=stage.label;$('stageSummary').textContent=descriptions[stage.id];
 const idx=STAGES.indexOf(stage);$('prevStage').disabled=idx===0;$('nextStage').disabled=idx===STAGES.length-1;$('nextStage').textContent=idx===STAGES.length-1?'Plans deferred':'Continue: '+STAGES[idx+1].label;
 for(const t of ['setup','hull','curves','shaping','section','frames','keel','structure','review'])$('tab_'+t).hidden=stage.tabs.length<2||!stage.tabs.includes(t);
 $('contextTabs').hidden=stage.tabs.length<2;$('referenceExports').hidden=tab!=='review';
 $('stationPanel').hidden=!['shaping','section','frames','keel','structure'].includes(tab);
 // Shaping's primary editor contains the station inspector; the legacy inspector remains available in other contexts.
 $('stationPanel').hidden=tab==='shaping'?false:$('stationPanel').hidden;
 const c=m?.construction;let alertBox=$('workspaceAlert');alertBox.className='status '+(!c||c.errors.length?'error':c.warnings.length?'warn':'');
 alertBox.innerHTML='<strong>Construction references · '+(!c?'unavailable':c.errors.length?c.errors.length+' conflict(s)':c.warnings.length?c.warnings.length+' advisories':'evaluated')+'</strong>'+(!c?'':c.errors.length||c.warnings.length?'<ul>'+[...c.errors,...c.warnings].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'<p class="hint">Not fabrication-ready. Joint review is available from any stage.</p>';
 if(!enlarged)showView(viewMode);
}
function goTab(next){if(!STAGES.some(s=>s.tabs.includes(next)))return;saveDraft();tab=next;render(true,false)}
function goStage(id){const s=byId(id);if(s)goTab(stageTabs[id]||s.tabs[0])}
function resetWorkspaceDrafts(){drafts.clear();stationDrafts.clear();stationRenderedKey='';renderedDraftKey='';initialFields={}}
$('restoreDraft').onclick=()=>{const v=drafts.get(renderedDraftKey);if(v){restoreFields(v.fields);$('draftActions').hidden=true;$('draftNotice').textContent='Draft values restored; inspect current references before applying.';drafts.set(renderedDraftKey,{fields:v.fields,doc:renderedDocument})}};
$('discardDraft').onclick=()=>{drafts.delete(renderedDraftKey);render(true,false)};
for(const s of STAGES)$('stage_'+s.id).onclick=()=>goStage(s.id);
$('stagePick').onchange=e=>goStage(e.target.value);
$('prevStage').onclick=()=>{let i=STAGES.indexOf(stageFor(tab));if(i>0)goStage(STAGES[i-1].id)};
$('nextStage').onclick=()=>{let i=STAGES.indexOf(stageFor(tab));if(i<STAGES.length-1)goStage(STAGES[i+1].id)};
$('viewPick').onchange=e=>showView(e.target.value);
$('inspectStation').onclick=()=>{goTab('shaping');showView('section')};
function setEditor(closed){editorClosed=closed;document.querySelectorAll('.sidebar').forEach(e=>e.hidden=closed);document.querySelectorAll('main').forEach(e=>e.classList.toggle('editorClosed',closed));$('toggleEditor').textContent=closed?'Show editor':'Hide editor';$('toggleEditor').setAttribute('aria-expanded',String(!closed))}
$('toggleEditor').onclick=()=>setEditor(!editorClosed);
$('jumpControls').onclick=()=>{setEditor(false);$('editor').scrollIntoView?.({block:'start',behavior:'smooth'})};
let priorView='long';function enlarge(which){if(!enlarged)priorView=viewMode;showView(['profile','plan'].includes(which)?'long':which);stageViews[activeStage]=priorView;enlarged=which;$('restoreSheet').hidden=false;if(which==='profile')$('planBlock').hidden=true;if(which==='plan')$('profileBlock').hidden=true;}
for(const [id,v] of [['enlargeProfile','profile'],['enlargePlan','plan'],['enlargeBody','body'],['enlargeSection','section']])$(id).onclick=()=>enlarge(v);
$('restoreSheet').onclick=()=>showView(priorView);
for(const [id,key] of [['bodyChine','chine'],['bodySheer','sheer'],['bodyIsolate','isolate']])$(id).onchange=e=>{bodyLayers[key]=e.target.checked;if(lastModel)drawBody(lastModel)};
$('bodyPlan').addEventListener('click',e=>{if(e.target.dataset.frame)selectFrame(e.target.dataset.frame)});

function diagnosticOpen(open){$('diagnosticPopover').hidden=!open;$('diagnostics').setAttribute('aria-expanded',String(open))}
$('diagnostics').onclick=()=>diagnosticOpen($('diagnosticPopover').hidden);$('diagnostics').onmouseenter=()=>diagnosticOpen(true);$('closeDiagnostics').onclick=()=>diagnosticOpen(false);$('diagnosticPopover').onkeydown=e=>{if(e.key==='Escape')diagnosticOpen(false)};$('diagnostics').onkeydown=e=>{if(e.key==='Escape')diagnosticOpen(false)};
function updateDiagnostics(errors,warns,c){let es=[...errors,...(c?.errors||[])],ws=[...warns,...(c?.warnings||[])];let b=$('diagnostics');b.className=es.length?'error':ws.length?'warn':'';b.textContent=(es.length?'Error':ws.length?'Warning':'✓')+' '+(es.length+ws.length);$('diagnosticContent').innerHTML='<h3>Engineering diagnostics</h3>'+[['Errors',es],['Advisories',ws]].map(([label,items])=>'<h4>'+label+' ('+items.length+')</h4><ul>'+items.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>').join('')+'<p>Not fabrication-ready. No physical validation.</p>'}

$('inspectStructure').onclick=()=>{goTab('keel');showView('construction')};
function remember(){drafts.delete(renderedDraftKey);pushSnapshot(history,clone(d));redoStack=[];$('undo').disabled=false;$('redo').disabled=true}
function safe(fn){try{fn();render()}catch(e){alert(e.message);render()}}
function change(fn){let before=clone(d),prior=redoStack.slice(),h=history.slice();try{fn();refreshFrames(d);drafts.delete(renderedDraftKey);pushSnapshot(history,before);redoStack=[];render()}catch(e){d=before;history=h;redoStack=prior;alert(e.message);render()}}
function selected(){return d.lines[selectedKey].find(p=>p.id===selectedPoint)}
function frame(id){return d.frames.find(f=>f.id===id)}
function selectFrame(id){saveDraft();selectedFrame=id;render(true,false)}
function selectPoint(k,id){saveDraft();selectedKey=k;selectedPoint=id;tab='curves';let p=selected();if(p?.mode==='frame')selectedFrame=p.at;render(true,false)}
function group(p){if(p.role==='stem')return [['kz',d.lines.kz.find(q=>q.role==='stem')],['cz',d.lines.cz.find(q=>q.role==='stem')],['cy',d.lines.cy.find(q=>q.role==='stem')]];if(p.role==='bow')return [['kz',d.lines.kz.find(q=>q.role==='bow')],['sz',d.lines.sz.find(q=>q.role==='bow')],['sy',d.lines.sy.find(q=>q.role==='bow')]];return [[selectedKey,p]]}
function isLocked(p){return group(p).some(([,q])=>q?.locked)}
function syncPoint(k,p,mode,at,v){
 if(isLocked(p))throw Error('This point or a linked endpoint is locked.');
 if(k==='cy'&&p.role==='stem')v=0;if(k==='sy'&&p.role==='bow'&&v<=EPS&&d.bowDepth>EPS)throw Error('Set bow termination depth to zero before closing width.');
 if(p.role==='aft'){mode='fraction';at=0}
 if(p.role==='bow'){mode='fraction';at=1}
 if(!finite(v)||(k.endsWith('y')&&v<0))throw Error('Enter a valid nonnegative half-beam or finite elevation.');
 let x=mode==='frame'?frame(at)?.x:mode==='fraction'?at*d.length:at;
 if(!finite(x)||x<0||x>d.length||(!['aft','bow'].includes(p.role)&&!(x>0&&x<d.length)))throw Error('Point must be at a valid location inside the hull.');
 if(p.role==='stem'||p.role==='bow'){
  for(let [key,q] of group(p)){if(!q)continue;q.mode=mode;q.at=at;if(p.role==='bow'){if(key==='sy'&&k==='sy')q.v=v;else if(key==='kz'&&k.endsWith('z'))q.v=k==='kz'?v:v-d.bowDepth;else if(key==='sz'&&k.endsWith('z'))q.v=k==='kz'?v+d.bowDepth:v}else{if(key.endsWith('z')&&k.endsWith('z'))q.v=v;if(key.endsWith('y'))q.v=0}}
 }else{p.mode=mode;p.at=at;p.v=v}
}
function addPoint(k,x,mode='inches',at=x,value=null){
 let m=model(d),end=(k==='cz'||k==='cy')?m.end:d.length;if(x<=0||x>=end)throw Error('A new point must be between this curve’s endpoints.');
 let existing=d.lines[k].find(p=>Math.abs(resolveX(d,p)-x)<1e-5);
 if(existing){if(mode==='frame'&&(!existing.role||existing.role==='peak')&&!existing.locked){existing.mode=mode;existing.at=at}selectedKey=k;selectedPoint=existing.id;return existing}
 let sorted=m.c[k].points,prev=sorted.filter(p=>p.x<x).at(-1);
 if(prev?.locked)throw Error('Unlock the outgoing segment before inserting a point inside it.');let p=point(0,value===null?m.c[k].value(x):value,prev?.seg||'curve',{mode,at});d.lines[k].push(p);selectedKey=k;selectedPoint=p.id;return p;
}
function resize(L){if(!finite(L)||L<30||L>72)throw Error('Hull length must be 30–72 inches.');let f=clone(d);f.length=L;for(let k of KEYS)for(let p of f.lines[k])if(p.mode==='inches'&&p.at>L)throw Error('An absolute-distance point would lie outside the new hull. Move it first.');refreshFrames(f);let m=model(f);if(m.errors.length)throw Error(m.errors.join(' '));d=f}
const GEN_FIELDS=[['length','Hull length (″)',1],['sheerBeam','Maximum sheer beam (″)',.25],['sheerPeak','Sheer widest point (% length)',1],['sheerTransom','Transom sheer beam (″)',.25],['chineBeam','Maximum chine beam (″)',.25],['chinePeak','Chine widest point (% length)',1],['chineTransom','Transom chine beam (″)',.25],['keelAft','Aft keel Z (″)',.125],['keelRun','Straight keel ends (% length)',1],['keelRise','Transom rise (″)',.125],['aftSheer','Aft sheer Z (″)',.125],['bowSheer','Bow sheer Z (″)',.125],['chineMid','Chine Z at transition (″)',.125],['chineEnd','Chine meets stem at Z (″)',.125],['chineEndX','Chine meets stem at (% length)',1],['spacing','Frame spacing target (″)',.5]];
const PERCENT=new Set(['sheerPeak','chinePeak','keelRun','chineEndX']);
const BENCHMARK_OPTIONS = [['', 'No reference boat'], ...HULL_BENCHMARKS.map((boat, index) => [index, boat.builder + ' ' + boat.model + (boat.source_year_or_model_year ? ' (' + boat.source_year_or_model_year + ')' : '')])];
function selectedBenchmark() {
 const index = $('genReference').value;
 return index === '' ? null : HULL_BENCHMARKS[Number(index)];
}

function updateBenchmarkPreview() {
 const boat = selectedBenchmark();
 const scale = Number($('genScale').value);
 $('genReferenceControls').hidden = !boat;
 $('genUseReference').disabled = !(boat && scale > 0 && finite(scale));
 $('genUseReferenceBeam').disabled = $('genUseReference').disabled;
 if (!boat) return;
 const length = boat.hull_length_in ?? boat.loa_in;
 const lengthKind = boat.hull_length_in === null ? 'Overall length' : 'Hull length';
 const originalLength = boat.hull_length_as_published ?? boat.loa_as_published;
 const angle = boat.deadrise_deg;
 const angleLabel = angle === null ? 'Deadrise unpublished'
  : (boat.deadrise_location === 'transom' ? 'Transom deadrise ' : 'Published deadrise (location unspecified) ') + angle + '°';
 const scaled = $('genUseReference').disabled ? 'Enter a positive scale denominator.'
  : 'At 1:' + scale + ', model length ' + fmt(length / scale, 3) + '″ and published beam ' + fmt(boat.published_beam_in / scale, 3) + '″.';
 $('genReferenceSummary').innerHTML = esc(lengthKind + ' ' + originalLength + ' · Published beam ' + boat.beam_as_published + ' · ' + angleLabel + '. ' + scaled)
  + (boat.notes ? ' ' + esc(boat.notes) + '.' : '')
  + ' <a href="' + esc(boat.source_url) + '" target="_blank" rel="noopener noreferrer">Source</a>';
}

function useReferenceDimensions() {
 const boat = selectedBenchmark(), scale = Number($('genScale').value);
 if (!boat || !(scale > 0 && finite(scale))) return;
 const length = (boat.hull_length_in ?? boat.loa_in) / scale;
 if (length < 30 || length > 72) {
  alert('The scaled hull length must be 30–72 model inches. Change the reference scale.');
  return;
 }
 $('g_length').value = String(length);
 if (boat.deadrise_deg !== null) $('g_deadrise').value = String(boat.deadrise_deg);
}

function useReferenceBeam() {
 const boat = selectedBenchmark(), scale = Number($('genScale').value);
 if (!boat || !(scale > 0 && finite(scale))) return;
 const beam = boat.published_beam_in / scale;
 const priorSheer = Number($('g_sheerBeam').value);
 const transom = Number($('g_sheerTransom').value);
 if (priorSheer > 0 && finite(transom)) {
  $('g_sheerTransom').value = String(beam * transom / priorSheer);
 }
 $('g_sheerBeam').value = String(beam);
}

function initializeGeneratorAngle() {
 const halfChine = gen.chineTransom / 2;
 const rise = gen.chineAft - gen.keelAft;
 $('g_deadrise').value = halfChine > EPS ? String(Math.atan2(rise, halfChine) * 180 / Math.PI) : '';
}

function attachBenchmarkPicker() {
 $('genReference').onchange = updateBenchmarkPreview;
 $('genScale').oninput = updateBenchmarkPreview;
 $('genUseReference').onclick = useReferenceDimensions;
 $('genUseReferenceBeam').onclick = useReferenceBeam;
 initializeGeneratorAngle();
 updateBenchmarkPreview();
}

function genDialog(){gen=clone(d.params||DEFAULT);gen.length=d.length;gen.spacing=d.spacing;gen.sideCurve=d.sideCurve;
 try{let m=model(d),p=m.c.sy.points.find(x=>x.role==='peak'),c=m.c.cy.points.find(x=>x.role==='peak');Object.assign(gen,{sheerBeam:p?2*p.v:gen.sheerBeam,sheerPeak:p?p.x/d.length:gen.sheerPeak,sheerTransom:2*m.section(0).sy,chineBeam:c?2*c.v:gen.chineBeam,chinePeak:c?c.x/d.length:gen.chinePeak,chineTransom:2*m.section(0).cy,chineEnd:m.section(m.end).kz,chineEndX:m.end/d.length,keelAft:m.section(0).kz,aftSheer:m.section(0).sz,bowSheer:m.section(d.length).sz,chineAft:m.section(0).cz})}catch{}
 let basic=new Set(['length','sheerBeam','sheerTransom','chineBeam','chineTransom']);let genField=([k,n,s])=>field(n,num('g_'+k,PERCENT.has(k)?gen[k]*100:gen[k],s));$('genfields').innerHTML = '<label for="genReference">Reference boat</label><select id="genReference" class="wide">' + opts(BENCHMARK_OPTIONS, '') + '</select>'
  + '<div id="genReferenceControls" hidden><div class="fields">' + field('Reference scale (1 : N)', num('genScale', 12, 'any', 'min="0"')) + '</div>'
  + '<p class="hint" id="genReferenceSummary" aria-live="polite"></p>'
  + '<div class="row"><button id="genUseReference">Use length &amp; angle</button><button id="genUseReferenceBeam">Use beam as sheer estimate</button></div>'
  + '<p class="hint">Published beam is a proportion guide. Applying it scales the transom sheer width by the same ratio and leaves both chine widths unchanged.</p></div>'
  + '<div class="fields">' + GEN_FIELDS.filter(f=>basic.has(f[0])).map(genField).join('')
  + field('Transom deadrise (°)', num('g_deadrise', '', 'any')) + '</div>'
  + details('genAdvanced', 'Advanced starting proportions', '<div class="fields">' + GEN_FIELDS.filter(f=>!basic.has(f[0])).map(genField).join('') + '</div>');
 attachBenchmarkPicker();
 $('generator').showModal();
}
$('new').onclick=genDialog;$('cancelGen').onclick=()=>$('generator').close();
$('applyGen').onclick=()=>safe(()=>{for(let [k] of GEN_FIELDS){let v=Number($('g_'+k).value);if(!finite(v)||$('g_'+k).value==='')throw Error('All hull parameters need numeric values.');gen[k]=PERCENT.has(k)?v/100:v}
 if(gen.chineTransom>gen.chineBeam)throw Error('Transom chine beam exceeds maximum chine beam.');if(gen.sheerTransom>gen.sheerBeam)throw Error('Transom sheer beam exceeds maximum sheer beam.');if(gen.chinePeak===0&&gen.chineTransom!==gen.chineBeam)throw Error('At 0% chine peak, transom and maximum chine beam must match.');if(gen.sheerPeak===0&&gen.sheerTransom!==gen.sheerBeam)throw Error('At 0% sheer peak, transom and maximum sheer beam must match.');
 if(gen.length<30||gen.length>72||gen.sheerBeam<=0||gen.chineBeam<=0||gen.sheerTransom<0||gen.chineTransom<0||gen.sheerTransom>gen.sheerBeam||gen.chineTransom>gen.chineBeam||gen.spacing<4||gen.spacing>8||gen.sheerPeak<0||gen.sheerPeak>=1||gen.chinePeak<0||gen.chinePeak>=gen.chineEndX||gen.keelRun<=0||gen.keelRun>=gen.chineEndX||gen.chineEndX>=1||gen.chineEndX<.7||gen.keelRise<0)throw Error('Check widths, peak/transition locations and 4–8″ spacing. Peak must precede its forward endpoint; keel run must end before chine termination.');
 const angleInput = $('g_deadrise').value;
 if (angleInput !== '') {
  const angle = Number(angleInput);
  if (!finite(angle) || Math.abs(angle) >= 90) throw Error('Transom deadrise must be greater than −90° and less than 90°.');
  if (gen.chineTransom <= 2 * EPS) throw Error('Enter a positive transom chine width to set transom deadrise.');
  gen.chineAft = gen.keelAft + (gen.chineTransom / 2) * Math.tan(angle * Math.PI / 180);
 }
 let candidate=buildBase(gen);distribute(candidate,'spacing',gen.spacing);let result=model(candidate);if(result.errors.length)throw Error(result.errors.join(' '));if(!confirm('Replace the current design with this generated hull? Save a separate copy first if needed.'))return;remember();resetWorkspaceDrafts();d=candidate;selectedFrame='T';selectedPoint=null;tab='hull';$('generator').close()});
function renderProfileEditor(m){
 let x=stationX(),q=m?.section(x),pr=d.profiles[selectedFrame],ids=['T',...sortedFrames(d).map(f=>f.id),'B'];
 $('editor').innerHTML='<h2>Transverse profile</h2><select class="wide" id="profileStation">'+opts(ids.map(id=>[id,frameName(d,id)+(d.profiles[id]?' · edited':'')]),selectedFrame)+'</select><p class="hint">Edit chine-to-sheer shape independently at this station. Height is % of vertical rise; offset is half-breadth in inches relative to the straight chine–sheer chord. Positive = outboard, negative = inboard. Endpoint beams and elevations stay controlled by the longitudinal curves.</p>';
 $('profileStation').onchange=e=>selectFrame(e.target.value);
 if(!q||m.errors.length&&(!finite(q.sz)||!finite(q.sy))){$('editor').innerHTML+='<p>Resolve invalid curve positions before editing.</p>';$('profileStation').onchange=e=>selectFrame(e.target.value);return}
 if(selectedFrame==='B'&&q.sy<=EPS){$('editor').innerHTML+='<p class="hint">Point bow has no transverse surface to edit. Set a finite terminal width and depth in Hull first.</p>';$('profileStation').onchange=e=>selectFrame(e.target.value);return}
 $('editor').innerHTML+='<div class="row"><button id="straightProfile">Straight</button><button id="flareProfile">Flare</button><button id="tumbleProfile">Tumblehome</button></div><p class="hint">Flare adds an inboard concavity; tumblehome adds an outboard bulge. Actual upper inclination also depends on chine and sheer beam. Presets are editable starting shapes.</p>';
 for(let [id,type] of [['straightProfile','straight'],['flareProfile','flare'],['tumbleProfile','tumblehome']])$(id).onclick=()=>change(()=>d.profiles[selectedFrame]=profilePreset(q,type));
 if(!pr){$('editor').innerHTML+='<p class="hint">Inherited shape · no independent profile at this station.</p><button id="customProfile" class="full">Create editable profile</button>'; // Rebind after innerHTML replacement
  for(let [id,type] of [['straightProfile','straight'],['flareProfile','flare'],['tumbleProfile','tumblehome']])$(id).onclick=()=>change(()=>d.profiles[selectedFrame]=profilePreset(q,type));
  $('profileStation').onchange=e=>selectFrame(e.target.value);
  $('customProfile').onclick=()=>change(()=>{let t=.5,y=m.side(q,t)[1],offset=y-(q.cy+(q.sy-q.cy)*t);d.profiles[selectedFrame]={points:[{t:0,offset:0,seg:'curve'},{t,offset,seg:'curve'},{t:1,offset:0,seg:'curve'}]}});return;
 }
 let list=pr.points.map((p,i)=>'<tr><td>'+num('pt_'+i,fmt(p.t*100,3),1,i===0||i===pr.points.length-1?'disabled':'')+'</td><td>'+num('po_'+i,fmt(p.offset,4),.125,i===0||i===pr.points.length-1?'disabled':'')+'</td><td><select id="ps_'+i+'" '+(i===pr.points.length-1?'disabled':'')+'>'+opts([['straight','Line'],['curve','Curve']],p.seg)+'</select></td><td><button data-delete-profile="'+i+'" '+(i===0||i===pr.points.length-1?'disabled':'')+'>×</button></td></tr>').join('');
 $('editor').innerHTML+='<table class="profile-table"><thead><tr><th>Z %</th><th>Offset</th><th>Next</th><th></th></tr></thead><tbody>'+list+'</tbody></table><div class="row"><button id="applyProfile" class="primary">Apply points</button><button id="addProfile">Add pivot</button><button id="resetProfile">Inherit</button></div><p class="hint">An edited interior station becomes a mandatory geometry frame. Every internal transverse pivot creates a longitudinal stringer; supports also divide the developed arc. Changes between edited sections blend smoothly.</p>';
 $('profileStation').onchange=e=>selectFrame(e.target.value);
 for(let [id,type] of [['straightProfile','straight'],['flareProfile','flare'],['tumbleProfile','tumblehome']])$(id).onclick=()=>change(()=>d.profiles[selectedFrame]=profilePreset(q,type));
 $('applyProfile').onclick=()=>change(()=>{let points=pr.points.map((p,i)=>{let t=$('pt_'+i),off=$('po_'+i);if(t.value===''||off.value==='')throw Error('Enter numeric values.');return {t:t.value===fmt(p.t*100,3)?p.t:Number(t.value)/100,offset:off.value===fmt(p.offset,4)?p.offset:Number(off.value),seg:$('ps_'+i).value}});d.profiles[selectedFrame]=validateProfile({points})});
 $('addProfile').onclick=()=>change(()=>{if(pr.points.length>=14)throw Error('Maximum 14 profile points.');let i=0;for(let j=1;j<pr.points.length-1;j++)if(pr.points[j+1].t-pr.points[j].t>pr.points[i+1].t-pr.points[i].t)i=j;let t=(pr.points[i].t+pr.points[i+1].t)/2,offset=profileCurve(pr).value(t);pr.points.splice(i+1,0,{t,offset,seg:pr.points[i].seg});validateProfile(pr)});
 $('editor').querySelectorAll('[data-delete-profile]').forEach(b=>b.onclick=()=>change(()=>{let i=+b.dataset.deleteProfile;if(i>0&&i<pr.points.length-1)pr.points.splice(i,1)}));
 $('resetProfile').onclick=()=>change(()=>delete d.profiles[selectedFrame]);
}
function renderStructure(m){
 $('editor').innerHTML='<h2>Skeleton layout</h2><div class="fields">'+field('Maximum unsupported span (″)',num('sMax',d.maxSpan,.5,'min="4" max="8"'))+field('Maximum plank width (″)',num('sPlank',d.plankWidth,.25,'min="1" max="4"'))+'</div><div class="row"><button id="sApply" class="primary full">Update support layout</button></div><label class="check"><input type="checkbox" id="sShow" '+(d.showMembers?'checked':'')+'> Show stringers in longitudinal views</label><p class="hint">Frames: red = geometry pivots, gray = support; selected = sea green. Stringers: red = transverse pivot support, green = intermediate support. Keel/chine/sheer maintain independent references. Nominal 4″ maximum developed transverse width; no flat panel development or notch allowances.</p>';
 $('sApply').onclick=()=>change(()=>{let span=Number($('sMax').value),w=Number($('sPlank').value);if(!finite(span)||span<4||span>8||!finite(w)||w<1||w>4)throw Error('Use span 4–8″ and plank width 1–4″.');d.maxSpan=span;d.spacing=span;d.plankWidth=w;d.frameMode='spacing';refreshFrames(d)});
 $('sShow').onchange=e=>change(()=>d.showMembers=e.target.checked);
 if(m){$('editor').innerHTML+='<h3>Longitudinal rows per side</h3><div class="hint">'+m.members.map(p=>'<div><span style="color:'+memberColor(p)+'">●</span> '+esc(p.label)+'</div>').join('')+'</div><p class="hint">Max bottom strip '+fmt(m.bottomWidth,3)+'″; max topside strip '+fmt(Math.max(...m.panelWidths),3)+'″ (sampled X and arc). Closed transom reference; no solid stock cut shapes yet.</p>';
 $('sApply').onclick=()=>change(()=>{let span=Number($('sMax').value),w=Number($('sPlank').value);if(!finite(span)||span<4||span>8||!finite(w)||w<1||w>4)throw Error('Use span 4–8″ and plank width 1–4″.');d.maxSpan=span;d.spacing=span;d.plankWidth=w;d.frameMode='spacing';refreshFrames(d)});$('sShow').onchange=e=>change(()=>d.showMembers=e.target.checked)}
}
function renderKeelEditor(m){
 let k=d.keel, fields=[['width','Stock width (″)'],['height','Stock height (″)'],['slotDepth','Center slot depth (″)'],['frameThickness','Plywood thickness (″)'],['fitAllowance','Total slot clearance (″)'],['minResidual','Min raw residual (diagnostic)'],['start','Keel start X (″)'],['end','Manual end X (″)'],['offset','Underside datum offset (″)']];
 let basic=fields.slice(0,4),advanced=fields.slice(4),renderField=([key,label])=>field(label,num('k_'+key,k[key],.0625,key==='end'&&k.endMode==='auto'?'disabled':''));
 $('editor').innerHTML='<h2>Physical keel &amp; frame stock</h2><div class="fields">'+field('Material','<input id="k_material" value="'+esc(k.material)+'">')+basic.map(renderField).join('')+'</div>'+details('keelAdvanced','Advanced placement &amp; fit','<div class="fields">'+field('Keel end','<select id="k_endMode">'+opts([['auto','Straight run'],['manual','Manual X']],k.endMode)+'</select>')+advanced.map(renderField).join('')+'</div>')+'<button id="applyKeel" class="primary full">Apply keel settings</button><p class="hint">Straight underside joins theoretical keel Z at start and end, plus the datum offset. Floor is horizontal through vertical slot faces; depth measured at center. Frame landing is stock width. No reciprocal notch. Raw wood may require fairing; no cut-ready outlines.</p><p id="keelMessage" role="status" class="hint">'+(m?.construction?.stock?'Actual end X '+fmt(m.construction.stock.end,3)+'″; slot width '+fmt(m.construction.stock.slotWidth,3)+'″; nominal residual '+fmt(m.construction.stock.residual,3)+'″.':'')+'</p>';
 $('k_endMode').onchange=e=>$('k_end').disabled=e.target.value==='auto';
 $('applyKeel').onclick=()=>{try{let next={...k,material:$('k_material').value.trim(),endMode:$('k_endMode').value};for(let [key] of fields){let raw=$('k_'+key).value;if(raw===''||!finite(Number(raw)))throw Error('Enter valid '+key+'.');next[key]=Number(raw)}validateKeel(next);remember();d.keel=next;render();$('keelMessage').textContent='Keel settings applied. Review construction advisories.'}catch(e){$('keelMessage').textContent=e.message;$('keelMessage').className='warningText'}}
}
function jumpPoint(k,role){let p=role==='run'?d.lines[k].find(p=>!p.role):d.lines[k].find(p=>p.role===role);if(p){selectPoint(k,p.id);showView('long')}else{saveDraft();selectedKey=k;selectedPoint=null;goTab('curves');showView('long')}}
function renderSetup(m){
 $('editor').innerHTML='<h2>Starting hull</h2><p class="hint">Single-chine monohull starter · model inches, X from transom, Z from DWL. Use a published reference or enter your own model dimensions.</p><div class="setup-facts"><div><small>Length</small><strong>'+fmt(d.length,2)+'″</strong></div><div><small>Max sheer beam</small><strong>'+(m?fmt(m.extrema('sy').max.v*2,2)+'″':'—')+'</strong></div></div><div class="fields">'+field('Project name','<input id="projectName" maxlength="80" value="'+esc(typeof d.projectName==='string'?d.projectName:'Untitled hull')+'">')+'</div><button id="applyName" class="full">Set project name</button><div class="stage-actions" style="margin-top:12px"><button id="useStarter" class="primary">Continue with current hull</button><button id="setupNew">Generate hull / choose reference</button><button id="setupOpen">Open saved project</button><button id="duplicate">Save a separate copy</button></div>'+details('setupInfo','Project reference', '<p class="hint">Schema '+d.version+' · '+esc(d.interpolation)+' interpolation. Names are optional JSON metadata; geometry, units and existing save format are unchanged. Reference settings guide new hulls in the generator.</p>');
 $('applyName').onclick=()=>{let name=$('projectName').value.trim();if(!name)return;remember();d.projectName=name;render(true,false)};
 $('useStarter').onclick=()=>goTab('hull');$('setupNew').onclick=genDialog;$('setupOpen').onclick=()=>$('file').click();$('duplicate').onclick=()=>saveProject(true);
}
function renderShaping(m){
 $('editor').innerHTML='<h2>Section shaping</h2><p class="hint">Choose a physical station below, then edit its five dimensions. Deadrise is derived, not an independent target.</p><div class="fields">'+field('Topside curvature (0–1)',num('shapeCurve',d.sideCurve,.05,'min="0" max="1"'))+'</div><button id="applyShapeCurve" class="full">Apply inherited curvature</button><p class="hint">Independent profile anchors already in the design retain their existing behavior.</p><button id="profileAdvanced" class="full">Local profile overrides</button><button id="bowAdvanced" class="full">Bow termination controls</button>';
 $('applyShapeCurve').onclick=()=>change(()=>d.sideCurve=clamp(Number($('shapeCurve').value),0,1));$('profileAdvanced').onclick=()=>goTab('section');$('bowAdvanced').onclick=()=>goTab('hull');
}
function renderReview(m){
 const c=m?.construction,g=m?m.errors.length+' errors · '+m.warns.length+' advisories':'Unavailable',j=c?c.errors.length+' conflicts · '+c.warnings.length+' advisories':'Unavailable';
 $('editor').innerHTML='<h2>Reference design review</h2><div class="review-card"><h3>Hull geometry</h3><p>'+g+'</p><button id="reviewHull">Inspect envelope</button><button id="reviewShape">Inspect section shaping</button></div><div class="review-card"><h3>Physical frame layout</h3><p>'+d.frames.length+' interior stations'+(m?' · max bay '+fmt(Math.max(...m.gaps))+'″':'')+'</p><button id="reviewFrames">Inspect frame layout</button></div><div class="review-card"><h3>Keel &amp; reference joints</h3><p>'+j+'</p><button id="reviewKeel">Inspect joint references</button></div><h3>Reference outputs</h3><p class="hint">These files contain reference coordinates only. Existing conflict checks still gate exports. No cut outlines or build certification.</p><button id="reviewPlans" class="full">Construction plan availability</button>';
 $('reviewHull').onclick=()=>goTab('hull');$('reviewShape').onclick=()=>goTab('shaping');$('reviewFrames').onclick=()=>goTab('frames');$('reviewKeel').onclick=()=>{goTab('keel');showView('construction')};$('reviewPlans').onclick=()=>goStage('planking');
}
function renderPlans(){
 $('editor').innerHTML='<h2>Construction plans not available</h2><p>Production frame, keel and planking templates require corrected physical-reference geometry, explicit finished part outlines, fit validation and print calibration.</p><ul><li>Full-size cut patterns — deferred</li><li>Assembly drawings and material schedule — deferred</li><li>Physical fit and strength validation — not performed</li></ul><button id="plansReview" class="primary full">Back to reference exports</button>';
 $('plansReview').onclick=()=>goTab('review');
}
function renderEditor(m){
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 if(tab==='setup'){renderSetup(m)}else if(tab==='review'){renderReview(m)}else if(['planking','cabin','topside','running'].includes(tab)){$('editor').innerHTML='<h2>'+stageFor(tab).label+' — not available</h2><p>'+descriptions[tab]+'</p><p>Current drawings are reference only. No new engineering controls in this stage.</p><button id="plansReview">Reference review and exports</button>';$('plansReview').onclick=()=>goTab('review')}else if(tab==='shaping'){renderShaping(m)}else if(tab==='hull'){
  let max=k=>m?m.extrema(k).max:null;
  let sy=max('sy'),cy=max('cy');
  $('editor').innerHTML='<h2>Hull geometry</h2><div class="fields">'+field('Length (″)',num('lengthEdit',d.length,1))+field('Sheer max beam (″)',sy?'<span>'+fmt(sy.v*2)+'</span>':'—')+field('Sheer widest at X',sy?'<span>'+fmt(sy.x)+'″</span>':'—')+field('Chine max beam (″)',cy?'<span>'+fmt(cy.v*2)+'</span>':'—')+field('Chine widest at X',cy?'<span>'+fmt(cy.x)+'″</span>':'—')+field('Chine meets stem Z',m?'<span>'+fmt(m.section(m.end).kz)+'″</span>':'—')+'</div><div class="row"><button id="resize" class="full">Resize hull</button></div><h3>Adjust proportions</h3><div class="stage-actions"><button id="quickSheer">Maximum sheer control</button><button id="quickChine">Maximum chine control</button><button id="quickAft">Transom sheer beam</button><button id="quickAftChine">Transom chine beam</button><button id="quickTransomZ">Transom sheer elevation</button><button id="quickBow">Bow sheer elevation</button><button id="quickKeel">Keel rise / run · curve controls</button><button id="quickChineEnd">Chine termination</button></div>'+details('hullAdvanced','Advanced hull settings','<div class="fields">'+field('Curvature (0 straight, 1 curved)',num('sideCurve',d.sideCurve,.05,'min="0" max="1"'))+field('Longitudinal method','<select id="interp">'+opts([['bounded','Automatic bounded Hermite'],['smooth','Legacy smooth cubic'],['legacy','v0.2 shape-preserving']],d.interpolation)+'</select>')+field('Bow terminal full width (″)',num('bowWidth',m?fmt(2*m.section(d.length).sy,4):fmt(2*d.lines.sy.find(p=>p.role==='bow').v,4),.125))+field('Bow terminal depth (″)',num('bowDepth',d.bowDepth,.125))+'</div><div class="row"><button id="applyBow" class="full">Apply bow termination</button></div><p class="hint">Point bow: zero width and depth. Finite bow: width and depth produce a capped terminal section. Independent chine and sheer curves control the actual beam distribution. Edit their peak points in Curves, or generate a fresh hull from parameters.</p><button id="editParams" class="full">Generate from parameters</button>');
  for(const [id,k,role] of [['quickSheer','sy','peak'],['quickChine','cy','peak'],['quickAft','sy','aft'],['quickAftChine','cy','aft'],['quickTransomZ','sz','aft'],['quickBow','sz','bow'],['quickKeel','kz','run'],['quickChineEnd','cz','stem']])$(id).onclick=()=>jumpPoint(k,role);
  $('resize').onclick=()=>change(()=>resize(Number($('lengthEdit').value)));$('sideCurve').onchange=e=>change(()=>d.sideCurve=clamp(Number(e.target.value),0,1));$('editParams').onclick=genDialog;$('interp').onchange=e=>change(()=>d.interpolation=e.target.value);$('applyBow').onclick=()=>change(()=>{if($('bowWidth').value===''||$('bowDepth').value==='')throw Error('Enter numeric bow dimensions.');let oldW=2*d.lines.sy.find(p=>p.role==='bow').v;let w=$('bowWidth').value===fmt(oldW,4)?oldW:Number($('bowWidth').value),h=Number($('bowDepth').value);if(!finite(w)||!finite(h)||w<0||h<0||w>20||h>20||(w===0&&h!==0))throw Error('Use nonnegative width and depth; a point bow requires both zero.');let p=d.lines.sy.find(p=>p.role==='bow');if(isLocked(p))throw Error('Bow is locked.');d.bowDepth=h;p.v=w/2;d.lines.kz.find(p=>p.role==='bow').v=d.lines.sz.find(p=>p.role==='bow').v-h;});
 }else if(tab==='keel'){renderKeelEditor(m)}else if(tab==='curves'){
  let p=selected(),pts=[...d.lines[selectedKey]].sort((a,b)=>resolveX(d,a)-resolveX(d,b));
  let list=pts.map(q=>'<button data-point="'+esc(q.id)+'" class="'+(q.id===selectedPoint?'active':'')+'">'+(q.locked?'🔒 ':'')+esc(q.role|| (q.mode==='frame'?frameName(d,q.at):'Point'))+' · X '+fmt(resolveX(d,q))+' · '+fmt(selectedKey.endsWith('y')?2*q.v:q.v)+'″ <span class="tag">'+esc(q.seg)+'</span></button>').join('');
  $('editor').innerHTML='<h2>Longitudinal curves</h2><select id="key" class="wide">'+opts(KEYS.map(k=>[k,NAMES[k]]),selectedKey)+'</select><p class="hint">'+(selectedKey.endsWith('y')?'Numerical beam values are full width; plan handles lie on the half-beam.':'All Z measurements are from the design waterline.')+'</p><div class="pointList">'+list+'</div>'+details('curveAddAdvanced','Add or bind an independent control','<div class="row"><button id="newPoint">Add at X</button>'+num('addX',fmt(d.length*.5),.25)+'<button id="atFrame" '+(!frame(selectedFrame)?'disabled':'')+'>Pivot at '+frameName(d,selectedFrame)+'</button></div>');
  if(p){
   let end=p.role==='bow'||p.role==='aft',blocked=isLocked(p),mode=p.mode;
   $('editor').innerHTML+='<hr class="sep"><h3>'+esc(p.role||'Control point')+'</h3><p class="hint">X '+fmt(resolveX(d,p),3)+'″ · '+esc(p.mode)+(blocked?' · Locked':' · Editable')+'</p>'+details('curveReferenceAdvanced','Position reference &amp; binding','<div class="fields">'+field('Reference', '<select id="pointMode" '+(end||blocked?'disabled':'')+'>'+opts([['fraction','% hull length'],['inches','Inches from T'],['frame','Frame pivot']],mode)+'</select>')+
     field('Location',mode==='frame'?'<select id="pointAt" '+(end||blocked?'disabled':'')+'>'+opts(sortedFrames(d).map(f=>[f.id,frameName(d,f.id)+' · '+fmt(f.x)]),p.at)+'</select>':num('pointAt',mode==='fraction'?fmt(p.at*100,3):fmt(p.at,3),.125,end||blocked?'disabled':''))+'</div>')+'<div class="fields">'+
     field(selectedKey.endsWith('y')?'Full beam (″)':'Elevation Z (″)',num('pointVal',fmt(selectedKey.endsWith('y')?p.v*2:p.v,4),.125,blocked||(selectedKey.endsWith('y')&&p.role==='stem')?'disabled':''))+
     field('Segment to next point','<select id="segment" '+(blocked?'disabled':'')+'>'+opts([['straight','Straight'],['curve','Automatic curve'],['up','Concave upward'],['down','Concave downward'],['free','Free Hermite']],p.seg)+'</select>')+'</div><label class="check"><input type="checkbox" id="lockPoint" '+(p.locked?'checked':'')+'> Lock point and outgoing segment</label><div class="row"><button id="applyPoint" class="primary" '+(blocked?'disabled':'')+'>Apply point</button><button id="removePoint" '+(p.role||blocked?'disabled':'')+'>Remove</button></div><p class="hint">Straight segments are exact between adjacent points. Insert boundaries at either a frame, inches from transom, or percentage of hull length. A locked point takes precedence over automatic edits.</p>';
   $('pointMode').onchange=e=>{let x=resolveX(d,p),mode=e.target.value,old=$('pointAt');if(mode==='frame'){let f=sortedFrames(d).reduce((a,b)=>!a||Math.abs(b.x-x)<Math.abs(a.x-x)?b:a,null);old.outerHTML='<select id="pointAt">'+opts(sortedFrames(d).map(f=>[f.id,frameName(d,f.id)+' · '+fmt(f.x)]),f?.id)+'</select>'}else old.outerHTML=num('pointAt',mode==='fraction'?fmt(x/d.length*100,3):fmt(x,3),.125)};
   $('applyPoint').onclick=()=>change(()=>{if($('pointVal').value===''||$('pointAt').value==='')throw Error('Enter numeric point dimensions.');let mode=$('pointMode').value,raw=$('pointAt').value,at=mode===p.mode&&raw===(p.mode==='frame'?p.at:p.mode==='fraction'?fmt(p.at*100,3):fmt(p.at,3))?p.at:mode==='frame'?raw:mode==='fraction'?Number(raw)/100:Number(raw);let scale=selectedKey.endsWith('y')?2:1,rawVal=$('pointVal').value,v=rawVal===fmt(p.v*scale,4)?p.v:Number(rawVal)/scale;syncPoint(selectedKey,p,mode,at,v);p.seg=$('segment').value;if(['up','down','free'].includes(p.seg)&&d.interpolation!=='bounded')throw Error('Select Automatic bounded Hermite in Hull first.')});
   $('lockPoint').onchange=e=>change(()=>p.locked=e.target.checked);
   $('removePoint').onclick=()=>change(()=>{let prev=[...d.lines[selectedKey]].sort((a,b)=>resolveX(d,a)-resolveX(d,b)).filter(q=>resolveX(d,q)<resolveX(d,p)).at(-1);if(prev?.locked)throw Error('Unlock the preceding segment before removing its endpoint.');d.lines[selectedKey]=d.lines[selectedKey].filter(q=>q.id!==p.id);selectedPoint=null});
  }
  $('key').onchange=e=>{saveDraft();selectedKey=e.target.value;selectedPoint=null;render(true,false)};
  $('editor').querySelectorAll('[data-point]').forEach(b=>b.onclick=()=>selectPoint(selectedKey,b.dataset.point));
  $('newPoint').onclick=()=>change(()=>addPoint(selectedKey,Number($('addX').value)));
  $('atFrame').onclick=()=>change(()=>{let f=frame(selectedFrame);if(f)addPoint(selectedKey,f.x,'frame',f.id)});
 }else if(tab==='section'){renderProfileEditor(m)}else if(tab==='structure'){renderStructure(m)}else{
  const fs=sortedFrames(d),f=frame(selectedFrame),n=fs.filter(f=>activeFrame(d,f.id)).length;
  $('editor').innerHTML='<h2>Frame stations</h2><div class="fields">'+field('Distribution','<select id="distMode">'+opts([['auto','Automatic (4–8″)'],['spacing','Target spacing'],['count','Frame count']],d.frameMode)+'</select>')+field('Maximum unsupported span (″)',num('gap',d.maxSpan,.5,'min="4" max="8"'))+field('Interior count',num('count',d.targetCount||fs.length,1,'min="1" max="30"'))+'</div><div class="row"><button class="primary full" id="distribute">Distribute frames</button></div><p class="hint">'+fs.length+' interior frames · '+n+' geometry pivots. '+(m?'Bays '+fmt(Math.min(...m.gaps))+'–'+fmt(Math.max(...m.gaps))+'″.':'')+' Physical stations snap to ¼″ from transom. Frame-bound controls and section anchors are mandatory; free curve knots keep exact coordinates, with a nearby grid support. Count is a minimum. Manual frames remain during redistribution.</p><div class="frameList">'+['T',...fs.map(f=>f.id),'B'].map(id=>'<button data-frame="'+id+'" class="'+(selectedFrame===id?'active':'')+'">'+frameName(d,id)+(activeFrame(d,id)?' •':'')+'</button>').join('')+'</div>'+details('frameAddAdvanced','Add a manual frame','<div class="row">'+num('frameAdd',fmt(d.length*.5),.25)+'<button id="addFrame">Add frame</button></div>');
  if(f){$('editor').innerHTML+=details('frameEditAdvanced','Selected frame controls','<h3>'+frameName(d,f.id)+(activeFrame(d,f.id)?' · Control pivot':' · Passive')+'</h3><div class="fields">'+field('Position X (″)',num('frameX',fmt(f.x,3),.25))+'</div><div class="row"><button id="moveFrame">Move</button><button id="deleteFrame" '+(activeFrame(d,f.id)?'disabled':'')+'>Remove</button></div><p class="hint">Active pivots cannot be removed while curve points reference them. Remove or detach those points first. Moving a pivot relocates its referenced points.</p>');
   $('moveFrame').onclick=()=>change(()=>{let x=physicalX(d,$('frameX').value,f.id);if(KEYS.some(k=>d.lines[k].some(p=>p.mode==='frame'&&p.at===f.id&&isLocked(p))))throw Error('A locked curve point anchors this frame. Unlock it before moving.');if(pivotXs(d).some(q=>Math.abs(q-f.x)<EPS)&&KEYS.some(k=>d.lines[k].some(p=>p.mode!=='frame'&&Math.abs(resolveX(d,p)-f.x)<EPS)))throw Error('This frame follows an inch/percent curve control. Move that control in Curves, or bind it to this frame first.');f.manual=true;f.x=x;refreshFrames(d);let m=model(d);if(m.errors.length)throw Error(m.errors.join(' '))});
   $('deleteFrame').onclick=()=>change(()=>{if(activeFrame(d,f.id))throw Error('Detach geometry controls before removing this frame.');d.frames=d.frames.filter(q=>q.id!==f.id);selectedFrame='T'});
  }
  $('editor').querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>selectFrame(b.dataset.frame));$('distribute').onclick=()=>change(()=>{let mode=$('distMode').value,v=mode==='count'?Number($('count').value):Number($('gap').value);if((mode!=='auto'&&(!finite(v)||v<=0))||(mode==='spacing'&&(v<4||v>8))||(mode==='count'&&(v<1||v>30)))throw Error('Use 4–8″ spacing or 1–30 interior frames.');distribute(d,mode,v);if(!frame(selectedFrame)&&selectedFrame!=='T'&&selectedFrame!=='B')selectedFrame='T'});
  $('addFrame').onclick=()=>change(()=>{let x=physicalX(d,$('frameAdd').value);let f={id:uid(),x,manual:true};d.frames.push(f);selectedFrame=f.id});
 }
}
function stationX(){return selectedFrame==='T'?0:selectedFrame==='B'?d.length:frame(selectedFrame)?.x??0}
function renderStation(m){
 let x=stationX(),q=m?.section(x);if(!q){$('stationEditor').textContent='Resolve invalid curve points first.';return}
 let fields=[['kz','Keel Z'],['cz','Chine Z'],['sz','Sheer Z'],['cy','Chine beam (full)'],['sy','Sheer beam (full)']];
 let constraints=Object.fromEntries(KEYS.map(k=>[k,stationConstraint(d,m,selectedFrame,k)])),initial={};
 $('stationEditor').innerHTML='<div class="row"><select id="stationPick" class="wide">'+opts(['T',...sortedFrames(d).map(f=>f.id),'B'].map(id=>[id,frameName(d,id)+' · '+fmt(stationCoord(d,id),2)+'″']),selectedFrame)+'</select></div><div class="fields">'+fields.map(([k,n])=>{initial[k]=String(q[k]*(k.endsWith('y')?2:1));return field(n+(constraints[k]?' · '+constraints[k]:''),num('s_'+k,Number(initial[k]).toFixed(6),.125,constraints[k]?'disabled':''))}).join('')+field('Deadrise (derived)','<span>'+fmt(q.ang,1)+'°</span>')+'</div><div class="row"><button id="applyStation" class="primary full" '+(KEYS.every(k=>constraints[k])?'disabled':'')+'>Apply station dimensions</button></div><p id="stationMessage" role="status" class="hint">Only changed values are applied. Point bow elevations are linked; chine ends at stem. Invalid edits are rejected without changing your design.</p>';
 $('stationPick').onchange=e=>selectFrame(e.target.value);
 $('applyStation').onclick=()=>{try{let edits={};for(let k of KEYS){if(constraints[k])continue;let raw=$('s_'+k).value;if(raw===''||!finite(Number(raw)))throw Error('Enter a numeric '+NAMES[k]+'.');let v=Number(raw)/(k.endsWith('y')?2:1);if(Math.abs(v-q[k])>5.1e-7)edits[k]=v}
 if(!Object.keys(edits).length){$('stationMessage').textContent='No changed dimensions.';return}
 let next=applyStation4(d,selectedFrame,edits);saveDraft();let editorDraft=drafts.get(renderedDraftKey);remember();if(editorDraft)drafts.set(renderedDraftKey,editorDraft);stationDrafts.delete(selectedFrame);d=next;render();$('stationMessage').textContent='Station dimensions applied. All views updated.';
 }catch(e){$('stationMessage').textContent=e.message;$('stationMessage').className='warningText'}}
}

document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>goTab(b.dataset.tab));
$('undo').onclick=()=>{if(history.length){d=undoSnapshot(d,history,redoStack);selectedPoint=null;render()}};$('redo').onclick=()=>{if(redoStack.length){d=redoSnapshot(d,history,redoStack);selectedPoint=null;render()}};
function currentModel(){try{return model(d)}catch{return null}}
function render(full=true,refresh=true){
 let m,problem=null;try{if(refresh)refreshFrames(d);if(!frame(selectedFrame)&&!['T','B'].includes(selectedFrame))selectedFrame='T';m=model(d,!full)}catch(e){problem=e.message}
 let errors=problem?[problem]:m.errors,warns=m?.warns??[];
 $('titleMeta').textContent=(typeof d.projectName==='string'&&d.projectName?d.projectName+' · ':'')+fmt(d.length,1)+'″ hull · '+sortedFrames(d).length+' interior frames · model inches';
 updateDiagnostics(errors,warns,m?.construction);$('status').className='status '+(errors.length?'error':warns.length?'warn':'');
 $('status').innerHTML=errors.length?'<strong>Geometry conflict — values retained</strong><ul>'+errors.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':warns.length?'<strong>Geometry advisories</strong><ul>'+warns.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':'<strong>No sampled section inversions detected.</strong> Skeleton geometry only; not build-ready.';
 if(!full)$('status').innerHTML+='<p class="hint">Drag preview; full checks run when released.</p>';if(full){rememberDisclosures();$('showTheory').checked=d.showTheory;$('showConstruction').checked=d.showConstruction;renderEditor(m);finishEditor();renderStation(m);finishStation();syncWorkspace(m);$('undo').disabled=!history.length;$('redo').disabled=!redoStack.length}
 lastModel=m;renderViews(m)
}
function pointerPosition(svg,e){let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
for(let id of ['profile','plan']){
 let svg=$(id);
 svg.addEventListener('pointerdown',e=>{let p=e.target.dataset.p,k=e.target.dataset.k;if(!p){let f=e.target.dataset.frame,c=e.target.dataset.curve;if(f)selectFrame(f);else if(c){saveDraft();selectedKey=c;selectedPoint=null;tab='curves';stageViews.envelope='long';viewMode='long';render(true,false)}return}
  e.preventDefault();saveDraft();selectedKey=k;selectedPoint=p;let q=selected();tab='curves';stageViews.envelope='long';viewMode='long';if(q.mode==='frame')selectedFrame=q.at;if(isLocked(q)){render();return}
  remember();drag={id,k,p,map:clone({sc:viewMaps[id].sc,offset:viewMaps[id].offset,margin:viewMaps[id].margin,H:viewMaps[id].H}),before:clone(d)};svg.setPointerCapture(e.pointerId);svg.classList.add('drag');render()
 });
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==id)return;let pos=pointerPosition(svg,e),q=selected(),x=clamp((pos.x-drag.map.margin)/drag.map.sc,0,d.length),v=(drag.map.offset-pos.y)/drag.map.sc;
  let mode=q.mode,at=q.at;if(!q.role||q.role==='peak'||q.role==='stem'){if(mode==='fraction')at=x/d.length;else if(mode==='inches')at=x}
  if(q.role==='stem'&&drag.k.endsWith('y'))v=0;if(drag.k.endsWith('y'))v=Math.max(0,v);
  try{syncPoint(drag.k,q,mode,at,v);render(false)}catch{}
 });
 function stop(e){if(drag&&drag.id===id){if(e.type==='pointercancel'){d=drag.before;history.pop()}drag=null;svg.classList.remove('drag');render();try{svg.releasePointerCapture(e.pointerId)}catch{}}}
 svg.addEventListener('pointerup',stop);svg.addEventListener('pointercancel',stop);
}
$('showTheory').onchange=e=>change(()=>d.showTheory=e.target.checked);$('showConstruction').onchange=e=>change(()=>d.showConstruction=e.target.checked);let rot=null;$('three').addEventListener('pointerdown',e=>{rot=[e.clientX,e.clientY];$('three').setPointerCapture(e.pointerId)});$('three').addEventListener('pointermove',e=>{if(!rot)return;yaw+=(e.clientX-rot[0])*.012;pitch=clamp(pitch+(e.clientY-rot[1])*.012,-1.35,1.35);rot=[e.clientX,e.clientY];let m=currentModel();if(m)drawThree(m)});$('three').addEventListener('pointerup',()=>rot=null);$('three').addEventListener('pointercancel',()=>rot=null);$('resetView').onclick=()=>{yaw=.62;pitch=.5;let m=currentModel();if(m)drawThree(m)};
function saveProject(copy=false){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.href=url;a.download=copy?'945-hull-v04-copy.json':'945-hull-v04.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('save').onclick=()=>saveProject();
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{let obj=JSON.parse(await e.target.files[0].text());if(history.length&&!confirm('Open this project and replace the current design? Save a separate copy first if needed.'))return;if(obj.version===1&&obj.parameters){if(!confirm('v0.1 uses different hull mathematics. Create an approximate v0.2 starting hull from its main dimensions? The old geometry will not be preserved exactly.'))return;let p=obj.parameters,gen={...DEFAULT,length:p.length,sheerBeam:p.beam,sheerTransom:Math.min(p.transom,p.beam),keelRise:p.rise,keelRun:Math.min(p.run,.90),aftSheer:p.depth-1.6,bowSheer:p.bowHeight-1.6,chineBeam:p.beam*.83,chineTransom:Math.min(p.transom,p.beam)*.9};if(Object.values(gen).some(v=>!finite(v)))throw Error('Unsupported v0.1 parameters.');obj=buildBase(gen)}const legacy=obj.version===2;let approved=false;if(obj.version===2||obj.version===3){let preview=clone(obj);if(preview.version===2)seed3(preview,true);let plan=migrationPlan(preview);let msg='Update to the ¼″ station grid? Free longitudinal knots retain their exact positions. Automatic support frames are regenerated. '+(plan.length?'These anchored/manual stations move (bound curves or section profiles may change):\n'+plan.map(p=>p.name+' '+fmt(p.from,3)+'″ → '+fmt(p.to,2)+'″').join('\n'):'No anchored stations move.');if(!confirm(msg))return;approved=true;}checkDoc(obj,approved);remember();resetWorkspaceDrafts();d=obj;if(legacy)alert('v0.2 legacy interpolation preserved.');selectedPoint=null;selectedFrame='T';render()}catch(err){alert(err.message)}finally{e.target.value=''}};
 function exportSkeleton(){safe(()=>{let m=model(d),a=document.createElement('a'),url=URL.createObjectURL(new Blob([skeletonCSV(d,m)],{type:'text/csv'}));a.href=url;a.download='945-skeleton-v04.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)})}
 function exportJoints(){safe(()=>{let m=model(d),a=document.createElement('a'),url=URL.createObjectURL(new Blob([jointCSV(d,m)],{type:'text/csv'}));a.href=url;a.download='945-joint-reference-v04.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)})}
 $('exportSkeleton').onclick=exportSkeleton;$('exportJoints').onclick=exportJoints;
 $('definitions').onclick=()=>{$('definitionsPanel').hidden=!$('definitionsPanel').hidden};
render();
