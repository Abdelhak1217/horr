const fs = require('fs');
const path = require('path');

const contextPath = path.join(__dirname, '../contexts/LanguageContext.tsx');
let content = fs.readFileSync(contextPath, 'utf8');
const keys = require('./keys2.json');

// Helper to inject keys
function injectKeys(lang, block) {
  const match = content.match(new RegExp(`${lang}:\\s*\\{`));
  if (match) {
    const lines = [];
    for (const [k, v] of Object.entries(block)) {
      lines.push(`    "${k}": "${v.replace(/"/g, '\\"')}",`);
    }
    const injection = match[0] + '\n' + lines.join('\n');
    content = content.replace(match[0], injection);
  }
}

injectKeys('en', keys.en);
injectKeys('ar', keys.ar);
injectKeys('fr', keys.fr);

fs.writeFileSync(contextPath, content);
console.log('LanguageContext.tsx updated');
