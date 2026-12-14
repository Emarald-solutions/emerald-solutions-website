const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUBLIC_OUT = path.join(ROOT, 'public');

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

// Compile static Tailwind CSS locally so production never relies on render-blocking cdn.tailwindcss.com
const tailwindBin = path.join(
  ROOT,
  'node_modules',
  '@tailwindcss',
  'cli',
  'dist',
  'index.mjs'
);
const tailwindInput = path.join(ROOT, 'src', 'styles', 'tailwind.css');
const tailwindOutput = path.join(ROOT, 'assets', 'css', 'tailwind.css');
if (fs.existsSync(tailwindInput) && fs.existsSync(tailwindBin)) {
  execFileSync(
    process.execPath,
    [tailwindBin, '-i', tailwindInput, '-o', tailwindOutput, '--minify'],
    { cwd: ROOT, stdio: 'inherit' }
  );
}

function copySiteTo(targetDir, cleanFirst) {
  if (cleanFirst) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  fs.mkdirSync(targetDir, { recursive: true });

  const staticFiles = ['index.html', 'robots.txt', 'sitemap.xml'];
  for (const file of staticFiles) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(targetDir, file));
    }
  }

  const staticDirs = ['assets', path.join('src', 'assets')];
  for (const dir of staticDirs) {
    const src = path.join(ROOT, dir);
    if (fs.existsSync(src)) {
      const dest = path.join(targetDir, dir);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  }
}

// Build clean dist/ output and mirror into public/ in case a host dashboard points to public/
copySiteTo(DIST, true);
copySiteTo(PUBLIC_OUT, false);

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  throw new Error('Build failed: dist/index.html was not generated.');
}
if (!fs.existsSync(path.join(PUBLIC_OUT, 'index.html'))) {
  throw new Error('Build failed: public/index.html was not generated.');
}

console.log('Static build complete -> dist/ and public/');
