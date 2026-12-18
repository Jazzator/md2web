const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'md_help');
const OUT_DIR = path.join(__dirname, 'md_help_web');

// Очищаем OUT_DIR перед генерацией
if (fs.existsSync(OUT_DIR)) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
}

function walk(dir, fileList = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, fileList);
    } else if (entry.name.endsWith('.md')) {
      fileList.push(full);
    }
  }
  return fileList;
}

function copyAssets(srcDir, outDir) {
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const outPath = path.join(outDir, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(outPath, { recursive: true });
      copyAssets(srcPath, outPath);
    } else if (!entry.name.endsWith('.md')) {
      fs.copyFileSync(srcPath, outPath);
    }
  }
}

const mdFiles = walk(SRC_DIR);
const refs = {};

for (const mdFile of mdFiles) {
  const relPath = path.relative(SRC_DIR, mdFile);
  const outFile = path.join(OUT_DIR, relPath);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  let content = fs.readFileSync(mdFile, 'utf-8');
  const fileRefs = { fig: {}, tbl: {} };
  let figCounter = 1;
  let tblCounter = 1;

  // ПРОХОД 1: собираем все ID рисунков (в порядке появления)
  const figIdRegex = /\{#fig:([a-zA-Z0-9_-]+)/g;
  let m;
  while ((m = figIdRegex.exec(content)) !== null) {
    const id = m[1];
    if (!fileRefs.fig[id]) {
      fileRefs.fig[id] = figCounter++;
    }
  }

  // ПРОХОД 2: собираем все ID таблиц (в порядке появления)
  const tblIdRegex = /\{#tbl:([a-zA-Z0-9_-]+)/g;
  while ((m = tblIdRegex.exec(content)) !== null) {
    const id = m[1];
    if (!fileRefs.tbl[id]) {
      fileRefs.tbl[id] = tblCounter++;
    }
  }

  // ПРОХОД 3: заменяем картинки с атрибутами на картинки с якорем
  content = content.replace(/!\[([^\]]*)\]\(([^)]+)\)\{#fig:([a-zA-Z0-9_-]+)([^}]*)\}/g, (match, alt, src, id, attrs) => {
    const num = fileRefs.fig[id];
    return `<a id="fig-${id}"></a>\n\n![${alt}](${src})\n\n*Рисунок ${num} — ${alt}*`;
  });

  // ПРОХОД 4: заменяем подписи к таблицам
  content = content.replace(/^:\s*-\s*(.+?)\s*\{#tbl:([a-zA-Z0-9_-]+)([^}]*)\}\s*$/gm, (match, title, id, attrs) => {
    return `<a id="tbl-${id}"></a>\n\n**Таблица ${fileRefs.tbl[id]}** — ${title}`;
  });

  // ПРОХОД 5: заменяем ссылки (теперь номера уже известны)
  content = content.replace(/\[@fig:([a-zA-Z0-9_-]+)\]/g, (match, id) => {
    const num = fileRefs.fig[id] || '?';
    return `<a href="#fig-${id}">рис. ${num}</a>`;
  });

  content = content.replace(/\[@tbl:([a-zA-Z0-9_-]+)\]/g, (match, id) => {
    const num = fileRefs.tbl[id] || '?';
    return `<a href="#tbl-${id}">табл. ${num}</a>`;
  });

  fs.writeFileSync(outFile, content, 'utf-8');
  refs[relPath] = fileRefs;
}

copyAssets(SRC_DIR, OUT_DIR);
fs.writeFileSync(path.join(__dirname, 'refs.json'), JSON.stringify(refs, null, 2), 'utf-8');

console.log(`Обработано ${mdFiles.length} файлов.`);