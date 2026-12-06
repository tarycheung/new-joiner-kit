import {mkdir,cp,copyFile} from 'node:fs/promises';
const dir=process.argv.includes('--dev')?'docs/public/tools/proposal-generator':'docs/.vitepress/dist/tools/proposal-generator';
await mkdir(dir+'/pdfjs',{recursive:true});
for(const f of ['proposal-engine.mjs','proposal-presets.json'])await copyFile('docs/.vitepress/theme/data/'+f,dir+'/'+f);
for(const f of ['pdf.mjs','pdf.worker.mjs'])await copyFile('node_modules/pdfjs-dist/build/'+f,dir+'/pdfjs/'+f);
for(const f of ['cmaps','standard_fonts'])await cp('node_modules/pdfjs-dist/'+f,dir+'/pdfjs/'+f,{recursive:true});
