const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.join(__dirname, '../contexts/LanguageContext.tsx'), 'utf8');

// Extract all keys and check their content to see if languages are swapped.
const arMatch = content.match(/ar:\s*\{([\s\S]*?)\n\s*\},\s*en:/);
const enMatch = content.match(/en:\s*\{([\s\S]*?)\n\s*\},\s*fr:/);

if (arMatch && enMatch) {
    const arBlock = arMatch[1];
    const enBlock = enMatch[1];

    const arLines = arBlock.split('\n').filter(l => l.includes('": "'));
    const enLines = enBlock.split('\n').filter(l => l.includes('": "'));

    console.log('--- Arabic keys containing unexpected English letters ---');
    arLines.forEach(line => {
        const valMatch = line.match(/": "(.*?)"/);
        if (valMatch) {
            const val = valMatch[1];
            // Filter out brand names
            if (/[a-zA-Z]/.test(val) && !/React|Horr|SEO|Fortune|DZD|USD/.test(val)) {
                console.log(line.trim());
            }
        }
    });

    console.log('\n--- English keys containing Arabic letters ---');
    enLines.forEach(line => {
        const valMatch = line.match(/": "(.*?)"/);
        if (valMatch) {
            const val = valMatch[1];
            if (/[\u0600-\u06FF]/.test(val)) {
                console.log(line.trim());
            }
        }
    });
} else {
    console.log('Could not match blocks');
}
