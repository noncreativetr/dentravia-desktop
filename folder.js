// Röntgen klasörü: the one folder the person chose in Windows' own folder window. Dentravia's page may ask for the list
// of its pictures and read them, nothing else: no other folder, no other file type, and nothing is written.
const fs = require('node:fs/promises');
const path = require('node:path');

const PICTURE = /\.(jpe?g|png|bmp|tiff?)$/i, DEPTH = 3, MAX_FILES = 20000, MAX_BYTES = 60 * 1024 * 1024;

async function listPictures(root) {
  const found = [];
  const walk = async (dir, depth) => {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      if (found.length >= MAX_FILES) return;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (depth < DEPTH) await walk(full, depth + 1); }
      // Links are not followed: they may point outside the folder.
      else if (entry.isFile() && PICTURE.test(entry.name)) {
        const info = await fs.stat(full).catch(() => null);
        if (info) found.push({ path: path.relative(root, full), size: info.size, mtime: info.mtimeMs });
      }
    }
  };
  await walk(root, 1);
  return found;
}

async function readPicture(root, relative) {
  const full = path.resolve(root, String(relative)), base = path.resolve(root);
  if (!full.startsWith(base.endsWith(path.sep) ? base : base + path.sep) || !PICTURE.test(full)) throw new Error('Bu dosya okunamaz.');
  // The real place of the file, after any link on the way, must be inside the folder too.
  const [real, realBase] = await Promise.all([fs.realpath(full), fs.realpath(base)]);
  if (!real.startsWith(realBase.endsWith(path.sep) ? realBase : realBase + path.sep)) throw new Error('Bu dosya okunamaz.');
  const info = await fs.stat(real);
  if (!info.isFile() || info.size > MAX_BYTES) throw new Error('Dosya çok büyük.');
  return fs.readFile(real);
}
module.exports = { listPictures, readPicture };
