import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(process.cwd(), '..');
const distDir = path.join(rootDir, 'build');
const publicDir = path.join(process.cwd(), 'public');

function rimraf(targetPath) {
  if (!fs.existsSync(targetPath)) return;
  for (const entry of fs.readdirSync(targetPath)) {
    const full = path.join(targetPath, entry);
    const stat = fs.lstatSync(full);
    if (stat.isDirectory()) {
      rimraf(full);
    } else {
      fs.unlinkSync(full);
    }
  }
  fs.rmdirSync(targetPath);
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const s = path.join(src, entry);
    const d = path.join(dest, entry);
    const stat = fs.lstatSync(s);
    if (stat.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

if (!fs.existsSync(distDir)) {
  console.error('dist not found. Run frontend build first.');
  process.exit(1);
}

if (fs.existsSync(publicDir)) rimraf(publicDir);
fs.mkdirSync(publicDir, { recursive: true });
copyDir(distDir, publicDir);
console.log('Copied frontend dist to server/public');


