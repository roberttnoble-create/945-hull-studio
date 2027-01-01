// Validation against the exact embedded v0.3 JavaScript, no dependencies beyond Node.
// Run: node 945HullStudio_v0.3_validation.cjs [path-to-HTML] [path-to-v0.2-recovery]
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path'),crypto=require('crypto');
const htmlPath=process.argv[2]||path.join(__dirname,'../dist/945HullStudio_v0.5.3.html'),v3Path=process.argv[3]||path.join(__dirname,'../recovery/945HullStudio_v0.3_Recovery.html');
const html=fs.readFileSync(htmlPath,'utf8'),js=html.split('<script>')[1].split('</script>')[0];
new Function(js);
let tests=0,fail=0;
function report(name,fn){try{let note=fn();console.log('PASS | '+name+(note?' | '+note:''));tests++}catch(e){fail++;console.log('FAIL | '+name+' | '+e.message)}}
report('syntax and v0.3 preserved byte hash',()=>{assert.equal(crypto.createHash('sha256').update(fs.readFileSync(v3Path)).digest('hex'),'3d0e6376f6613cbd69af219b9846330c37f4b5c239a1cf963da16bf0328437ee');return 'v0.4 syntax valid; v0.3 SHA-256 unchanged'});
// Strict lightweight DOM stub for exercising render and click handlers. Not a browser layout test.
const elements=new Map(),dialogs=[];
class El{
 constructor(tag='div',attrs={}){this.tag=tag;this.attrs=attrs;this.id=attrs.id||'';this.type=attrs.type||'';this.hidden='hidden'in attrs;this.open='open'in attrs;this.dataset={};for(let [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=v;this.value=attrs.value||'';this.checked='checked'in attrs;this.disabled='disabled'in attrs;this.children=[];this.classList={toggle(){},add(){},remove(){}}}
 set innerHTML(s){this._html=s;this.children=parse(s||'');}
 get innerHTML(){return this._html||''}
 set textContent(s){this._text=s}
 get textContent(){return this._text||''}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this['on'+k]=v}
 querySelectorAll(s){if(s==='input[id],select[id],textarea[id]')return this.children.filter(c=>['input','select','textarea'].includes(c.tag)&&c.id);if(s==='details[id]')return this.children.filter(c=>c.tag==='details'&&c.id);let a=s.match(/^\[data-([^\]]+)\]$/);if(!a)return [];return this.children.filter(c=>('data-'+a[1])in c.attrs)}
 showModal(){}close(){}click(){if(this.onclick)this.onclick({target:this})}
}
function parse(markup){let all=[];for(let m of markup.matchAll(/<([a-zA-Z][\w-]*)([^>]*?)>/g)){let attrs={};for(let a of m[2].matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))attrs[a[1]]=a[2]??a[3]??a[4]??'';let e=new El(m[1],attrs);if(attrs.id){elements.set(attrs.id,e);if(m[1]==='select'){let rest=markup.slice(m.index+m[0].length),body=rest.split('</select>')[0],sel=body.match(/<option value="([^"]*)" selected/)||body.match(/<option value="([^"]*)"/);e.value=sel?.[1]||''}}all.push(e)}return all}
const root=parse(html.split('<script>')[0]);
const document={getElementById:id=>elements.get(id)||null,querySelectorAll:s=>root.filter(x=>s==='[data-tab]'&&x.dataset.tab!==undefined),createElement:tag=>new El(tag)};
const ctx=vm.createContext({console,performance,assert,document,alert:v=>dialogs.push(v),confirm:()=>true,URL,Blob,setTimeout});
function run(s){return vm.runInContext(s,ctx)}
const click=id=>{let e=elements.get(id);assert(e,'missing '+id);e.click()};
const read=id=>elements.get(id);
const go=id=>{const map={structural:'keel',envelope:'hull',shaping:'shaping',review:'review',frames:'frames'};if(map[id])run('goTab('+JSON.stringify(map[id])+')');else click('stage_'+(id==='plans'?'planking':id))};
const doc=()=>run('JSON.stringify(d)');
const hist=()=>run('JSON.stringify([history,redoStack])');
report('UX-01 setup and default hull path',()=>{run(js);assert.equal(run('tab'),'setup');assert.equal(read('stageTitle').textContent,'Bounding dimensions');assert(read('editor').innerHTML.includes('Continue with current hull'));let before=doc();click('useStarter');assert.equal(run('tab'),'hull');assert.equal(doc(),before);assert(read('editor').innerHTML.includes('quickSheer'));return 'default usable without generator/advanced inputs'});
report('UX-02 unrestricted navigation and no document/history mutation',()=>{let before=doc(),h=hist();for(let s of ['setup','skeleton','planking','cabin','topside','running','setup']){go(s);assert.equal(run('activeStage'),s);assert.equal(doc(),before);assert.equal(hist(),h);}click('nextStage');assert.equal(run('activeStage'),'skeleton');click('prevStage');assert.equal(run('activeStage'),'setup');return 'all six stages in non-linear order, exact serialized document and undo/redo unchanged'});
report('UX-02 drawing views and per-stage preference',()=>{go('envelope');let before=doc(),h=hist();for(let view of ['body','section','three','construction','stations','long','all']){read('viewPick').onchange({target:{value:view}});assert.equal(run('viewMode'),view);for(let v of ['long','body','section','three','construction','stations'])assert.equal(read('view_'+v).hidden,view!=='all'&&view!==v,v);}read('viewPick').onchange({target:{value:'body'}});go('planking');go('envelope');assert.equal(run('viewMode'),'body');assert.equal(doc(),before);assert.equal(hist(),h);return 'all views functional, per-stage view restored, no engineering mutation'});
report('UX-03 keel basic/advanced and draft retention across stages',()=>{go('structural');assert.equal(read('keelAdvanced').open,false);read('keelAdvanced').open=true;let before=doc();read('k_fitAllowance').value='0.0625';go('plans');go('structural');assert.equal(read('k_fitAllowance').value,'0.0625');assert.equal(read('keelAdvanced').open,true);assert.equal(doc(),before);click('applyKeel');assert.equal(run('d.keel.fitAllowance'),.0625);assert.equal(read('keelAdvanced').open,true);let changed=doc();go('setup');go('structural');assert.equal(doc(),changed);assert.equal(read('k_fitAllowance').value,'0.0625');return 'collapse/navigation does not commit; local override applies and persists'});
report('UX-04 envelope shortcut and precise point apply / synchronized drawings',()=>{go('envelope');run("goTab('hull')");click('quickSheer');assert.equal(run('selectedKey'),'sy');assert.equal(run('selected().role'),'peak');assert.equal(read('curveReferenceAdvanced').open,false);let before=run('selected().v'),svg=read('plan').innerHTML;read('pointVal').value=String((before+.1)*2);click('applyPoint');assert(Math.abs(run('selected().v')-before-.1)<1e-7);assert.notEqual(read('plan').innerHTML,svg);return 'existing point edit path and synchronized plan SVG'});
report('UX-03/06 curve reference draft and stage traversal',()=>{let before=doc(),h=hist();read('curveReferenceAdvanced').open=true;read('pointVal').value='11.1234';go('planking');go('skeleton');assert.equal(run('tab'),'curves');assert.equal(read('pointVal').value,'11.1234');assert.equal(read('curveReferenceAdvanced').open,true);assert.equal(doc(),before);assert.equal(hist(),h);return 'draft and local disclosure preserved; no history mutation'});
report('UX-04/05 station draft survives later stage and rejected apply',()=>{run("goTab('shaping');selectFrame('T')");let before=doc();read('s_sy').value='-1';go('plans');go('shaping');assert.equal(read('s_sy').value,'-1');click('applyStation');assert.equal(doc(),before);assert(read('stationMessage').textContent.length>0);assert.equal(read('s_sy').value,'-1');return 'invalid station value retained, document unchanged'});
report('UX-07 stale draft explicit restore',()=>{run("goTab('hull')");read('lengthEdit').value='50';go('structural');read('k_width').value='.625';click('applyKeel');go('envelope');assert.equal(read('draftActions').hidden,false);assert.notEqual(read('lengthEdit').value,'50');click('restoreDraft');assert.equal(read('lengthEdit').value,'50');return 'earlier draft retained but not silently reapplied to changed project'});
report('UX-06 engineering undo/redo survives navigation',()=>{let after=doc();go('plans');click('undo');let before=doc();assert.notEqual(before,after);go('setup');click('redo');assert.equal(doc(),after);return 'actual history handlers restored exact project state'});
report('UX-05 review and unavailable plans distinct',()=>{go('review');assert.equal(read('referenceExports').hidden,false);assert(read('editor').innerHTML.includes('Inspect joint references'));click('reviewKeel');assert.equal(run('activeStage'),'skeleton');assert.equal(run('viewMode'),'construction');go('plans');assert.equal(read('referenceExports').hidden,true);assert(read('editor').innerHTML.includes('not available'));assert(read('workspaceAlert').innerHTML.includes('Not fabrication-ready'));return 'diagnostics always accessible; no fictitious production export'});
report('SYS-03 project name metadata round-trip',()=>{go('setup');read('projectName').value='Guided test hull';click('applyName');assert.equal(run('d.projectName'),'Guided test hull');assert.equal(run('checkDoc(clone(d)).projectName'),'Guided test hull');return 'optional non-engineering name metadata preserved by schema 4'});
report('UX-01 generator simple defaults and advanced controls present',()=>{click('setupNew');assert(read('genfields').innerHTML.includes('genAdvanced'));assert(read('g_length'));assert(read('g_keelRun'));click('applyGen');assert.equal(run('tab'),'hull');assert.equal(run('d.version'),4);return 'legacy generator uses all underlying fields; basic path functional'});
report('UX-03 hidden curve reference retains exact position on value-only apply',()=>{run("d=buildBase(DEFAULT);let pk=d.lines.sy.find(p=>p.role==='peak');pk.at=.430001234567;pk.v=6.01234567;tab='curves';selectedKey='sy';selectedPoint=pk.id;resetWorkspaceDrafts();render()");let before=run('selected().at');read('pointVal').value='12.05';click('applyPoint');assert.equal(run('selected().at'),before);assert.equal(run('selected().v'),6.025);return 'rounded hidden coordinate is not reparsed'});
report('OV frame overlays, isolation and immutable presentation state',()=>{let before=doc(),h=hist();run("goTab('frames')");let svg=()=>read('bodyPlan').innerHTML;assert.equal((svg().match(/data-frame=/g)||[]).length,run('d.frames.length+2'));assert(!svg().includes('data-layer='));read('bodyChine').onchange({target:{checked:true}});assert(svg().includes('data-layer="chine"'));assert(!svg().includes('data-layer="sheer"'));read('bodySheer').onchange({target:{checked:true}});assert(svg().includes('data-layer="sheer"'));read('bodyIsolate').onchange({target:{checked:true}});assert.equal((svg().match(/data-frame=/g)||[]).length,1);read('bodyIsolate').onchange({target:{checked:false}});assert.equal(doc(),before);assert.equal(hist(),h)});
report('DG diagnostic counts match model',()=>{let m=run('lastModel');assert.equal(read('diagnostics').textContent.split(' ').pop(),String(m.errors.length+m.warns.length+m.construction.errors.length+m.construction.warnings.length));click('diagnostics');assert.equal(read('diagnosticPopover').hidden,false);click('closeDiagnostics');assert.equal(read('diagnosticPopover').hidden,true)});
report('Reference hull generator preserves independent widths and applies a transom angle',()=>{
 const before=doc(),historyBefore=hist();
 click('stage_setup');click('setupNew');
 const select=read('genReference');
 select.value=String(run("HULL_BENCHMARKS.findIndex(boat => boat.builder === 'Hinckley' && boat.model === 'Picnic Boat 40')"));
 select.onchange();
 assert.match(read('genReferenceSummary').innerHTML,/Hull length 39 ft 10 in/);
 assert.match(read('genReferenceSummary').innerHTML,/Transom deadrise 19°/);
 const initialChine=read('g_chineBeam').value, initialTransomChine=read('g_chineTransom').value;
 const initialSheer=read('g_sheerBeam').value;
 click('genUseReference');
 assert.equal(Number(read('g_length').value),478/12);
 assert.equal(Number(read('g_deadrise').value),19);
 assert.equal(read('g_sheerBeam').value,initialSheer);
 click('genUseReferenceBeam');
 assert.equal(Number(read('g_sheerBeam').value),154/12);
 assert.equal(read('g_chineBeam').value,initialChine);
 assert.equal(read('g_chineTransom').value,initialTransomChine);
 assert.equal(doc(),before);
 assert.equal(hist(),historyBefore);
 read('g_sheerBeam').value='13';
 read('g_chineBeam').value='10.5';
 read('g_chineTransom').value='8';
 click('applyGen');
 assert.ok(Math.abs(run('model(d).section(0).ang')-19)<1e-9);
 assert.equal(run('d.params.sheerBeam'),13);
 assert.equal(run('d.params.chineBeam'),10.5);
 assert.equal(run('d.params.chineTransom'),8);
 assert.equal(run('checkDoc(JSON.parse(JSON.stringify(d))).version'),4);
});
report('Reference without deadrise leaves the entered angle intact',()=>{
 click('stage_setup');click('setupNew');
 const select=read('genReference');
 select.value=String(run("HULL_BENCHMARKS.findIndex(boat => boat.builder === 'Sabre')"));
 select.onchange();
 assert.match(read('genReferenceSummary').innerHTML,/Deadrise unpublished/);
 read('g_deadrise').value='22';
 click('genUseReference');
 assert.equal(read('g_deadrise').value,'22');
 click('cancelGen');
});
console.log('TOTAL | '+tests+' passed, '+fail+' failed');if(fail)process.exitCode=1;
