import { stripTypeScriptTypes } from 'node:module';
import { cpSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
rmSync('docs',{recursive:true,force:true});
cpSync('public','docs',{recursive:true});
mkdirSync('docs/src',{recursive:true});
for(const name of readdirSync('src').filter(n=>n.endsWith('.ts'))){
  const source=readFileSync(join('src',name),'utf8');
  writeFileSync(join('docs/src',name.replace(/\.ts$/,'.js')),stripTypeScriptTypes(source,{mode:'strip'}));
}
writeFileSync('docs/.nojekyll','');
console.log('Build complete: docs/');
