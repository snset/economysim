import { useState } from "react";
import { Building2, Pause, Play, FastForward, Navigation, Banknote, Bell, Settings, Save, FolderOpen, LogOut, Globe, Circle, ArrowRight, Minus } from "lucide-react";
import { useEconomyStore } from "../store/useEconomyStore";
import { useGameLoop } from "../hooks/useGameLoop";
import BankModal from "./BankModal";

/** Format a number as USD currency, capped to 2 decimals for smaller prices */
function formatCurrency(amount: number): string {
    // Use 2 decimal places if the value could be fractional (< 1000, or is fractional)
    const hasCents = amount < 1000 || amount % 1 !== 0;
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: hasCents ? 2 : 0,
        maximumFractionDigits: hasCents ? 2 : 0,
    }).format(amount);
}

/** Format a Date as a readable string */
function formatDate(date: Date): string {
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export default function Dashboard() {
    // Inject the game loop
    useGameLoop();

    const [activeTab, setActiveTab] = useState<'All' | 'Agriculture' | 'Heavy Industry' | 'Retail'>('All');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSaveAsOpen, setIsSaveAsOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isBankOpen, setIsBankOpen] = useState(false);
    // Tracks the trade quantity per market resource: { Wheat: 100, Bread: 50, ... }
    const [tradeQuantities, setTradeQuantities] = useState<Record<string, number>>({});

    const inGameDate = useEconomyStore((s) => s.inGameDate);
    const dayCounter = useEconomyStore((s) => s.dayCounter);
    const hour = useEconomyStore((s) => s.hour);
    const gameSpeed = useEconomyStore((s) => s.gameSpeed);

    const playerCash = useEconomyStore((s) => s.playerCash);
    const facilities = useEconomyStore((s) => s.playerFacilities);
    const warehouse = useEconomyStore((s) => s.warehouse);
    const logs = useEconomyStore((s) => s.logs);
    const globalMarket = useEconomyStore((s) => s.globalMarket);
    const companyName = useEconomyStore((s) => s.companyName);
    const ceoName = useEconomyStore((s) => s.ceoName);
    const currentSaveSlot = useEconomyStore((s) => s.currentSaveSlot);
    const notifications = useEconomyStore((s) => s.notifications);

    const setGameSpeed = useEconomyStore((s) => s.setGameSpeed);
    const toggleAutoBuy = useEconomyStore((s) => s.toggleAutoBuy);
    const setRetailPrice = useEconomyStore((s) => s.setRetailPrice);
    const buyFacility = useEconomyStore((s) => s.buyFacility);
    const hireWorker = useEconomyStore((s) => s.hireWorker);
    const fireWorker = useEconomyStore((s) => s.fireWorker);
    const setMarketingBudget = useEconomyStore((s) => s.setMarketingBudget);
    const toggleAutoSellOutputs = useEconomyStore((s) => s.toggleAutoSellOutputs);
    const saveGame = useEconomyStore((s) => s.saveGame);
    const exitToMenu = useEconomyStore((s) => s.exitToMenu);
    const manualTrade = useEconomyStore((s) => s.manualTrade);
    const markAllNotificationsRead = useEconomyStore((s) => s.markAllNotificationsRead);
    const activeLoans = useEconomyStore((s) => s.activeLoans);

    const hasUnread = notifications.some(n => !n.read);
    const hasOverdueLoan = activeLoans.some(l => l.isOverdue);

    return (
        <>
            <div className="min-h-screen bg-slate-900 p-6 text-slate-200">
                {/* â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                <header className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                            <Building2 className="w-8 h-8 text-indigo-400 flex-shrink-0" /> {companyName || "Economy Simulator"}
                        </h1>
                        <p className="text-sm text-slate-400 font-medium ml-10 mt-1">CEO: <span className="text-indigo-400">{ceoName || "Unregistered"}</span></p>
                    </div>

                    {/* Time Controls */}
                    <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700 shadow-sm">
                        {[
                            { speed: 0, label: <Pause size={16} />, title: "Pause" },
                            { speed: 1, label: <Play size={16} />, title: "Normal (1x)" },
                            { speed: 2, label: <FastForward size={16} />, title: "Fast (2x)" },
                            { speed: 3, label: <Navigation size={14} className="rotate-90" />, title: "Ultra (3x)" },
                        ].map((btn) => (
                            <button
                                key={btn.speed}
                                title={btn.title}
                                onClick={() => setGameSpeed(btn.speed)}
                                className={`px-4 py-2 font-bold transition-colors rounded-md text-sm ${gameSpeed === btn.speed
                                    ? "bg-amber-500 text-slate-900 shadow"
                                    : "text-slate-400 hover:bg-slate-700 hover:text-white"
                                    }`}
                            >
                                {btn.label}
                            </button>
                        ))}
                    </div>

                    {/* Bank Button */}
                    <div className="relative">
                        <button
                            onClick={() => { setIsBankOpen(true); setIsMenuOpen(false); setIsNotifOpen(false); }}
                            title="Bank & Loans"
                            className="relative bg-amber-900/40 hover:bg-amber-800/60 border border-amber-700/60 text-amber-300 hover:text-white px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            <Banknote size={24} className="mb-0.5" />
                            {hasOverdueLoan && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-slate-900 animate-pulse" />
                            )}
                        </button>
                    </div>

                    {/* Bell / Executive Assistant */}
                    <div className="relative">
                        <button
                            onClick={() => { setIsNotifOpen(!isNotifOpen); setIsMenuOpen(false); }}
                            title="Executive Assistant"
                            className="relative bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg font-bold shadow-sm transition text-lg"
                        >
                            <Bell size={22} />
                            {hasUnread && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-slate-900 animate-pulse" />
                            )}
                        </button>

                        {isNotifOpen && (
                            <div className="absolute right-0 mt-2 w-96 bg-slate-900 rounded-xl shadow-2xl border border-slate-700 overflow-hidden z-50">
                                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800/80">
                                    <div>
                                        <h3 className="text-sm font-bold text-white">Executive Assistant</h3>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5">{notifications.length} messages</p>
                                    </div>
                                    {hasUnread && (
                                        <button
                                            onClick={markAllNotificationsRead}
                                            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="max-h-96 overflow-y-auto divide-y divide-slate-800">
                                    {notifications.length === 0 ? (
                                        <p className="text-slate-500 text-xs italic text-center py-8">No notifications yet. The Assistant will alert you of supply chain issues and file monthly reports.</p>
                                    ) : (
                                        notifications.map(notif => (
                                            <div
                                                key={notif.id}
                                                className={`flex gap-3 px-4 py-3 transition hover:bg-slate-800/50 border-l-2 ${notif.type === 'accountant' ? 'border-amber-500' :
                                                    notif.type === 'alert' ? 'border-red-500' : 'border-indigo-500'
                                                    } ${notif.read ? 'opacity-60' : ''}`}
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-slate-200 leading-relaxed">{notif.message}</p>
                                                    <p className="text-[10px] text-slate-500 mt-1">{new Date(notif.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                                {!notif.read && (
                                                    <div className="w-2 h-2 rounded-full bg-red-400 mt-1 flex-shrink-0" />
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* In-Game Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-4 py-2 rounded-lg font-bold shadow-sm transition"
                        >
                            Menu <Settings size={18} className="inline ml-1" />
                        </button>

                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-56 bg-slate-800 rounded-lg shadow-xl border border-slate-700 overflow-hidden z-50">
                                {currentSaveSlot !== null && (
                                    <button
                                        onClick={() => { saveGame(currentSaveSlot!); setIsMenuOpen(false); }}
                                        className="w-full text-left px-4 py-3 text-sm text-slate-200 hover:bg-indigo-600 transition"
                                    >
                                        <Save size={16} className="inline mr-2" /> Quick Save (Slot {currentSaveSlot})
                                    </button>
                                )}
                                <button
                                    onClick={() => { setIsMenuOpen(false); setIsSaveAsOpen(true); }}
                                    className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-700 transition"
                                >
                                    <FolderOpen size={16} className="inline mr-2" /> Save As...
                                </button>
                                <button
                                    onClick={() => { exitToMenu(); setIsMenuOpen(false); }}
                                    className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-900/50 transition border-t border-slate-700"
                                >
                                    <LogOut size={16} className="inline mr-2" /> Exit to Main Menu
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* â”€â”€ Save As Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                {isSaveAsOpen && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setIsSaveAsOpen(false)}>
                        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-72 shadow-2xl" onClick={e => e.stopPropagation()}>
                            <h3 className="text-lg font-bold text-white mb-4">Save As...</h3>
                            <div className="flex flex-col gap-2">
                                {[1, 2, 3].map(slot => (
                                    <button
                                        key={slot}
                                        onClick={() => { saveGame(slot); setIsSaveAsOpen(false); }}
                                        className="w-full text-left px-4 py-3 rounded-lg bg-slate-800 hover:bg-indigo-600 border border-slate-700 text-sm font-semibold text-slate-200 transition"
                                    >
                                        <Save size={16} className="inline mr-2" /> Slot 0{slot} {currentSaveSlot === slot ? '(Current)' : ''}
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => setIsSaveAsOpen(false)} className="mt-4 text-xs text-slate-500 hover:text-white w-full text-center">Cancel</button>
                        </div>
                    </div>
                )}

                {/* â”€â”€ Top stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="col-span-1 lg:col-span-2 rounded-xl border border-slate-700 bg-slate-800 p-5 flex flex-col justify-center">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">
                            In-Game Clock
                        </p>
                        <div className="flex items-baseline gap-4">
                            <p className="text-3xl font-bold text-white">
                                Day {dayCounter} - {hour.toString().padStart(2, '0')}:00
                            </p>
                            <p className="text-sm text-slate-400 font-medium">
                                {formatDate(inGameDate)}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            Corporate Treasury
                        </p>
                        <p className={`mt-1 text-3xl font-bold ${playerCash >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                            {formatCurrency(playerCash)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-blue-900/50 bg-slate-800/80 p-5 hidden lg:block">
                        <p className="text-xs font-medium uppercase tracking-wider text-blue-400">
                            Global Market Focus
                        </p>
                        {globalMarket.slice(0, 2).map(item => (
                            <div key={item.resource} className="flex justify-between mt-2 items-center">
                                <span className="font-semibold text-slate-300">{item.resource}</span>
                                <div className="flex gap-2 text-xs font-bold">
                                    <span className="text-red-300 bg-red-900/40 px-2 py-0.5 rounded" title="Cost to Buy via Auto-Buy">
                                        Buy: {formatCurrency(item.buyPrice)}
                                    </span>
                                    <span className="text-emerald-300 bg-emerald-900/40 px-2 py-0.5 rounded" title="Revenue from Auto-Sell">
                                        Sell: {formatCurrency(item.sellPrice)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* â”€â”€ Build Menu (If empty) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                {facilities.length === 0 && (
                    <div className="mb-8 p-6 border border-dashed border-amber-500/50 rounded-xl bg-amber-900/10 text-center">
                        <h2 className="text-xl font-bold text-amber-500 mb-2">Welcome to the Market!</h2>
                        <p className="text-slate-300 mb-6 max-w-xl mx-auto">
                            You have $5M in capital and no assets. Do you want to brave the harvest cycles of farming, or rely on the Global Market to run an industrial bakery?
                        </p>
                        <div className="flex justify-center gap-3 flex-wrap max-w-4xl mx-auto">
                            <button onClick={() => buyFacility('farm')} className="bg-emerald-700/80 hover:bg-emerald-600 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Wheat Farm ($1M)</button>
                            <button onClick={() => buyFacility('cotton_farm')} className="bg-emerald-600/80 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Cotton Farm ($500k)</button>
                            <button onClick={() => buyFacility('iron_mine')} className="bg-orange-700/80 hover:bg-orange-600 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Iron Mine ($2M)</button>
                            <button onClick={() => buyFacility('bakery')} className="bg-amber-600/80 hover:bg-amber-500 px-4 py-2 rounded-lg text-sm font-bold shadow text-slate-900 transition-all">Bakery ($500k)</button>
                            <button onClick={() => buyFacility('textile_mill')} className="bg-fuchsia-700/80 hover:bg-fuchsia-600 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Textile Mill ($1M)</button>
                            <button onClick={() => buyFacility('clothing_factory')} className="bg-pink-600/80 hover:bg-pink-500 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Garment Factory ($1.5M)</button>
                            <button onClick={() => buyFacility('steel_mill')} className="bg-zinc-600/80 hover:bg-zinc-500 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Steel Mill ($3M)</button>
                            <button onClick={() => buyFacility('car_factory')} className="bg-slate-700/80 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Car Plant ($10M)</button>
                            <button onClick={() => buyFacility('store')} className="bg-blue-600/80 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Grocery ($250k)</button>
                            <button onClick={() => buyFacility('clothing_boutique')} className="bg-purple-600/80 hover:bg-purple-500 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Boutique ($500k)</button>
                            <button onClick={() => buyFacility('car_dealership')} className="bg-sky-700/80 hover:bg-sky-600 px-4 py-2 rounded-lg text-sm font-bold shadow transition-all">Dealership ($1M)</button>
                        </div>
                    </div>
                )}

                {/* â”€â”€ Main Layout (Grid) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
                    {/* â”€â”€ Left Column (Facilities & Warehouse) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                    <div className="xl:col-span-2 space-y-8">

                        {/* â”€â”€ Facilities List â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                        {facilities.length > 0 && (
                            <section>
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-lg font-semibold text-slate-200">Corporate Assets</h2>
                                    <div className="flex flex-wrap gap-1 text-[10px] max-w-xl justify-end">
                                        <button onClick={() => buyFacility('farm')} className="bg-emerald-700/50 hover:bg-emerald-600/50 px-2 py-1 rounded transition">Farm</button>
                                        <button onClick={() => buyFacility('cotton_farm')} className="bg-emerald-600/50 hover:bg-emerald-500/50 px-2 py-1 rounded transition">Cotton</button>
                                        <button onClick={() => buyFacility('iron_mine')} className="bg-orange-700/50 hover:bg-orange-600/50 px-2 py-1 rounded transition">Mine</button>
                                        <button onClick={() => buyFacility('bakery')} className="bg-amber-600/50 hover:bg-amber-500/50 px-2 py-1 rounded transition text-slate-300">Bakery</button>
                                        <button onClick={() => buyFacility('textile_mill')} className="bg-fuchsia-700/50 hover:bg-fuchsia-600/50 px-2 py-1 rounded transition">Textiles</button>
                                        <button onClick={() => buyFacility('clothing_factory')} className="bg-pink-600/50 hover:bg-pink-500/50 px-2 py-1 rounded transition">Garments</button>
                                        <button onClick={() => buyFacility('steel_mill')} className="bg-zinc-600/50 hover:bg-zinc-500/50 px-2 py-1 rounded transition">Steel</button>
                                        <button onClick={() => buyFacility('car_factory')} className="bg-slate-700/50 hover:bg-slate-600/50 px-2 py-1 rounded transition">Cars</button>
                                        <button onClick={() => buyFacility('store')} className="bg-blue-600/50 hover:bg-blue-500/50 px-2 py-1 rounded transition">Grocery</button>
                                        <button onClick={() => buyFacility('clothing_boutique')} className="bg-purple-600/50 hover:bg-purple-500/50 px-2 py-1 rounded transition">Boutique</button>
                                        <button onClick={() => buyFacility('car_dealership')} className="bg-sky-700/50 hover:bg-sky-600/50 px-2 py-1 rounded transition">Dealer</button>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex gap-2 mb-4 bg-slate-800 p-1.5 rounded-lg border border-slate-700 shadow-sm w-max">
                                    {[
                                        { id: 'All', label: 'All Assets' },
                                        { id: 'Agriculture', label: 'Agriculture' },
                                        { id: 'Heavy Industry', label: 'Heavy Industry' },
                                        { id: 'Retail', label: 'Retail' }
                                    ].map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as 'All' | 'Agriculture' | 'Heavy Industry' | 'Retail')}
                                            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'}`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid gap-4">
                                    {facilities.filter((facility) => {
                                        if (activeTab === 'All') return true;
                                        if (activeTab === 'Agriculture' && facility.type === 'farm') return true;
                                        if (activeTab === 'Heavy Industry' && facility.type === 'factory') return true;
                                        if (activeTab === 'Retail' && facility.type === 'retail') return true;
                                        return false; // If it doesn't match, HIDE IT!
                                    }).map((f) => {
                                        const isHalted = f.currentWorkers < f.minWorkers;
                                        const efficiency = !isHalted ? Math.min(100, Math.floor((f.currentWorkers / f.maxWorkers) * 100)) : 0;

                                        let isMissingInputs = false;
                                        if (!isHalted && f.inputs && !f.autoBuyInputs) {
                                            for (const input of f.inputs) {
                                                const stock = warehouse.find(w => w.resource === input.resource)?.quantity || 0;
                                                if (stock < input.amount) {
                                                    isMissingInputs = true;
                                                    break;
                                                }
                                            }
                                        }

                                        return (
                                            <div key={f.id} className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-800 p-5 shadow-sm">
                                                <div className="absolute top-0 left-0 w-1.5 h-full rounded-l-xl bg-gradient-to-b from-indigo-500 to-purple-600 opacity-50"></div>
                                                <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-4 gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-3">
                                                            <h3 className="text-lg font-bold text-white">{f.name}</h3>
                                                            {isHalted ? (
                                                                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                                                                    HALTED: Needs {f.minWorkers} Min Workers
                                                                </span>
                                                            ) : isMissingInputs ? (
                                                                <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                                                                    HALTED (Missing Raw Materials)
                                                                </span>
                                                            ) : (
                                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${efficiency === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                                                    Efficiency: {efficiency}%
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs uppercase tracking-wide text-indigo-400 font-semibold mt-1">{f.type === 'factory' ? 'Heavy Industry' : f.type === 'farm' ? 'Agriculture' : 'Retail Outlet'}</p>
                                                    </div>
                                                    <div className="flex items-center gap-6">
                                                        {/* HR Controls */}
                                                        <div className="bg-slate-900/50 rounded-lg p-2 border border-slate-700/50">
                                                            <p className="text-[10px] text-slate-400 font-semibold mb-1 uppercase text-center">HR / Staffing</p>
                                                            <div className="flex items-center gap-2">
                                                                <button onClick={() => fireWorker(f.id, 5)} className="w-6 h-6 rounded bg-red-900/40 text-red-400 hover:bg-red-800/60 font-bold flex items-center justify-center text-xs" title="Fire 5">-</button>
                                                                <div className="flex flex-col items-center justify-center min-w-[3rem]">
                                                                    <span className="text-sm font-bold text-slate-200">{f.currentWorkers} / {f.maxWorkers}</span>
                                                                </div>
                                                                <button onClick={() => hireWorker(f.id, 5)} className="w-6 h-6 rounded bg-emerald-900/40 text-emerald-400 hover:bg-emerald-800/60 font-bold flex items-center justify-center text-xs" title="Hire 5">+</button>
                                                            </div>
                                                        </div>

                                                        <div className="text-right">
                                                            <p className="text-xs text-slate-400">Fixed Maint. (Monthly)</p>
                                                            <p className="font-bold text-red-400">{formatCurrency(f.maintenanceCost)} / 30d</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
                                                    {/* Inputs / Auto-Buy */}
                                                    {f.type !== 'farm' && (
                                                        <div>
                                                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Operations / Sourcing</p>

                                                            {f.inputs && f.inputs.length > 0 ? (
                                                                <div className="space-y-3">
                                                                    {f.inputs.map(i => (
                                                                        <div key={i.resource} className="flex justify-between text-sm">
                                                                            <span>Requires <span className="font-bold text-amber-400">{i.amount}</span> {i.resource}/h</span>
                                                                        </div>
                                                                    ))}
                                                                    <label className="flex items-center gap-2 cursor-pointer mt-2 group bg-slate-800 p-2 rounded border border-slate-700 w-max">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={!!f.autoBuyInputs}
                                                                            onChange={() => toggleAutoBuy(f.id)}
                                                                            className="w-4 h-4 rounded text-emerald-500 bg-slate-900 border-slate-600 focus:ring-emerald-500 focus:ring-2"
                                                                        />
                                                                        <span className="text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
                                                                            Auto-Buy Missing ({formatCurrency(globalMarket.find(m => m.resource === f.inputs![0]?.resource)?.buyPrice || 0)}/u)
                                                                        </span>
                                                                    </label>
                                                                </div>
                                                            ) : f.type === 'retail' && f.sells && f.sells.length > 0 ? (
                                                                <div className="space-y-2">
                                                                    <p className="text-xs text-slate-500 italic">Sourced from Warehouse:</p>
                                                                    {f.sells.map(s => (
                                                                        <div key={s.resource} className="flex items-center gap-2 text-sm">
                                                                            <span className="text-amber-400 font-bold"><ArrowRight size={14} className="text-amber-400" /></span>
                                                                            <span>Requires <span className="font-bold text-amber-300">{s.resource}</span> in warehouse to sell</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-slate-500 italic block">No inputs required.</span>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Outputs / Sales */}
                                                    <div>
                                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Production / Sales</p>
                                                        {f.sells && f.sells.length > 0 ? (
                                                            <div className="flex flex-col gap-3">
                                                                {f.sells.map((s) => {
                                                                    const marketingBoost = 1 + ((f.marketingBudget || 0) / 5000);
                                                                    const dynamicDemand = Math.floor(s.baseDemand * ((s.basePrice * marketingBoost) / s.currentPrice));
                                                                    return (
                                                                        <div key={s.resource} className="flex flex-col bg-slate-800 p-2 rounded border border-slate-700">
                                                                            <div className="flex items-center justify-between gap-4">
                                                                                <span className="text-sm font-medium">Sells <span className="text-emerald-400 font-bold">{s.resource}</span></span>
                                                                                <div className="flex items-center gap-1">
                                                                                    <button title="Decrease Price" className="rounded bg-slate-700 px-2 py-1 text-xs text-white hover:bg-slate-600" onClick={() => setRetailPrice(f.id, s.resource, s.currentPrice - 2)}><Minus size={12} /></button>
                                                                                    <span className="w-14 text-center font-bold text-white text-sm">
                                                                                        ${s.currentPrice}
                                                                                    </span>
                                                                                    <button title="Increase Price" className="rounded bg-slate-700 px-2 py-1 text-xs text-white hover:bg-slate-600" onClick={() => setRetailPrice(f.id, s.resource, s.currentPrice + 2)}>+</button>
                                                                                </div>
                                                                            </div>
                                                                            <span className="text-xs text-slate-400 mt-1">
                                                                                Local Demand: <span className="font-semibold text-amber-400">{dynamicDemand}</span>/h
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}

                                                                <div className="mt-2 bg-slate-800 p-3 rounded border border-slate-700">
                                                                    <div className="flex justify-between items-center mb-2">
                                                                        <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Marketing Budget</span>
                                                                        <span className="text-xs font-mono text-purple-400 font-bold">${f.marketingBudget || 0}/day</span>
                                                                    </div>
                                                                    <input
                                                                        type="range"
                                                                        min="0"
                                                                        max="50000"
                                                                        step="1000"
                                                                        value={f.marketingBudget || 0}
                                                                        onChange={(e) => setMarketingBudget(f.id, parseInt(e.target.value))}
                                                                        className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                                                    />
                                                                    <p className="text-[9px] text-slate-500 mt-2">Increases base price elasticity</p>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="space-y-2">
                                                                {f.production.map((p, idx) => {
                                                                    if (p.cycleDays) {
                                                                        const daysLeft = p.cycleDays - (p.currentCycleDelay || 0);
                                                                        return (
                                                                            <div key={idx} className="bg-slate-800 p-3 rounded border border-slate-700">
                                                                                <div className="flex justify-between items-center mb-2">
                                                                                    <span className="text-sm font-semibold text-amber-400">Harvests {p.quantity.toLocaleString()} {p.resource}</span>
                                                                                    <span className="text-xs text-slate-400">every {p.cycleDays}d</span>
                                                                                </div>
                                                                                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                                                                                    <div
                                                                                        className="bg-emerald-500 h-full transition-all duration-300"
                                                                                        style={{ width: `${Math.round((1 - (daysLeft / p.cycleDays)) * 100)}%` }}
                                                                                    />
                                                                                </div>
                                                                                <p className="text-right text-[10px] text-slate-400 mt-1 font-bold">
                                                                                    {daysLeft} days until next harvest
                                                                                </p>
                                                                            </div>
                                                                        )
                                                                    } else {
                                                                        return (
                                                                            <p key={idx} className="text-sm">Produces <span className="font-bold text-amber-400">{p.quantity}</span> {p.resource}/h</p>
                                                                        )
                                                                    }
                                                                })}

                                                                {(f.type === 'factory' || f.type === 'farm') && (
                                                                    <label className="flex items-center gap-2 cursor-pointer mt-4 group bg-slate-800 p-2 rounded border border-slate-700 w-max">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={!!f.autoSellOutputs}
                                                                            onChange={() => toggleAutoSellOutputs(f.id)}
                                                                            className="w-4 h-4 rounded text-blue-500 bg-slate-900 border-slate-600 focus:ring-blue-500 focus:ring-2"
                                                                        />
                                                                        <span className="text-xs font-medium text-slate-300 group-hover:text-white transition-colors">
                                                                            B2B Auto-Sell ({formatCurrency(globalMarket.find(m => m.resource === f.production[0]?.resource)?.sellPrice || 0)}/u)
                                                                        </span>
                                                                    </label>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        {/* â”€â”€ Warehouse â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                        <section>
                            <h2 className="mb-3 text-lg font-semibold text-slate-200">
                                Central Warehouse
                            </h2>
                            {warehouse.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-500">
                                    Storage is empty
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-sm">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-900/50 text-xs text-slate-400">
                                            <tr>
                                                <th className="px-5 py-3 font-semibold uppercase tracking-wider">Commodity</th>
                                                <th className="px-5 py-3 font-semibold uppercase tracking-wider text-right">Quantity In Stock</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-700/50">
                                            {warehouse.map((item) => (
                                                <tr key={item.resource} className="hover:bg-slate-700/30 transition-colors">
                                                    <td className="px-5 py-4 font-medium text-white flex items-center gap-2">
                                                        <Circle size={10} className="text-amber-500 fill-amber-500 flex-shrink-0" />
                                                        {item.resource}
                                                    </td>
                                                    <td className="px-5 py-4 text-emerald-400 font-bold text-right text-base tracking-wide">
                                                        {item.quantity.toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* â”€â”€ Right Column (Daily Ledger) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                    <div className="xl:col-span-1">
                        {/* Global Market Interactive Terminal */}
                        <section className="mb-6 rounded-xl border border-blue-900/40 bg-gradient-to-br from-slate-800 to-slate-900 p-5 shadow-lg">
                            <h2 className="text-md font-bold text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-2">
                                <Globe size={20} className="inline mr-2" /> Global B2B Market
                            </h2>
                            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest mb-4">Interactive Trading Terminal</p>
                            <div className="space-y-4">
                                {globalMarket.map(item => {
                                    const qty = tradeQuantities[item.resource] ?? 1;
                                    const totalBuy = qty * item.buyPrice;
                                    const totalSell = qty * item.sellPrice;
                                    return (
                                        <div key={item.resource} className="bg-slate-950/60 rounded-lg border border-slate-700/60 p-3">
                                            {/* Header row */}
                                            <div className="flex items-center justify-between mb-2">
                                                <div>
                                                    <span className="font-bold text-sm text-white">{item.resource}</span>
                                                    <span className="text-[10px] text-slate-500 ml-2 font-semibold uppercase">{item.unit}</span>
                                                </div>
                                                <div className="flex gap-3 text-right text-xs font-mono">
                                                    <span className="text-red-400">Buy: {formatCurrency(item.buyPrice)}</span>
                                                    <span className="text-emerald-400">Sell: {formatCurrency(item.sellPrice)}</span>
                                                </div>
                                            </div>
                                            {/* Controls */}
                                            <div className="flex items-center gap-2 mt-2">
                                                <input
                                                    type="number"
                                                    min={1}
                                                    value={qty}
                                                    title={`Trade quantity for ${item.resource}`}
                                                    aria-label={`${item.resource} trade quantity`}
                                                    placeholder="Qty"
                                                    onChange={e => setTradeQuantities(prev => ({
                                                        ...prev,
                                                        [item.resource]: Math.max(1, parseInt(e.target.value) || 1)
                                                    }))}
                                                    className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                                <button
                                                    onClick={() => manualTrade(item.resource, 'BUY', qty)}
                                                    title={`Total cost: ${formatCurrency(totalBuy)}`}
                                                    className="flex-1 bg-red-900/40 hover:bg-red-800 border border-red-900/60 text-red-300 hover:text-white text-xs font-bold px-2 py-1.5 rounded transition"
                                                >
                                                    BUY {formatCurrency(totalBuy)}
                                                </button>
                                                <button
                                                    onClick={() => manualTrade(item.resource, 'SELL', qty)}
                                                    title={`Total yield: ${formatCurrency(totalSell)}`}
                                                    className="flex-1 bg-emerald-900/40 hover:bg-emerald-800 border border-emerald-900/60 text-emerald-300 hover:text-white text-xs font-bold px-2 py-1.5 rounded transition"
                                                >
                                                    SELL {formatCurrency(totalSell)}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Financial Ledger */}
                        <section className="flex h-[730px] flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-800/80 shadow-sm">
                            <div className="bg-slate-900/80 px-5 py-4 border-b border-slate-700 flex justify-between items-center backdrop-blur-sm">
                                <div>
                                    <h2 className="text-lg font-bold text-white">Daily Ledger</h2>
                                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-1">Rolling 30-Day History</p>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {logs.length === 0 ? (
                                    <p className="text-sm italic text-slate-500 text-center mt-10">
                                        No records unsealed. Provide initial capital.
                                    </p>
                                ) : (
                                    logs.map((log) => (
                                        <div
                                            key={log.day}
                                            className="relative rounded-lg border border-slate-700 bg-slate-800/50 p-4 pt-3 flex flex-col gap-3 hover:bg-slate-750 transition"
                                        >
                                            <div className="flex items-end justify-between border-b border-slate-700/50 pb-2">
                                                <div>
                                                    <h3 className="text-sm font-bold text-slate-200">
                                                        Day {log.day}
                                                    </h3>
                                                    <span className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">{formatDate(log.date)}</span>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Net Flow</p>
                                                    <span className={`text-base font-bold ${log.netProfit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                                                        {log.netProfit > 0 ? "+" : ""}{formatCurrency(log.netProfit)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5 text-xs font-medium">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Op. Revenue (Sales):</span>
                                                    <span className="text-emerald-400">{formatCurrency(log.revenue)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Op. Expenses (Auto-Buy):</span>
                                                    <span className="text-amber-500">{formatCurrency(log.expenses)}</span>
                                                </div>
                                                {log.maintenancePaid > 0 && (
                                                    <div className="flex justify-between mt-2 pt-2 border-t-2 border-red-500/50 bg-red-950/20 -mx-4 px-4 pb-2">
                                                        <span className="text-red-400 font-bold uppercase tracking-wider">MONTHLY FIXED COSTS:</span>
                                                        <span className="text-red-400 font-bold">-{formatCurrency(log.maintenancePaid)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
            {isBankOpen && <BankModal onClose={() => setIsBankOpen(false)} />}
        </>
    );
}