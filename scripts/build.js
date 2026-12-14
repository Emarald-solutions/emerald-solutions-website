const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const JS_FILES_TO_CHECK = [
  'server.js',
  'assets/js/store-data.js',
  'assets/js/store-logic.js',
  'assets/js/carousel-math.js',
  'assets/js/hero-carousel.js',
  'assets/js/hero-3d-scene.js',
  'assets/js/main.js',
];

for (const relPath of JS_FILES_TO_CHECK) {
  const absPath = path.join(ROOT, relPath);
  if (fs.existsSync(absPath)) {
    execFileSync(process.execPath, ['-c', absPath], { stdio: 'inherit' });
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const STATIC_FILES = ['index.html', 'robots.txt', 'sitemap.xml'];
for (const file of STATIC_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, file));
  }
}

const STATIC_DIRS = ['assets', path.join('src', 'assets')];
for (const dir of STATIC_DIRS) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) {
    const dest = path.join(DIST, dir);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
  }
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  throw new Error('Build failed: dist/index.html was not generated.');
}

console.log('Static build complete -> dist/');
