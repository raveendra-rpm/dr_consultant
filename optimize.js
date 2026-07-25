const fs = require('fs');
const path = require('path');

const htmlMap = {
  'index.html': '/',
  'book_online.html': '/book-online',
  'blog.html': '/blog',
  'campaign.html': '/campaign',
  'login.html': '/login',
  'privacy.html': '/privacy',
  'refund.html': '/refund',
  'terms.html': '/terms',
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Fix .html links
  for (const [html, route] of Object.entries(htmlMap)) {
    const regex = new RegExp(`href=["']${html}["']`, 'g');
    if (regex.test(content)) {
      content = content.replace(regex, `href="${route}"`);
      changed = true;
    }
  }

  // 2. Replace internal <a> with <Link>
  // We match <a href="..."> where href doesn't start with http, mailto, tel
  // We need to avoid replacing external links or script tags
  const aTagRegex = /<a\s+([^>]*?)href=["'](?!http|mailto|tel)([^"']+)["']([^>]*?)>/g;
  if (aTagRegex.test(content)) {
    content = content.replace(aTagRegex, '<Link $1href="$2"$3>');
    content = content.replace(/<\/a>/g, '</Link>');
    
    // Add import if not present
    if (!content.includes("import Link from 'next/link'") && !content.includes('import Link from "next/link"')) {
      content = `import Link from 'next/link';\n` + content;
    }
    changed = true;
  }

  // 3. Replace <img> with <Image>
  const imgRegex = /<img\s+([^>]*?)src=["']([^"']+)["']([^>]*?)\/?>/g;
  if (imgRegex.test(content)) {
    content = content.replace(imgRegex, (match, before, src, after) => {
      // Fix paths (assets/ -> /assets/, images/ -> /images/)
      let newSrc = src;
      if (newSrc.startsWith('assets/')) newSrc = '/' + newSrc;
      if (newSrc.startsWith('images/')) newSrc = '/' + newSrc;
      
      // Add width and height to prevent Next.js errors.
      // We use a large dimension to maintain resolution, style.css handles responsive scaling
      // Add priority to specific above-the-fold images
      let isPriority = newSrc.includes('dr_divya.jpeg') ? ' priority' : '';
      
      // Clean up attributes
      let attrs = (before + ' ' + after).replace(/\s+/g, ' ').trim();
      
      return `<Image src="${newSrc}" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} ${attrs}${isPriority} />`;
    });
    
    // Add import if not present
    if (!content.includes("import Image from 'next/image'") && !content.includes('import Image from "next/image"')) {
      content = `import Image from 'next/image';\n` + content;
    }
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log('Optimized:', filePath);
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
