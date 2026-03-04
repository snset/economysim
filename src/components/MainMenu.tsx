import { useState, useEffect } from "react";
import { useEconomyStore } from "../store/useEconomyStore";

interface SaveSlotInfo {
    slot: number;
    companyName: string;
    dayCounter: number;
    playerCash: number;
    isEmpty: boolean;
}

export default function MainMenu() {
    const startNewGame = useEconomyStore(s => s.startNewGame);
    const loadGame = useEconomyStore(s => s.loadGame);

    const [phase, setPhase] = useState<'INTRO_1' | 'INTRO_2' | 'MENU' | 'NEW_GAME' | 'LOAD_GAME'>('INTRO_1');

    // New Game Form State
    const [companyName, setCompanyName] = useState("");
    const [ceoName, setCeoName] = useState("");
    const [startingCapital, setStartingCapital] = useState(500_000);

    // Save Slots State
    const [slots, setSlots] = useState<SaveSlotInfo[]>([]);

    useEffect(() => {
        // Intro Cinematic Timing
        const t1 = setTimeout(() => setPhase('INTRO_2'), 2000);
        const t2 = setTimeout(() => setPhase('MENU'), 4500);
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    // Helper to format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
    };

    const handleLoadFlow = () => {
        // Read LocalStorage
        const currentSlots: SaveSlotInfo[] = [];
        for (let i = 1; i <= 3; i++) {
            const data = localStorage.getItem(`economy-sim-save-${i}`);
            if (data) {
                try {
                    const parsed = JSON.parse(data);
                    currentSlots.push({
                        slot: i,
                        isEmpty: false,
                        companyName: parsed.companyName || "Unknown Corp",
                        dayCounter: parsed.dayCounter || 1,
                        playerCash: parsed.playerCash || 0
                    });
                } catch {
                    currentSlots.push({ slot: i, isEmpty: true, companyName: "", dayCounter: 0, playerCash: 0 });
                }
            } else {
                currentSlots.push({ slot: i, isEmpty: true, companyName: "", dayCounter: 0, playerCash: 0 });
            }
        }
        setSlots(currentSlots);
        setPhase('LOAD_GAME');
    };

    const handleStartNewGame = (e: React.FormEvent) => {
        e.preventDefault();
        startNewGame(companyName || "Marpuc Megacorp", ceoName || "John Doe", startingCapital);
    };

    const handleDeleteSave = (slot: number) => {
        if (confirm(`Are you sure you want to delete Slot ${slot}?`)) {
            localStorage.removeItem(`economy-sim-save-${slot}`);
            handleLoadFlow(); // refresh
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center text-slate-200 overflow-hidden relative selection:bg-indigo-500/30">

            {/* Cinematic Background effect */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(50,50,80,0.1),transparent_70%)] pointer-events-none" />

            {/* Cinematic Intro Phase */}
            {(phase === 'INTRO_1' || phase === 'INTRO_2') && (
                <div className="flex flex-col items-center justify-center z-10">
                    <h1
                        className={`text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-500 transition-all duration-1000 transform [text-shadow:0_10px_30px_rgba(0,0,0,0.8)] ${phase === 'INTRO_1' ? 'translate-y-10 opacity-0 scale-95' : 'translate-y-0 opacity-100 scale-100'}`}
                    >
                        Economy Simulator
                    </h1>

                    <p
                        className={`mt-4 text-sm md:text-base font-semibold tracking-[0.2em] uppercase text-indigo-400/80 transition-all duration-1000 delay-500 transform ${phase === 'INTRO_2' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                    >
                        A Marpuc Games Production
                    </p>
                </div>
            )}

            {/* Main Menu Phase */}
            {phase === 'MENU' && (
                <div className="z-10 flex flex-col items-center animate-in fade-in zoom-in-95 duration-700">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white mb-2 shadow-black drop-shadow-2xl">
                        Economy Simulator
                    </h1>
                    <p className="text-xs uppercase tracking-[0.3em] text-indigo-400/60 mb-16 font-semibold shadow-black drop-shadow-md">Marpuc Games</p>

                    <div className="flex flex-col gap-4 w-64">
                        <button
                            onClick={() => setPhase('NEW_GAME')}
                            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold py-4 px-6 rounded-lg transition-all focus:ring-2 focus:ring-indigo-500 hover:scale-105 active:scale-95 shadow-xl hover:shadow-indigo-900/20"
                        >
                            New Game
                        </button>
                        <button
                            onClick={handleLoadFlow}
                            className="bg-[#0f0f13] hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold py-4 px-6 rounded-lg transition-all focus:ring-2 focus:ring-indigo-500 hover:scale-105 active:scale-95 shadow-xl"
                        >
                            Load Game
                        </button>
                    </div>
                </div>
            )}

            {/* New Game Setup Phase */}
            {phase === 'NEW_GAME' && (
                <div className="z-10 bg-slate-900/80 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-md w-full max-w-md animate-in slide-in-from-bottom-8 fade-in duration-500">
                    <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-800 pb-4">Corporate Charter</h2>

                    <form onSubmit={handleStartNewGame} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Company Name</label>
                            <input
                                required
                                value={companyName}
                                onChange={e => setCompanyName(e.target.value)}
                                placeholder="e.g., OmniCorp Industries"
                                className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">CEO Name</label>
                            <input
                                required
                                value={ceoName}
                                onChange={e => setCeoName(e.target.value)}
                                placeholder="e.g., Jane Doe"
                                className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            />
                        </div>

                        <div className="flex flex-col gap-2 mb-4">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Initial Venture Capital</label>
                            <div className="grid grid-cols-3 gap-2">
                                {[500_000, 1_000_000, 5_000_000].map(amt => (
                                    <button
                                        type="button"
                                        key={amt}
                                        onClick={() => setStartingCapital(amt)}
                                        className={`py-3 px-2 rounded-lg text-xs font-bold transition-all border ${startingCapital === amt ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'}`}
                                    >
                                        ${amt >= 1000000 ? `${amt / 1000000}M` : `${amt / 1000}k`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={() => setPhase('MENU')}
                                className="text-sm font-semibold text-slate-500 hover:text-white transition"
                            >
                                ← Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-6 rounded-lg transition-all shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5"
                            >
                                Initialize Operation
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Load Game Phase */}
            {phase === 'LOAD_GAME' && (
                <div className="z-10 bg-slate-900/80 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-md w-full max-w-lg animate-in slide-in-from-bottom-8 fade-in duration-500">
                    <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-800 pb-4">Secure Storage</h2>

                    <div className="flex flex-col gap-4 mb-8">
                        {slots.map((s) => (
                            <div key={s.slot} className={`p-4 rounded-xl border flex justify-between items-center transition-all ${s.isEmpty ? 'bg-slate-950/50 border-slate-800/50' : 'bg-slate-800 border-slate-700 hover:border-indigo-500/50 shadow-md'}`}>
                                <div className="flex flex-col">
                                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">Slot 0{s.slot}</span>
                                    {s.isEmpty ? (
                                        <span className="text-slate-600 italic font-semibold">Empty Record</span>
                                    ) : (
                                        <>
                                            <span className="text-lg font-bold text-white">{s.companyName}</span>
                                            <div className="flex gap-3 text-xs text-slate-400 mt-1 font-medium">
                                                <span>Day {s.dayCounter}</span>
                                                <span>•</span>
                                                <span className={s.playerCash >= 0 ? "text-emerald-400/80" : "text-red-400/80"}>{formatCurrency(s.playerCash)}</span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {!s.isEmpty && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => loadGame(s.slot)}
                                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded transition"
                                        >
                                            Load
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSave(s.slot)}
                                            className="bg-red-900/40 hover:bg-red-800 text-red-500 hover:text-white font-bold py-2 px-3 rounded transition"
                                            title="Delete Save"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-start">
                        <button
                            onClick={() => setPhase('MENU')}
                            className="text-sm font-semibold text-slate-500 hover:text-white transition"
                        >
                            ← Back to Main Menu
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
