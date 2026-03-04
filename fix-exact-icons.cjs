const fs = require('fs');
const fn = 'src/components/Dashboard.tsx';
let lines = fs.readFileSync(fn, 'utf8').split('\n');

// Line 112 is Banknote
if (lines[111].includes('ğŸ ¦')) {
    lines[111] = '                            <Banknote size={24} className="mb-0.5" />';
}

// Line 180 is Menu
if (lines[179].includes('Menu âš™ï¸ ')) {
    lines[179] = '                            Menu <Settings size={18} className="inline ml-1" />';
}

fs.writeFileSync(fn, lines.join('\n'), 'utf8');
console.log('Fixed lines 112 and 180');
