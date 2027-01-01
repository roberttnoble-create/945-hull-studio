// Dependency-free deterministic classic-script bundle; CommonJS modules also run directly in Node.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,src=path.join(root,'src');
const files=fs.readdirSync(src).filter(n=>n.endsWith('.cjs')).sort();
const defs=files.map(n=>JSON.stringify('./'+n)+':function(module,exports,require){\n'+fs.readFileSync(path.join(src,n),'utf8')+'\n}').join(',\n');
const loader='const require = (()=>{\nconst modules={'+defs+'};\nconst cache=Object.create(null);\nfunction load(id){if(cache[id])return cache[id].exports;if(!Object.hasOwn(modules,id))throw Error("Unknown bundled module "+id);const module={exports:{}};cache[id]=module;modules[id](module,module.exports,load);return module.exports;}\nreturn load;\n})();\n';
const script="'use strict';\n"+loader+fs.readFileSync(path.join(src,'app.js'),'utf8');
if(/<\/script/i.test(script))throw Error('Unexpected script close');
new Function(script);
const shell=fs.readFileSync(path.join(src,'shell.html'),'utf8');
if(shell.split('<!-- BUNDLE -->').length!==2)throw Error('Bundle marker missing or repeated');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
const output=path.join(root,'dist','945HullStudio_v0.5.3.html');
fs.writeFileSync(output,shell.replace('<!-- BUNDLE -->',()=>'<script>'+script+'</script>'));
console.log(output);
