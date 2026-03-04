export const BASE_WORKER_SALARY = 600;

/** A production rule: what a facility outputs each tick. */
export interface ProductionRule {
    /** Resource name, e.g. "Wheat" */
    resource: string;
    /** Quantity produced per producing cycle (hour for continuous, cycleDays for harvest) */
    quantity: number;
    /** If set, this production only happens every N days (e.g. farms) */
    cycleDays?: number;
    /** Number of days elapsed in the current cycle */
    currentCycleDelay?: number;
    /** Unit name for display, e.g. 'Tons', 'Loaves' */
    unit?: string;
}

/** A consumption rule: what a factory requires each tick. */
export interface InputRule {
    /** Resource name, e.g. "Wheat" */
    resource: string;
    /** Quantity consumed per hour */
    amount: number;
}

/** A retail selling rule: resource, price per unit, and base demand per tick. */
export interface RetailRule {
    /** Resource name, e.g. "Bread" */
    resource: string;
    /** Base retail price */
    basePrice: number;
    /** Current player-set retail price */
    currentPrice: number;
    /** Maximum units sold per hour at base price */
    baseDemand: number;
}

/** A player-owned facility (farm, factory, retail, etc.) */
export interface Facility {
    id: string;
    type: 'farm' | 'factory' | 'retail';
    name: string;
    /** Monthly maintenance cost deducted every 30 days */
    maintenanceCost: number;
    /** Minimum workers required to operate (HALTED if below) */
    minWorkers: number;
    /** Maximum workers for 100% efficiency */
    maxWorkers: number;
    /** Number of workers currently hired */
    currentWorkers: number;
    /** If true, automatically buy missing inputs from the Global Market */
    autoBuyInputs?: boolean;
    /** If true, automatically sell produced outputs directly to the Global Market */
    autoSellOutputs?: boolean;
    /** Resources consumed each hour (factories only) */
    inputs?: InputRule[];
    /** What this facility produces */
    production: ProductionRule[];
    /** What this facility sells each hour (retail only) */
    sells?: RetailRule[];
    /** Daily marketing budget to boost demand elasticity (retail only) */
    marketingBudget?: number;
}

/** A single inventory entry in the warehouse */
export interface WarehouseItem {
    resource: string;
    quantity: number;
}

/** A daily financial and production log entry */
export interface DailyLog {
    day: number;
    date: Date;
    revenue: number; // Operating revenue (retail sales)
    expenses: number; // Operating expenses (auto-buying missing inputs)
    maintenancePaid: number; // The big 30-day hit (usually 0)
    netProfit: number;
    produced: Record<string, number>;
    sold: Record<string, number>;
}

/** An active loan in the banking system */
export interface Loan {
    id: string;
    /** Original total debt including interest */
    amountTotal: number;
    /** Remaining balance to pay off */
    amountRemaining: number;
    /** Fixed monthly installment amount */
    installmentAmount: number;
    /** In-game day the next installment is due */
    nextDueDate: number;
    /** True if the due date passed without payment */
    isOverdue: boolean;
}

/** An Executive Assistant / Accountant notification */
export interface Notification {
    id: string;
    date: string; // ISO string for serialization safety
    message: string;
    read: boolean;
    type: 'alert' | 'report' | 'accountant';
}

export interface GlobalMarketItem {
    resource: string;
    /** Unit name for display, e.g. 'Tons', 'Loaves' */
    unit: string;
    /** Price the player pays to buy (Higher) */
    buyPrice: number;
    /** Price the player receives when selling (Lower) */
    sellPrice: number;
}

/** Full shape of the economy Zustand store */
export interface EconomyState {
    // ── Meta State ─────────────────────────────────
    gameState: 'MENU' | 'PLAYING';
    companyName: string;
    ceoName: string;
    currentSaveSlot: number | null;

    // ── Simulation State ───────────────────────────
    inGameDate: Date;
    dayCounter: number;
    hour: number; // 0-23
    gameSpeed: number; // 0 = paused, 1 = 1x, 2 = 2x, 3 = 3x
    isPaused: boolean; // Computed or explicit flag, we can keep explicit for UI

    playerCash: number;
    playerFacilities: Facility[];
    warehouse: WarehouseItem[];
    logs: DailyLog[];

    globalMarket: GlobalMarketItem[];
    notifications: Notification[];
    monthlyReportTracker: { salesRevenue: number; supplyCosts: number };

    // ── Banking ─────────────────────────────────
    creditScore: number;
    activeLoans: Loan[];

    // ── Daily Tracking (Accumulated over the 24 hours of the current day) ────
    dailyRevenue: number;
    dailyExpenses: number;
    dailyMaintenancePaid: number;
    dailyProduced: Record<string, number>;
    dailySold: Record<string, number>;

    // ── Actions ────────────────────────────────────
    tick: () => void;
    setGameSpeed: (speed: number) => void;
    toggleAutoBuy: (facilityId: string) => void;
    setRetailPrice: (facilityId: string, resource: string, newPrice: number) => void;
    hireWorker: (facilityId: string, amount: number) => void;
    fireWorker: (facilityId: string, amount: number) => void;

    // Testing helpers
    buyFacility: (type: 'farm' | 'bakery' | 'store' | 'iron_mine' | 'steel_mill' | 'car_factory' | 'cotton_farm' | 'textile_mill' | 'clothing_factory' | 'car_dealership' | 'clothing_boutique') => void;

    // ── Save & Load ────────────────────────────────
    startNewGame: (companyName: string, ceoName: string, startingCapital: number) => void;
    saveGame: (slot: number) => void;
    loadGame: (slot: number) => boolean;
    exitToMenu: () => void;

    toggleAutoSellOutputs: (facilityId: string) => void;
    manualTrade: (resource: string, tradeType: 'BUY' | 'SELL', quantity: number) => void;
    markAllNotificationsRead: () => void;

    // ── Banking Actions ─────────────────────────────
    payLoanInstallment: (loanId: string) => void;
    takeLoan: (amount: number) => void;

    // ── Retail Actions ─────────────────────────────
    setMarketingBudget: (facilityId: string, budget: number) => void;
}
