const fs = require('fs');
const fn = 'src/components/Dashboard.tsx';
let txt = fs.readFileSync(fn, 'utf8');

// There are weird invisible chars or differences in whitespace, 
// so let's match the block around them and slice.
// We know they are inside the <button> tags.

// 1. Banknote
txt = txt.replace(/<button[^>]+title="Bank & Loans"[^>]*>[\s\S]*?hasOverdueLoan/, `<button
                            onClick={() => { setIsBankOpen(true); setIsMenuOpen(false); setIsNotifOpen(false); }}
                            title="Bank & Loans"
                            className="relative bg-amber-900/40 hover:bg-amber-800/60 border border-amber-700/60 text-amber-300 hover:text-white px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            <Banknote size={20} className="inline mb-0.5" />
                            {hasOverdueLoan`);

// 2. Settings Menu
txt = txt.replace(/Menu [^\n<]+/, 'Menu <Settings size={16} className="inline ml-1" />');

fs.writeFileSync(fn, txt, 'utf8');
console.log('Fixed');
