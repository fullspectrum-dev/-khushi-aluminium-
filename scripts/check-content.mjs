import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const manifestPath = path.join(rootDir, 'src', 'content', 'photo-manifest.ts');
const content = fs.readFileSync(manifestPath, 'utf8');

const missingMatches = [...content.matchAll(/"?filename"?:\s*['"]([^'"]+)['"][\s\S]*?"?available"?:\s*false/g)];
if (missingMatches.length > 0) {
  console.error(`check:content FAILED - ${missingMatches.length} real shop photo(s) are still missing placeholders:`);
  for (const match of missingMatches) {
    console.error(`  - raw-photos/${match[1]}`);
  }
  console.error('Save the originals into raw-photos/, run `npm run images:optimize`, and re-run `npm run check:content`.');
  process.exit(1);
}

const outDir = path.join(rootDir, 'out');
if (fs.existsSync(outDir)) {
  const forbidden = ['96253' + '63998', '96253 ' + '63998', 'kara' + 'chi', 'classic ' + 'glass', 'lorem ipsum'];
  const walk = (dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(html|js|css|xml|txt|json|webmanifest)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  for (const file of walk(outDir)) {
    const text = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const term of forbidden) {
      if (text.includes(term.toLowerCase())) {
        console.error(`check:content FAILED - forbidden string "${term}" found in ${path.relative(rootDir, file)}`);
        process.exit(1);
      }
    }
  }
}

console.log('check:content PASSED - all real shop photos are present and no forbidden strings were found.');
