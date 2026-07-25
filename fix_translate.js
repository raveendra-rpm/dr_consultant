const fs = require('fs');
let c = fs.readFileSync('public/google-translate.js', 'utf8');

// Replace the DOMContentLoaded block
c = c.replace(/document\.addEventListener\("DOMContentLoaded", \(\) => {/g, 'window.initGoogleTranslate = function() {');
c = c.replace(/\}\);\s*\}\)\(\);/g, '}\n\n// Run it immediately if possible\nif (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", window.initGoogleTranslate); } else { setTimeout(window.initGoogleTranslate, 100); }\n})();');

fs.writeFileSync('public/google-translate.js', c);
console.log('Fixed google-translate.js');
