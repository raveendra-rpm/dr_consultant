const fs = require('fs');
const path = require('path');

function processFile(fp) {
  let c = fs.readFileSync(fp, 'utf8');
  let changed = false;
  
  if (c.includes('<Navbar />')) {
    c = c.replace(/<Navbar \/>\s*/g, '');
    c = c.replace(/import Navbar from '.*?';\n?/g, '');
    changed = true;
  }
  
  if (c.includes('<Footer />')) {
    c = c.replace(/<Footer \/>\s*/g, '');
    c = c.replace(/import Footer from '.*?';\n?/g, '');
    changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(fp, c);
    console.log('Cleaned', fp);
  }
}

function walkDir(dir) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath);
    } else if (dirPath.endsWith('.tsx') && dirPath !== 'app\\layout.tsx' && dirPath !== 'app/layout.tsx') {
      processFile(dirPath);
    }
  });
}

walkDir('app');
