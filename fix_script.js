const fs = require('fs');
let c = fs.readFileSync('public/script.js', 'utf8');
c = c.replace('window.initDrDivyaScripts();// --- BOOKING WIDGET LOGIC ---', '\n\n// --- BOOKING WIDGET LOGIC ---');
if (!c.trim().endsWith('window.initDrDivyaScripts();')) {
  c += '\nwindow.initDrDivyaScripts();\n';
}
fs.writeFileSync('public/script.js', c);
