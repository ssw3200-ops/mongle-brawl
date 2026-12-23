import { stripTypeScriptTypes } from 'node:module';
import { cpSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
rmSync('docs',{recursive:true,force:true});
cpSync('public','docs',{recursive:true});
mkdirSync('docs/src',{recursive:true});
for(const name of readdirSync('src').filter(n=>n.endsWith('.ts'))){
  const source=readFileSync(join('src',name),'utf8');
  const compiled=stripTypeScriptTypes(source,{mode:'strip'}).replace(/(from\s+['"]\.\/[^'"?]+\.js)(['"])/g,'$1?v=04$2');
  writeFileSync(join('docs/src',name.replace(/\.ts$/,'.js')),compiled);
}
writeFileSync('docs/.nojekyll','');
console.log('Build complete: docs/');
