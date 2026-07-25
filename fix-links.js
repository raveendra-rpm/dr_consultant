const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Revert all Link tags back to <a> tags globally
  if (content.includes('<Link ') || content.includes('</Link>')) {
    content = content.replace(/<Link\s/g, '<a ');
    content = content.replace(/<\/Link>/g, '</a>');
    changed = true;
  }

  // 2. We want to convert local links back to <Link>.
  // Local links are those where href starts with '/' or '#' or is a relative path.
  // We'll use a regex that matches <a> tags but we need to handle the closing tag.
  // Since regex can't easily match nested tags to find the closing tag, 
  // we will replace them manually by looking for <a href="/..."> and finding the NEXT </a>.
  // Wait, that might fail if there are nested <a> tags (which is invalid HTML anyway).
  // Assuming no nested <a> tags:
  
  const aRegex = /<a\s+([^>]*?)href=["'](\/|#)([^"']*)["']([^>]*?)>([\s\S]*?)<\/a>/g;
  
  if (aRegex.test(content)) {
    content = content.replace(aRegex, '<Link $1href="$2$3"$4>$5</Link>');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed:', filePath);
  }
}

function walkDir(dir) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath);
    } else if (dirPath.endsWith('.tsx')) {
      processFile(dirPath);
    }
  });
}

walkDir('app');
walkDir('components');
