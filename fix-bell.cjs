const fs = require('fs');
const fn = 'src/components/Dashboard.tsx';
let txt = fs.readFileSync(fn, 'utf8');

txt = txt.replace(/<button[^>]+title="Executive Assistant"[^>]*>[\s\S]*?hasUnread/, `<button
                            onClick={() => { setIsNotifOpen(!isNotifOpen); setIsMenuOpen(false); }}
                            title="Executive Assistant"
                            className="relative bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            <Bell size={20} className="inline mb-0.5" />
                            {hasUnread`);

fs.writeFileSync(fn, txt, 'utf8');
console.log('Fixed Bell');
