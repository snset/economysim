const fs = require('fs');

function migrateDashboard() {
    let t = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

    // Add import statement at the top
    if (!t.includes('lucide-react')) {
        t = t.replace('import { useState } from "react";', 'import { useState } from "react";\nimport { Building2, Pause, Play, FastForward, Navigation, Banknote, Bell, Settings, Save, FolderOpen, LogOut, Globe, Circle, ArrowRight, Minus } from "lucide-react";');
    }

    // 🏢 {companyName || "Economy Simulator"} -> <Building2 className="w-8 h-8 text-indigo-400" /> {companyName}
    t = t.replace(/🏢 \{companyName \|\| "Economy Simulator"\}/, '<Building2 className="w-8 h-8 text-indigo-400 flex-shrink-0" /> {companyName || "Economy Simulator"}');

    // Time controls - we pass strings to btn.label in map?
    // Let's modify the map array directly:
    // { speed: 0, label: "⏸", title: "Pause" }, -> { speed: 0, label: <Pause size={16} />, title: "Pause" },
    t = t.replace(/"⏸"/g, '<Pause size={16} />');
    t = t.replace(/"▶"/g, '<Play size={16} />');
    t = t.replace(/"▶▶"/g, '<FastForward size={16} />');
    t = t.replace(/"▶▶▶"/g, '<Navigation size={14} className="rotate-90" />');

    // Bank
    t = t.replace(/🏦/g, '<Banknote size={20} />');

    // Bell
    t = t.replace(/🔔/g, '<Bell size={20} />');

    // Menu
    t = t.replace(/Menu ⚙️/g, 'Menu <Settings size={16} className="inline ml-1" />');

    // Saves
    t = t.replace(/💾 Quick Save/g, '<Save size={16} className="inline mr-2" /> Quick Save');
    t = t.replace(/📁 Save As.../g, '<FolderOpen size={16} className="inline mr-2" /> Save As...');
    t = t.replace(/🚪 Exit to Main Menu/g, '<LogOut size={16} className="inline mr-2" /> Exit to Main Menu');
    t = t.replace(/💾 Slot/g, '<Save size={16} className="inline mr-2" /> Slot');

    // Globe
    t = t.replace(/🌍 Global B2B Market/g, '<Globe size={20} className="inline mr-2" /> Global B2B Market');

    // Emojis for halting
    t = t.replace(/'⚙️'/g, '<Settings size={16} className="inline mr-1 opacity-70" />');
    t = t.replace(/'🛑'/g, '<Circle size={16} className="inline mr-1 text-red-500 fill-red-500" />');
    t = t.replace(/'💤'/g, '<Circle size={16} className="inline mr-1 text-slate-500 fill-slate-500" />');

    // Fix the flex rendering of halting: {f.status === 'producing' ? <Settings/> : ...} {f.type.toUpperCase()}
    // Because they were strings, it was just text. Now they are JSX, which is fine inside a gap-2 flex.

    // Dots in Warehouse / Globe Market: "Ensure the small yellow/red status dots are styled correctly with CSS and not using special font characters that are failing to load."
    // Maybe they want <Circle className="w-2 h-2 text-amber-500 fill-amber-500" /> ?
    // In Dashboard: <div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"></div>
    t = t.replace(/<div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0"><\/div>/g, '<Circle size={10} className="text-amber-500 fill-amber-500 flex-shrink-0" />');

    // In Dashboard remaining symbols: â†’ and âˆ’ were handled by fix-emojis? No, I only did explicit replace.
    // If they exist:
    t = t.replace(/â†’/g, '<ArrowRight size={14} className="text-amber-400" />');
    t = t.replace(/âˆ’/g, '<Minus size={12} />');

    fs.writeFileSync('src/components/Dashboard.tsx', t, 'utf8');
    console.log('Dashboard migrated');
}

function migrateBankModal() {
    let t = fs.readFileSync('src/components/BankModal.tsx', 'utf8');

    if (!t.includes('lucide-react')) {
        t = t.replace('import { useState } from \'react\';', 'import { useState } from \'react\';\nimport { Banknote, X } from "lucide-react";');
    }

    t = t.replace(/<span className="text-2xl">🏦<\/span>/, '<Banknote size={28} className="text-amber-500" />');
    t = t.replace(/>✕<\/button>/, '><X size={20} /></button>');

    // Loan Date Logic: Add "Status: Prepaid - No payments due for [X] months"
    // Find: Due: <span className={loan.isOverdue ? 'text-red-400 font-bold' : 'text-slate-300'}>Day {loan.nextDueDate}</span>
    // We add block below it inside the <p className="text-xs text-slate-400 mt-0.5"> ... </p> parent, wait nextDueDate is inside a <p>.
    // Better to append it AFTER the <p> tag.

    const searchStr = `Day {loan.nextDueDate}</span>\n                                                    </p>`;
    const replaceStr = `Day {loan.nextDueDate}</span>\n                                                    </p>\n                                                    {Math.floor((loan.nextDueDate - dayCounter) / 30) >= 1 && (\n                                                        <p className="text-[10px] text-emerald-400 font-bold mt-1 bg-emerald-950/30 inline-block px-1.5 py-0.5 rounded">\n                                                            Status: Prepaid - No payments due for {Math.floor((loan.nextDueDate - dayCounter) / 30)} month{Math.floor((loan.nextDueDate - dayCounter) / 30) > 1 ? 's' : ''}\n                                                        </p>\n                                                    )}`;

    if (t.includes(searchStr)) {
        t = t.replace(searchStr, replaceStr);
    } else {
        console.log('Could not find loan due date string in BankModal');
    }

    fs.writeFileSync('src/components/BankModal.tsx', t, 'utf8');
    console.log('BankModal migrated');
}

migrateDashboard();
migrateBankModal();
