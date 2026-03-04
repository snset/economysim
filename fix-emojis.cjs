const fs = require('fs');
const path = require('path');
const file = path.resolve('c:/Users/musta/.gemini/antigravity/scratch/economy-sim/src/components/Dashboard.tsx');

let txt = fs.readFileSync(file, 'utf8');

// 🏢 Company Name
txt = txt.replace(/<h1[^>]*>[\s\S]*?companyName \|\| "Economy Simulator"}[\s\S]*?<\/h1>/, `<h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">\n                            🏢 {companyName || "Economy Simulator"}\n                        </h1>`);

// ⏸ ▶ Time Controls
txt = txt.replace(/{\s*speed: (\d+),\s*label:\s*"[^"]+",\s*title:\s*"([^"]+)"\s*}/g, (m, speed, title) => {
    let l = '';
    if (speed === '0') l = '⏸';
    if (speed === '1') l = '▶';
    if (speed === '2') l = '▶▶';
    if (speed === '3') l = '▶▶▶';
    return `{ speed: ${speed}, label: "${l}", title: "${title}" }`;
});

// 🏦 Bank Button
txt = txt.replace(/<button[^>]+title="Bank & Loans"[^>]*>[\s\S]*?hasOverdueLoan/g, `<button
                            onClick={() => { setIsBankOpen(true); setIsMenuOpen(false); setIsNotifOpen(false); }}
                            title="Bank & Loans"
                            className="relative bg-amber-900/40 hover:bg-amber-800/60 border border-amber-700/60 text-amber-300 hover:text-white px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            🏦
                            {hasOverdueLoan`);

// 🔔 Executive Assistant Button
txt = txt.replace(/<button[^>]+title="Executive Assistant"[^>]*>[\s\S]*?hasUnread/g, `<button
                            onClick={() => { setIsNotifOpen(!isNotifOpen); setIsMenuOpen(false); }}
                            title="Executive Assistant"
                            className="relative bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            🔔
                            {hasUnread`);

// ⚙️ Menu Button
txt = txt.replace(/Menu[^\n<]*?<\/button>/, 'Menu ⚙️\n                        </button>');

// 💾 Quick Save
txt = txt.replace(/[^\n<]*? Quick Save \(Slot \{currentSaveSlot\}\)/, `\t\t\t\t\t\t\t\t\t\t💾 Quick Save (Slot {currentSaveSlot})`);

// 📁 Save As...
txt = txt.replace(/[^\n<]+ Save As\.\.\./, `\t\t\t\t\t\t\t\t\t\t📁 Save As...`);

// 🚪 Exit to Main Menu
txt = txt.replace(/[^\n<]+ Exit to Main Menu/, `\t\t\t\t\t\t\t\t\t\t🚪 Exit to Main Menu`);

// 💾 Slot Save
txt = txt.replace(/[^\n<]+ Slot 0\{slot\} \{currentSaveSlot === slot \? '\(Current\)' : ''\}/, `\t\t\t\t\t\t\t\t\t\t💾 Slot 0{slot} {currentSaveSlot === slot ? '(Current)' : ''}`);

// 🌍 Global B2B Market
txt = txt.replace(/[^\n<]+ Global B2B Market/, '                                🌍 Global B2B Market');

fs.writeFileSync(file, txt, 'utf8');
console.log('Fixed emojies');
