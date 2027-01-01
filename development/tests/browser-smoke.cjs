const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',x=>x.accept());
 const root=path.resolve(__dirname,'..'),fixture=path.join(root,'fixtures','945HullStudio_v0.4_Example.json');
 const views=['profile','plan','bodyPlan','three','sectionView','keelView','jointView','slotView'];
 const fixtureId=JSON.parse(fs.readFileSync(fixture,'utf8')).lines.kz[0].id;
 const capture=async f=>{await page.goto(pathToFileURL(path.join(root,f)).href);await page.locator('#file').setInputFiles(fixture);await page.waitForFunction(id=>d.lines.kz[0].id===id,fixtureId);return page.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,document.getElementById(id).innerHTML])),views)};
 const old=await capture('recovery/v0.5.1/945HullStudio_v0.5.1.html'),modern=await capture('dist/945HullStudio_v0.5.2.html');assert.deepEqual(modern,old);
 assert.match(await page.title(),/v0\.5\.2/);
 const before=await page.evaluate(()=>JSON.stringify(d)),hist=await page.evaluate(()=>JSON.stringify([history,redoStack]));
 for(const s of ['structural','envelope','plans','shaping','frames','review','setup']){await page.locator('#stage_'+s).click();assert.equal(await page.evaluate(()=>activeStage),s)}
 assert.equal(await page.evaluate(()=>JSON.stringify(d)),before);assert.equal(await page.evaluate(()=>JSON.stringify([history,redoStack])),hist);
 await page.locator('#stage_structural').click();assert(!(await page.locator('#keelAdvanced').evaluate(e=>e.open)));await page.locator('#keelAdvanced summary').click();await page.locator('#k_fitAllowance').fill('.0625');await page.locator('#stage_plans').click();await page.locator('#stage_structural').click();assert.equal(await page.locator('#k_fitAllowance').inputValue(),'.0625');await page.locator('#applyKeel').click();
 await page.locator('#stage_shaping').click();const beam=await page.evaluate(()=>model(d).section(0).sy);await page.locator('#s_sy').fill(String((beam+.025)*2));await page.locator('#applyStation').click();assert(Math.abs(await page.evaluate(()=>model(d).section(0).sy)-beam-.025)<1e-7);
 await page.locator('#undo').click();assert(Math.abs(await page.evaluate(()=>model(d).section(0).sy)-beam)<1e-7);
 await page.locator('#redo').click();assert(Math.abs(await page.evaluate(()=>model(d).section(0).sy)-beam-.025)<1e-7);
 await page.locator('#viewPick').selectOption('three');await page.locator('#showConstruction').uncheck();assert.equal(await page.locator('#three [data-physical]').count(),0);await page.locator('#showConstruction').check();
 await page.locator('#stage_review').click();for(const id of ['save','exportSkeleton','exportJoints']){const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);assert(download.suggestedFilename().includes('v04'))}
 // Tablet portrait/narrow and landscape responsive navigation. Emulation is not iPad Safari.
 for(const [width,height] of [[1024,768],[768,1024],[390,844]]){await page.setViewportSize({width,height});if(width<=780){assert(await page.locator('#stagePick').isVisible());await page.locator('#stagePick').selectOption('envelope')}else await page.locator('#stage_envelope').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'horizontal page overflow '+width);await page.locator('#viewPick').selectOption('long');assert(await page.locator('#profile').isVisible())}
 assert.deepEqual(errors,[]);console.log('PASS | actual Chromium | archived SVG equality, navigation/drafts, editing/history, visibility, downloads, tablet viewport emulation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
