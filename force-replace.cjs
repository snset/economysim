const fs = require('fs');
const fn = 'src/components/Dashboard.tsx';
let lines = fs.readFileSync(fn, 'utf8').split('\n');

// Force-overwrite exactly at the array index regardless of content.
lines[111] = '                            <Banknote size={24} className="mb-0.5" />\r';
lines[179] = '                            Menu <Settings size={18} className="inline ml-1" />\r';

fs.writeFileSync(fn, lines.join('\n'), 'utf8');
console.log('Force-replaced lines 112 and 180.');
