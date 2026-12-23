import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const skipDirs = new Set(['node_modules', 'target', 'dist', '.git', '.idea', 'build']);
const allowedExt = new Set(['.java', '.ts', '.tsx', '.css', '.html', '.sql', '.yml', '.yaml', '.json', '.md', '.mjs', '.xml', '.Dockerfile']);

const stats = { totalFiles: 0, totalLines: 0, nonEmptyLines: 0, byArea: {} };

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile()) {
      if (entry.name === 'package-lock.json') continue;
      const ext = path.extname(entry.name) || entry.name;
      if (!allowedExt.has(ext) && entry.name !== 'Dockerfile') continue;
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      const nonEmpty = lines.filter((l) => l.trim().length > 0).length;
      const rel = path.relative(root, full).replace(/\\/g, '/');
      const area = rel.includes('/') ? rel.split('/')[0] : 'root';
      stats.totalFiles += 1;
      stats.totalLines += lines.length;
      stats.nonEmptyLines += nonEmpty;
      stats.byArea[area] = (stats.byArea[area] || 0) + nonEmpty;
    }
  }
}

walk(root);
console.log(JSON.stringify(stats, null, 2));
