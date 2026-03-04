import { useState } from 'react';
import { Banknote, X } from "lucide-react";
import { useEconomyStore } from '../store/useEconomyStore';

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

function CreditBar({ score }: { score: number }) {
    const pct = Math.round(((score - 300) / (850 - 300)) * 100);

    // Static Tailwind class maps instead of dynamic inline styles
    const colorClass =
        score < 500 ? 'text-red-400' :
            score < 650 ? 'text-yellow-400' :
                'text-emerald-400';
    const borderClass =
        score < 500 ? 'border-red-500 bg-red-900/20 text-red-400' :
            score < 650 ? 'border-yellow-500 bg-yellow-900/20 text-yellow-400' :
                'border-emerald-500 bg-emerald-900/20 text-emerald-400';
    const barClass =
        score < 500 ? 'from-red-700 to-red-500' :
            score < 650 ? 'from-red-500 to-yellow-400' :
                'from-red-500 to-emerald-400';
    const label =
        score < 500 ? 'POOR' :
            score < 650 ? 'FAIR' :
                score < 750 ? 'GOOD' :
                    'EXCELLENT';

    return (
        <div>
            <div className="flex items-end justify-between mb-2">
                <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-0.5">Credit Score</p>
                    <p className={`text-5xl font-black tracking-tight ${colorClass}`}>{score}</p>
                </div>
                <span className={`text-xs font-black px-2 py-1 rounded uppercase tracking-widest border ${borderClass}`}>
                    {label}
                </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 mt-3 overflow-hidden border border-slate-700">
                <div
                    className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${barClass}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-mono">
                <span>300</span><span>500</span><span>650</span><span>750</span><span>850</span>
            </div>
        </div>
    );
}

interface BankModalProps { onClose: () => void; }

export default function BankModal({ onClose }: BankModalProps) {
    const creditScore = useEconomyStore(s => s.creditScore);
    const activeLoans = useEconomyStore(s => s.activeLoans);
    const playerCash = useEconomyStore(s => s.playerCash);
    const dayCounter = useEconomyStore(s => s.dayCounter);
    const payLoanInstallment = useEconomyStore(s => s.payLoanInstallment);
    const takeLoan = useEconomyStore(s => s.takeLoan);

    const [loanAmount, setLoanAmount] = useState('');

    const interestRate = creditScore < 500 ? null : creditScore <= 650 ? 0.15 : 0.05;
    const parsedAmount = parseInt(loanAmount.replace(/[^0-9]/g, '')) || 0;
    const totalPayback = interestRate !== null ? Math.round(parsedAmount * (1 + interestRate)) : 0;
    const monthlyPayment = totalPayback ? Math.round(totalPayback / 24) : 0;

    const handleTakeLoan = () => {
        if (parsedAmount > 0 && interestRate !== null) {
            takeLoan(parsedAmount);
            setLoanAmount('');
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 bg-slate-800/80 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <Banknote size={28} className="text-amber-500" />
                        <div>
                            <h2 className="text-lg font-black text-white tracking-tight">Marpuc Financial</h2>
                            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Corporate Banking Terminal · Day {dayCounter}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition text-xl font-bold w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700"
                        title="Close"
                    ><X size={20} /></button>
                </div>

                <div className="overflow-y-auto flex-1 p-6 space-y-6">

                    {/* ── Credit Score ───────────────────────────────────── */}
                    <section className="bg-slate-800/60 rounded-xl border border-slate-700 p-5">
                        <CreditBar score={creditScore} />
                        <p className="text-[11px] text-slate-500 mt-3 italic">Credit score determines your loan interest rate. Pay installments on time to improve it.</p>
                    </section>

                    {/* ── Active Loans ────────────────────────────────────── */}
                    <section>
                        <h3 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-3">Active Loans</h3>
                        {activeLoans.length === 0 ? (
                            <div className="bg-slate-800/40 border border-slate-700 rounded-lg p-4 text-center">
                                <p className="text-slate-500 text-sm">No active loans. Your balance sheet is clean.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {activeLoans.map(loan => {
                                    const progressPct = Math.round(((loan.amountTotal - loan.amountRemaining) / loan.amountTotal) * 100);
                                    const canPay = playerCash >= loan.installmentAmount;
                                    return (
                                        <div
                                            key={loan.id}
                                            className={`rounded-xl border p-4 ${loan.isOverdue ? 'border-red-600/60 bg-red-950/20' : 'border-slate-700 bg-slate-800/40'}`}
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-bold text-white">{fmt(loan.amountTotal)} Loan</span>
                                                        {loan.isOverdue && (
                                                            <span className="text-[9px] bg-red-500 text-white font-black px-1.5 py-0.5 rounded uppercase animate-pulse">OVERDUE</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        Remaining: <span className="text-white font-bold">{fmt(loan.amountRemaining)}</span>
                                                        <span className="mx-2 text-slate-600">·</span>
                                                        Due: <span className={loan.isOverdue ? 'text-red-400 font-bold' : 'text-slate-300'}>Day {loan.nextDueDate}</span>
                                                    </p>
                                                    {Math.floor((loan.nextDueDate - dayCounter) / 30) >= 1 && (
                                                        <p className="text-[10px] text-emerald-400 font-bold mt-1 bg-emerald-950/30 inline-block px-1.5 py-0.5 rounded">
                                                            Status: Prepaid - No payments due for {Math.floor((loan.nextDueDate - dayCounter) / 30)} month{Math.floor((loan.nextDueDate - dayCounter) / 30) > 1 ? 's' : ''}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => payLoanInstallment(loan.id)}
                                                    disabled={!canPay}
                                                    className={`text-xs font-black px-3 py-2 rounded-lg border transition whitespace-nowrap ml-4 ${canPay
                                                        ? 'bg-emerald-900/40 border-emerald-700 text-emerald-300 hover:bg-emerald-800 hover:text-white'
                                                        : 'bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed'
                                                        }`}
                                                >
                                                    PAY {fmt(loan.installmentAmount)}
                                                </button>
                                            </div>
                                            {/* Payoff progress bar */}
                                            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full transition-all duration-700"
                                                    style={{ '--pw': `${progressPct}%`, width: 'var(--pw)' } as React.CSSProperties}
                                                />
                                            </div>
                                            <p className="text-[10px] text-slate-600 mt-1 font-mono">{progressPct}% paid off</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* ── New Loan Application ─────────────────────────── */}
                    <section className="bg-slate-800/60 rounded-xl border border-slate-700 p-5">
                        <h3 className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Apply for a New Loan</h3>
                        {creditScore < 500 ? (
                            <div className="bg-red-950/30 border border-red-800/50 rounded-lg p-4 text-center">
                                <p className="text-red-400 font-bold text-sm">🚫 Application Denied</p>
                                <p className="text-red-500/70 text-xs mt-1">Credit score too low (minimum 500 required). Pay your outstanding loans on time to rebuild your score.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`text-xs font-black px-2 py-1 rounded border ${creditScore <= 650 ? 'text-yellow-400 border-yellow-700 bg-yellow-900/20' : 'text-emerald-400 border-emerald-700 bg-emerald-900/20'}`}>
                                        {creditScore <= 650 ? '15% Interest Rate' : '5% Prime Rate'}
                                    </span>
                                    <span className="text-xs text-slate-500">· 24-month term</span>
                                </div>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        placeholder="Loan amount, e.g. 100000"
                                        value={loanAmount}
                                        onChange={e => setLoanAmount(e.target.value)}
                                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
                                    />
                                    <button
                                        onClick={handleTakeLoan}
                                        disabled={parsedAmount <= 0}
                                        className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-black text-sm rounded-lg transition"
                                    >
                                        Apply
                                    </button>
                                </div>
                                {parsedAmount > 0 && (
                                    <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-700 text-xs font-mono space-y-1">
                                        <div className="flex justify-between text-slate-300">
                                            <span>Loan Amount</span><span className="text-white">{fmt(parsedAmount)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-400">
                                            <span>Interest ({interestRate! * 100}%)</span>
                                            <span className="text-amber-400">+{fmt(totalPayback - parsedAmount)}</span>
                                        </div>
                                        <div className="flex justify-between border-t border-slate-700 pt-1 text-slate-300">
                                            <span>Total Payback</span><span className="text-white">{fmt(totalPayback)}</span>
                                        </div>
                                        <div className="flex justify-between text-emerald-400">
                                            <span>Monthly Installment</span><span className="font-black">{fmt(monthlyPayment)}/mo × 24</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </div >
        </div >
    );
}
