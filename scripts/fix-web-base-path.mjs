// GitHub Pages serves a project repo from a subpath (/<repo-name>/), not
// domain root, but Expo's static web export hardcodes asset references as
// absolute root paths (both in index.html and inside the JS bundle itself).
// This rewrites those references to include the subpath so the deployed
// site can actually find its own assets.
import fs from 'fs';
import path from 'path';

const basePath = process.argv[2];
if (!basePath) {
  console.error('Usage: node scripts/fix-web-base-path.mjs <base-path>');
  console.error('Example: node scripts/fix-web-base-path.mjs /whatsinmyfridge');
  process.exit(1);
}
const normalizedBase = basePath.startsWith('/') ? basePath : `/${basePath}`;

const distDir = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error(`dist/ not found. Run "npm run export:web" first.`);
  process.exit(1);
}

function rewritePaths(content) {
  return content
    .replace(/(["'(])\/assets\//g, `$1${normalizedBase}/assets/`)
    .replace(/(["'(])\/_expo\//g, `$1${normalizedBase}/_expo/`)
    .replace(/(href|src)="\/favicon\.ico"/g, `$1="${normalizedBase}/favicon.ico"`);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (/\.(html|js)$/.test(entry.name)) {
      const original = fs.readFileSync(fullPath, 'utf8');
      const rewritten = rewritePaths(original);
      if (rewritten !== original) {
        fs.writeFileSync(fullPath, rewritten);
        console.log(`Rewrote asset paths in ${path.relative(distDir, fullPath)}`);
      }
    }
  }
}

walk(distDir);

// GitHub Pages runs Jekyll by default, which ignores folders starting with
// an underscore (like _expo) unless told not to.
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

// SPA fallback so a hard page reload on a sub-route doesn't 404.
fs.copyFileSync(path.join(distDir, 'index.html'), path.join(distDir, '404.html'));

console.log('Done: base path applied, .nojekyll and 404.html fallback added.');
