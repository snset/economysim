import { create } from "zustand";
import { BASE_WORKER_SALARY } from "../types";
import type { EconomyState, Facility, WarehouseItem, Notification, Loan } from "../types";

// ── Seed data for massive scale ─────────────────────────────────────────────

const MOCK_GLOBAL_MARKET = [
    { resource: "Wheat", unit: "Tons", buyPrice: 40.00, sellPrice: 30.00 },
    { resource: "Bread", unit: "Loaves", buyPrice: 2.50, sellPrice: 1.50 },
    { resource: "Iron Ore", unit: "Tons", buyPrice: 50.00, sellPrice: 40.00 },
    { resource: "Steel", unit: "Tons", buyPrice: 180.00, sellPrice: 150.00 },
    { resource: "Car", unit: "Units", buyPrice: 28000.00, sellPrice: 22000.00 },
    { resource: "Cotton", unit: "Tons", buyPrice: 30.00, sellPrice: 22.00 },
    { resource: "Cloth", unit: "Rolls", buyPrice: 100.00, sellPrice: 80.00 },
    { resource: "Clothes", unit: "Boxes", buyPrice: 450.00, sellPrice: 350.00 },
];

function createFarm(id: string): Facility {
    return {
        id,
        type: "farm",
        name: "Wheat Farm",
        maintenanceCost: 12_000, // Monthly
        minWorkers: 5,
        maxWorkers: 20,
        currentWorkers: 0,
        autoSellOutputs: false,
        production: [{ resource: "Wheat", quantity: 60000, cycleDays: 30, currentCycleDelay: 0 }],
    };
}

function createBakery(id: string): Facility {
    return {
        id,
        type: "factory",
        name: "Industrial Bakery",
        maintenanceCost: 20_000, // Monthly
        minWorkers: 10,
        maxWorkers: 50,
        currentWorkers: 0,
        autoBuyInputs: false,
        autoSellOutputs: false,
        inputs: [{ resource: "Wheat", amount: 100 }], // Per hour = 2400/day
        production: [{ resource: "Bread", quantity: 50 }], // Per hour = 1200/day
    };
}

function createStore(id: string): Facility {
    return {
        id,
        type: "retail",
        name: "Supermarket Chain",
        maintenanceCost: 8_000, // Monthly
        minWorkers: 5,
        maxWorkers: 15,
        currentWorkers: 0,
        marketingBudget: 0,
        sells: [{ resource: "Bread", basePrice: 3.50, currentPrice: 3.50, baseDemand: 60 }],
        production: [],
    };
}

function createIronMine(id: string): Facility {
    return {
        id, type: "farm", name: "Iron Mine",
        maintenanceCost: 50_000, minWorkers: 20, maxWorkers: 100, currentWorkers: 0,
        autoSellOutputs: false,
        production: [{ resource: "Iron Ore", quantity: 15000, cycleDays: 7, currentCycleDelay: 0 }],
    };
}

function createSteelMill(id: string): Facility {
    return {
        id, type: "factory", name: "Steel Mill",
        maintenanceCost: 80_000, minWorkers: 50, maxWorkers: 200, currentWorkers: 0,
        autoBuyInputs: false, autoSellOutputs: false,
        inputs: [{ resource: "Iron Ore", amount: 2 }],
        production: [{ resource: "Steel", quantity: 1 }],
    };
}

function createCarFactory(id: string): Facility {
    return {
        id, type: "factory", name: "Automotive Plant",
        maintenanceCost: 200_000, minWorkers: 100, maxWorkers: 500, currentWorkers: 0,
        autoBuyInputs: false, autoSellOutputs: false,
        inputs: [{ resource: "Steel", amount: 3 }],
        production: [{ resource: "Car", quantity: 1 }],
    };
}

function createCottonFarm(id: string): Facility {
    return {
        id, type: "farm", name: "Cotton Farm",
        maintenanceCost: 25_000, minWorkers: 10, maxWorkers: 40, currentWorkers: 0,
        autoSellOutputs: false,
        production: [{ resource: "Cotton", quantity: 20000, cycleDays: 30, currentCycleDelay: 0 }],
    };
}

function createTextileMill(id: string): Facility {
    return {
        id, type: "factory", name: "Textile Mill",
        maintenanceCost: 50_000, minWorkers: 20, maxWorkers: 80, currentWorkers: 0,
        autoBuyInputs: false, autoSellOutputs: false,
        inputs: [{ resource: "Cotton", amount: 2 }],
        production: [{ resource: "Cloth", quantity: 1 }],
    };
}

function createClothingFactory(id: string): Facility {
    return {
        id, type: "factory", name: "Garment Factory",
        maintenanceCost: 60_000, minWorkers: 30, maxWorkers: 100, currentWorkers: 0,
        autoBuyInputs: false, autoSellOutputs: false,
        inputs: [{ resource: "Cloth", amount: 2 }],
        production: [{ resource: "Clothes", quantity: 1 }],
    };
}

function createCarLuxuryDealership(id: string): Facility {
    return {
        id, type: "retail", name: "Luxury Auto Dealership",
        maintenanceCost: 100_000, minWorkers: 10, maxWorkers: 40, currentWorkers: 0, marketingBudget: 0,
        sells: [{ resource: "Car", basePrice: 25000, currentPrice: 25000, baseDemand: 1 }],
        production: [],
    };
}

function createClothingBoutique(id: string): Facility {
    return {
        id, type: "retail", name: "High-End Boutique",
        maintenanceCost: 40_000, minWorkers: 5, maxWorkers: 20, currentWorkers: 0, marketingBudget: 0,
        sells: [{ resource: "Clothes", basePrice: 400, currentPrice: 400, baseDemand: 20 }],
        production: [],
    };
}


// ── Helpers ─────────────────────────────────────────────────────────────────

function mergeIntoWarehouse(warehouse: WarehouseItem[], resource: string, quantity: number): WarehouseItem[] {
    const existing = warehouse.find((item) => item.resource === resource);
    if (existing) {
        return warehouse.map((item) =>
            item.resource === resource
                ? { ...item, quantity: Math.max(0, item.quantity + quantity) }
                : item
        );
    }
    if (quantity > 0) {
        return [...warehouse, { resource, quantity }];
    }
    return warehouse;
}

function getWarehouseQty(warehouse: WarehouseItem[], resource: string): number {
    return warehouse.find((w) => w.resource === resource)?.quantity ?? 0;
}

// ── Store ───────────────────────────────────────────────────────────────────
export const useEconomyStore = create<EconomyState>((set, get) => ({
    // ── Initial state ─────────────────────────────
    gameState: 'MENU',
    companyName: '',
    ceoName: '',
    currentSaveSlot: null,

    inGameDate: new Date(2026, 0, 1),
    dayCounter: 1,
    hour: 0,
    gameSpeed: 0, // 0 = paused
    isPaused: true,

    playerCash: 5_000_000,
    playerFacilities: [], // Start empty!
    warehouse: [],
    logs: [],

    globalMarket: MOCK_GLOBAL_MARKET,
    notifications: [],
    monthlyReportTracker: { salesRevenue: 0, supplyCosts: 0 },

    // ── Banking ─────────────────────────────────
    creditScore: 650,
    activeLoans: [],

    dailyRevenue: 0,
    dailyExpenses: 0,
    dailyMaintenancePaid: 0,
    dailyProduced: {},
    dailySold: {},

    // ── Actions ───────────────────────────────────
    tick: () => {
        set((state) => {
            if (state.gameSpeed === 0) return state; // Paused (though loop shouldn't call tick if paused, just in case)

            let newCash = state.playerCash;
            let newWarehouse = [...state.warehouse];
            let newFacilities = [...state.playerFacilities];

            // Carry over daily tracking
            let tempRev = state.dailyRevenue;
            let tempExp = state.dailyExpenses;
            let tempMaint = state.dailyMaintenancePaid;
            let tempProd = { ...state.dailyProduced };
            let tempSold = { ...state.dailySold };

            const isMidnight = state.hour === 0;

            // 1) End of month maintenance & payroll? (Day 30, hour 0)
            if (state.dayCounter > 0 && state.dayCounter % 30 === 0 && isMidnight) {
                let totalFixedCosts = 0;
                for (const facility of newFacilities) {
                    totalFixedCosts += facility.maintenanceCost;
                    totalFixedCosts += facility.currentWorkers * BASE_WORKER_SALARY;
                }
                tempMaint += totalFixedCosts;
                newCash -= totalFixedCosts;
            }

            // 2) Process Hourly Production & Consumption & Retail
            for (let fIndex = 0; fIndex < newFacilities.length; fIndex++) {
                const facility = newFacilities[fIndex];

                // Efficiency Mechanics
                let efficiency = 0;
                if (facility.currentWorkers >= facility.minWorkers) {
                    efficiency = Math.min(1, facility.currentWorkers / facility.maxWorkers);
                }

                if (efficiency === 0) {
                    continue; // Halted
                }

                // Continuous Factories
                if (facility.type === 'factory' && facility.inputs && facility.inputs.length > 0) {
                    let hasAllInputs = true;
                    let costToAutoBuy = 0;

                    // Check if we can satisfy inputs
                    for (const input of facility.inputs) {
                        const requiredScaled = Math.floor(input.amount * efficiency);
                        if (requiredScaled <= 0) continue;

                        const available = getWarehouseQty(newWarehouse, input.resource);
                        if (available < requiredScaled) {
                            if (facility.autoBuyInputs) {
                                const needed = requiredScaled - available;
                                const marketPrice = state.globalMarket.find(m => m.resource === input.resource)?.buyPrice || 10; // fallback
                                costToAutoBuy += needed * marketPrice;
                            } else {
                                hasAllInputs = false;
                                break;
                            }
                        }
                    }

                    if (hasAllInputs) {
                        // Deduct cash if auto-buying
                        if (costToAutoBuy > 0) {
                            newCash -= costToAutoBuy;
                            tempExp += costToAutoBuy;
                            // Add missing amounts virtually, then immediately deduct standard inputs
                            // Since it zero sums, we don't need to actually add them to warehouse then deduct them
                            // but we do need to deduct whatever we DID have in warehouse.
                            for (const input of facility.inputs) {
                                const available = getWarehouseQty(newWarehouse, input.resource);
                                const deductFromWarehouse = Math.min(available, input.amount);
                                if (deductFromWarehouse > 0) {
                                    newWarehouse = mergeIntoWarehouse(newWarehouse, input.resource, -deductFromWarehouse);
                                }
                            }
                        } else {
                            // Normal deduct from warehouse
                            for (const input of facility.inputs) {
                                const requiredScaled = Math.floor(input.amount * efficiency);
                                if (requiredScaled > 0) {
                                    newWarehouse = mergeIntoWarehouse(newWarehouse, input.resource, -requiredScaled);
                                }
                            }
                        }

                        // Produce outputs
                        for (const rule of facility.production) {
                            // Only continuous rules processed here
                            if (!rule.cycleDays) {
                                const productionScaled = Math.floor(rule.quantity * efficiency);
                                if (productionScaled > 0) {
                                    if (facility.autoSellOutputs) {
                                        const marketPrice = state.globalMarket.find(m => m.resource === rule.resource)?.sellPrice || 5;
                                        const b2bRevenue = productionScaled * marketPrice;
                                        newCash += b2bRevenue;
                                        tempRev += b2bRevenue;
                                    } else {
                                        newWarehouse = mergeIntoWarehouse(newWarehouse, rule.resource, productionScaled);
                                    }
                                    tempProd[rule.resource] = (tempProd[rule.resource] || 0) + productionScaled;
                                }
                            }
                        }
                    }
                }

                // Retail
                if (facility.type === 'retail' && facility.sells) {
                    const marketingExpenseHourly = (facility.marketingBudget || 0) / 24;
                    if (marketingExpenseHourly > 0) {
                        newCash -= marketingExpenseHourly;
                        tempExp += marketingExpenseHourly;
                    }

                    for (const rule of facility.sells) {
                        const available = getWarehouseQty(newWarehouse, rule.resource);
                        const scaledBaseDemand = Math.floor(rule.baseDemand * efficiency);
                        const marketingBoost = 1 + ((facility.marketingBudget || 0) / 5000);
                        const dynamicDemand = Math.floor(scaledBaseDemand * ((rule.basePrice * marketingBoost) / rule.currentPrice));
                        const amountSold = Math.min(dynamicDemand, available);
                        if (amountSold > 0) {
                            newWarehouse = mergeIntoWarehouse(newWarehouse, rule.resource, -amountSold);
                            const revenueHourly = amountSold * rule.currentPrice;
                            newCash += revenueHourly;
                            tempRev += revenueHourly;
                            tempSold[rule.resource] = (tempSold[rule.resource] || 0) + amountSold;
                        }
                    }
                }
            }

            // 3) Process Daily Batch Updates directly at Midnight
            if (isMidnight) {
                // Farms: update harvest cycles
                newFacilities = newFacilities.map(f => {
                    if (f.type !== 'farm') return f;

                    let farmEfficiency = 0;
                    if (f.currentWorkers >= f.minWorkers) {
                        farmEfficiency = Math.min(1, f.currentWorkers / f.maxWorkers);
                    }

                    // Halt Mechanics: A farm without minimum workers does not progress its harvest!
                    if (farmEfficiency === 0) return f;

                    const newProd = f.production.map(rule => {
                        if (rule.cycleDays) {
                            let newDelay = (rule.currentCycleDelay || 0) + 1;
                            if (newDelay >= rule.cycleDays) {
                                // HARVEST! Scale by point-in-time efficiency
                                const harvestScaled = Math.floor(rule.quantity * farmEfficiency);
                                if (harvestScaled > 0) {
                                    if (f.autoSellOutputs) {
                                        const marketPrice = state.globalMarket.find(m => m.resource === rule.resource)?.sellPrice || 5;
                                        const b2bRevenue = harvestScaled * marketPrice;
                                        newCash += b2bRevenue;
                                        tempRev += b2bRevenue;
                                    } else {
                                        newWarehouse = mergeIntoWarehouse(newWarehouse, rule.resource, harvestScaled);
                                    }
                                    tempProd[rule.resource] = (tempProd[rule.resource] || 0) + harvestScaled;
                                }
                                newDelay = 0; // reset cycle
                            }
                            return { ...rule, currentCycleDelay: newDelay };
                        }
                        return rule;
                    });

                    return { ...f, production: newProd };
                });
            }

            // Time progression
            let nextHour = state.hour + 1;
            let nextDayCounter = state.dayCounter;
            let nextDate = new Date(state.inGameDate);
            let updatedLogs = [...state.logs];
            let newNotifications = [...state.notifications];
            let newMonthlyTracker = { ...state.monthlyReportTracker };

            // ── Daily Alerts (fire once per day at hour 8) ────────────────
            if (state.hour === 8) {
                for (const facility of newFacilities) {
                    // Retail out-of-stock alert
                    if (facility.type === 'retail' && facility.sells) {
                        for (const sell of facility.sells) {
                            const stock = getWarehouseQty(newWarehouse, sell.resource);
                            if (stock === 0) {
                                const id = `alert-stock-${facility.id}-${state.dayCounter}`;
                                if (!newNotifications.find(n => n.id === id)) {
                                    newNotifications = [{
                                        id,
                                        date: new Date().toISOString(),
                                        message: `⚠️ ${facility.name} has run out of ${sell.resource} stock!`,
                                        read: false,
                                        type: 'alert'
                                    }, ...newNotifications];
                                }
                            }
                        }
                    }
                    // Factory missing inputs + auto-buy off
                    if (facility.type === 'factory' && facility.inputs && !facility.autoBuyInputs) {
                        const efficiency = facility.currentWorkers >= facility.minWorkers
                            ? Math.min(1, facility.currentWorkers / facility.maxWorkers) : 0;
                        if (efficiency > 0) {
                            for (const input of facility.inputs) {
                                const needed = Math.floor(input.amount * efficiency);
                                const available = getWarehouseQty(newWarehouse, input.resource);
                                if (available < needed) {
                                    const id = `alert-inputs-${facility.id}-${state.dayCounter}`;
                                    if (!newNotifications.find(n => n.id === id)) {
                                        newNotifications = [{
                                            id,
                                            date: new Date().toISOString(),
                                            message: `🔴 ${facility.name} halted – missing ${input.resource} (Auto-Buy is OFF)`,
                                            read: false,
                                            type: 'alert'
                                        }, ...newNotifications];
                                    }
                                    break;
                                }
                            }
                        }
                    }
                }
            }

            // ── Accountant: 3-day loan reminders (at hour 8) ─────────────
            if (state.hour === 8) {
                for (const loan of state.activeLoans) {
                    const daysUntilDue = loan.nextDueDate - state.dayCounter;
                    if (daysUntilDue === 3) {
                        const reminderId = `accountant-remind-${loan.id}-${loan.nextDueDate}`;
                        if (!newNotifications.find(n => n.id === reminderId)) {
                            const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
                            newNotifications = [{
                                id: reminderId,
                                date: new Date().toISOString(),
                                message: `👔 Accountant: Boss, loan installment of ${fmt(loan.installmentAmount)} is due on Day ${loan.nextDueDate}. Please pay it manually in the Bank!`,
                                read: false,
                                type: 'accountant'
                            }, ...newNotifications];
                        }
                    }
                }
            }

            // Day rollover logic
            if (nextHour >= 24) {
                nextHour = 0;

                // Finalize Daily Log for the finishing day
                const newLog = {
                    day: state.dayCounter,
                    date: state.inGameDate,
                    revenue: tempRev,
                    expenses: tempExp,
                    maintenancePaid: tempMaint,
                    netProfit: tempRev - tempExp - tempMaint,
                    produced: tempProd,
                    sold: tempSold,
                };

                // Keep last 30 logs
                updatedLogs = [newLog, ...updatedLogs].slice(0, 30);

                // Add this day's totals to the monthly tracker BEFORE resetting
                newMonthlyTracker.salesRevenue += tempRev;
                newMonthlyTracker.supplyCosts += tempExp;

                // Reset daily accumulators for the new day
                tempRev = 0;
                tempExp = 0;
                tempMaint = 0;
                tempProd = {};
                tempSold = {};

                nextDayCounter++;
                nextDate.setDate(nextDate.getDate() + 1);
            }

            // ── Overdue Loan Penalty (check at day start, hour === 0) ──────
            let newCreditScore = state.creditScore;
            let newActiveLoans = [...state.activeLoans];
            if (state.hour === 0 && state.dayCounter > 1) {
                const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
                newActiveLoans = newActiveLoans.map(loan => {
                    // Only penalize loans that are past due AND not already flagged
                    if (state.dayCounter > loan.nextDueDate && !loan.isOverdue) {
                        newCreditScore = Math.max(300, newCreditScore - 50);
                        const lateFee = Math.round(loan.amountRemaining * 0.1);
                        const penaltyId = `accountant-overdue-${loan.id}-${state.dayCounter}`;
                        if (!newNotifications.find(n => n.id === penaltyId)) {
                            newNotifications = [{
                                id: penaltyId,
                                date: new Date().toISOString(),
                                message: `❗ Accountant: CRITICAL! We missed the ${fmt(loan.installmentAmount)} loan payment! Credit score plummeted by 50 pts and ${fmt(lateFee)} in late fees were applied!`,
                                read: false,
                                type: 'accountant'
                            }, ...newNotifications];
                        }
                        return {
                            ...loan,
                            isOverdue: true,
                            amountRemaining: loan.amountRemaining + lateFee,
                            nextDueDate: loan.nextDueDate + 7,
                        };
                    }
                    return loan;
                });
            }

            // ── Monthly Balance Sheet (at midnight of day % 30 === 0) ──────
            if (state.dayCounter > 0 && state.dayCounter % 30 === 0 && state.hour === 0) {
                // Compute total fixed costs for the month
                let monthlyFixed = 0;
                for (const f of newFacilities) {
                    monthlyFixed += f.maintenanceCost + f.currentWorkers * BASE_WORKER_SALARY;
                }
                const monthlyNet = newMonthlyTracker.salesRevenue - newMonthlyTracker.supplyCosts - monthlyFixed;
                const fmtk = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
                const reportId = `report-${state.dayCounter}`;
                if (!newNotifications.find(n => n.id === reportId)) {
                    newNotifications = [{
                        id: reportId,
                        date: new Date().toISOString(),
                        message: `📊 Monthly Report (Day ${state.dayCounter}): Sales: +${fmtk(newMonthlyTracker.salesRevenue)} | Supply Costs: -${fmtk(newMonthlyTracker.supplyCosts)} | Fixed Costs: -${fmtk(monthlyFixed)} | Net: ${monthlyNet >= 0 ? '+' : ''}${fmtk(monthlyNet)}`,
                        read: false,
                        type: 'report'
                    }, ...newNotifications];
                }
                // Reset monthly tracker
                newMonthlyTracker = { salesRevenue: 0, supplyCosts: 0 };
            }

            // Cap notifications at 50
            newNotifications = newNotifications.slice(0, 50);

            return {
                playerCash: newCash,
                playerFacilities: newFacilities,
                warehouse: newWarehouse,
                hour: nextHour,
                dayCounter: nextDayCounter,
                inGameDate: nextDate,
                logs: updatedLogs,
                notifications: newNotifications,
                monthlyReportTracker: newMonthlyTracker,
                creditScore: newCreditScore,
                activeLoans: newActiveLoans,

                dailyRevenue: tempRev,
                dailyExpenses: tempExp,
                dailyMaintenancePaid: tempMaint,
                dailyProduced: tempProd,
                dailySold: tempSold,
            };
        });
    },

    setGameSpeed: (speed) => set(() => ({ gameSpeed: speed, isPaused: speed === 0 })),

    toggleAutoBuy: (facilityId) => set((state) => ({
        playerFacilities: state.playerFacilities.map(f =>
            f.id === facilityId ? { ...f, autoBuyInputs: !f.autoBuyInputs } : f
        )
    })),

    setRetailPrice: (facilityId, resource, newPrice) =>
        set((state) => ({
            playerFacilities: state.playerFacilities.map((f) =>
                f.id === facilityId
                    ? {
                        ...f,
                        sells: f.sells?.map((s) =>
                            s.resource === resource
                                ? { ...s, currentPrice: Math.max(1, newPrice) }
                                : s
                        ),
                    }
                    : f
            ),
        })),

    setMarketingBudget: (facilityId, budget) => set((state) => ({
        playerFacilities: state.playerFacilities.map(f => {
            if (f.id === facilityId && f.type === 'retail') {
                return { ...f, marketingBudget: Math.max(0, budget) };
            }
            return f;
        })
    })),

    hireWorker: (facilityId, amount) => set((state) => ({
        playerFacilities: state.playerFacilities.map(f => {
            if (f.id === facilityId) {
                return { ...f, currentWorkers: Math.min(f.maxWorkers, f.currentWorkers + amount) };
            }
            return f;
        })
    })),

    fireWorker: (facilityId, amount) => set((state) => ({
        playerFacilities: state.playerFacilities.map(f => {
            if (f.id === facilityId) {
                return { ...f, currentWorkers: Math.max(0, f.currentWorkers - amount) };
            }
            return f;
        })
    })),

    // Debug / Setup actions
    buyFacility: (type) => set((state) => {
        let cost = 0;
        let newFacility: Facility | null = null;
        const count = state.playerFacilities.filter(f => f.type === type).length + 1;

        const uniqueId = `${type}-${count}-${Date.now()}`;

        if (type === 'farm') {
            cost = 1_000_000;
            newFacility = createFarm(uniqueId);
        } else if (type === 'bakery') {
            cost = 500_000;
            newFacility = createBakery(uniqueId);
        } else if (type === 'store') {
            cost = 250_000;
            newFacility = createStore(uniqueId);
        } else if (type === 'iron_mine') {
            cost = 2_000_000;
            newFacility = createIronMine(uniqueId);
        } else if (type === 'steel_mill') {
            cost = 3_000_000;
            newFacility = createSteelMill(uniqueId);
        } else if (type === 'car_factory') {
            cost = 10_000_000;
            newFacility = createCarFactory(uniqueId);
        } else if (type === 'cotton_farm') {
            cost = 500_000;
            newFacility = createCottonFarm(uniqueId);
        } else if (type === 'textile_mill') {
            cost = 1_000_000;
            newFacility = createTextileMill(uniqueId);
        } else if (type === 'clothing_factory') {
            cost = 1_500_000;
            newFacility = createClothingFactory(uniqueId);
        } else if (type === 'car_dealership') {
            cost = 1_000_000;
            newFacility = createCarLuxuryDealership(uniqueId);
        } else if (type === 'clothing_boutique') {
            cost = 500_000;
            newFacility = createClothingBoutique(uniqueId);
        }

        if (newFacility && state.playerCash >= cost) {
            return {
                playerCash: state.playerCash - cost,
                playerFacilities: [...state.playerFacilities, newFacility]
            };
        }
        return state;
    }),

    // ── Save & Load ────────────────────────────────
    startNewGame: (companyName, ceoName, startingCapital) => {
        // Build the startup loan: 20% total interest, 24 monthly installments
        const totalDebt = Math.round(startingCapital * 1.2);
        const installment = Math.round(totalDebt / 24);
        const startupLoan: Loan = {
            id: `startup-loan-${Date.now()}`,
            amountTotal: totalDebt,
            amountRemaining: totalDebt,
            installmentAmount: installment,
            nextDueDate: 30,
            isOverdue: false,
        };
        set({
            gameState: 'PLAYING',
            companyName,
            ceoName,
            currentSaveSlot: null,
            playerCash: startingCapital,
            playerFacilities: [],
            warehouse: [],
            logs: [],
            notifications: [],
            monthlyReportTracker: { salesRevenue: 0, supplyCosts: 0 },
            creditScore: 650,
            activeLoans: [startupLoan],
            inGameDate: new Date(2026, 0, 1),
            dayCounter: 1,
            hour: 0,
            gameSpeed: 1,
            isPaused: false,
            dailyRevenue: 0,
            dailyExpenses: 0,
            dailyMaintenancePaid: 0,
            dailyProduced: {},
            dailySold: {}
        });
    },

    saveGame: (slot) => {
        const state = get();
        // Don't save if in menu
        if (state.gameState === 'MENU') return;
        const key = `economy-sim-save-${slot}`;

        // We serialize the entire state...
        const serialized = JSON.stringify(state);
        localStorage.setItem(key, serialized);
    },

    loadGame: (slot) => {
        const key = `economy-sim-save-${slot}`;
        const data = localStorage.getItem(key);
        if (!data) return false;

        try {
            const parsed = JSON.parse(data) as Partial<EconomyState>;

            // Rehydrate Dates
            if (parsed.inGameDate) {
                parsed.inGameDate = new Date(parsed.inGameDate);
            }
            if (parsed.logs) {
                parsed.logs = parsed.logs.map(log => ({
                    ...log,
                    date: new Date(log.date)
                }));
            }

            // Force game speed to 0 so they load paused safely
            parsed.gameSpeed = 0;
            parsed.isPaused = true;
            // Ensure they are placed into PLAYING context
            parsed.gameState = 'PLAYING';
            // Track which slot was loaded for quick-save
            parsed.currentSaveSlot = slot;

            set((state) => ({
                ...state,
                ...parsed
            }));
            return true;
        } catch (e) {
            console.error("Failed to load save", e);
            return false;
        }
    },

    exitToMenu: () => set({
        gameState: 'MENU',
        gameSpeed: 0,
        isPaused: true
    }),

    toggleAutoSellOutputs: (facilityId: string) => set((state) => ({
        playerFacilities: state.playerFacilities.map(f =>
            f.id === facilityId && (f.type === 'factory' || f.type === 'farm')
                ? { ...f, autoSellOutputs: !f.autoSellOutputs }
                : f
        )
    })),

    manualTrade: (resource, tradeType, quantity) => {
        if (quantity <= 0) return;
        const state = get();
        const marketItem = state.globalMarket.find(m => m.resource === resource);
        if (!marketItem) return;

        if (tradeType === 'BUY') {
            const totalCost = quantity * marketItem.buyPrice;
            if (state.playerCash < totalCost) return; // Not enough funds
            set(s => ({
                playerCash: s.playerCash - totalCost,
                warehouse: mergeIntoWarehouse(s.warehouse, resource, quantity)
            }));
        } else {
            // SELL
            const inWarehouse = getWarehouseQty(state.warehouse, resource);
            const sellQty = Math.min(quantity, inWarehouse);
            if (sellQty <= 0) return; // Nothing to sell
            const totalRevenue = sellQty * marketItem.sellPrice;
            set(s => ({
                playerCash: s.playerCash + totalRevenue,
                warehouse: mergeIntoWarehouse(s.warehouse, resource, -sellQty)
            }));
        }
    },

    markAllNotificationsRead: () => set((state) => ({
        notifications: state.notifications.map((n: Notification) => ({ ...n, read: true }))
    })),

    payLoanInstallment: (loanId) => {
        const state = get();
        const loan = state.activeLoans.find(l => l.id === loanId);
        if (!loan) return;

        const payment = Math.min(loan.installmentAmount, loan.amountRemaining);
        if (state.playerCash < payment) return; // Can't afford it

        const newRemaining = Math.max(0, loan.amountRemaining - payment);
        const newCreditScore = Math.min(850, state.creditScore + 10);
        const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

        const paidNotif: Notification = {
            id: `accountant-paid-${loanId}-${state.dayCounter}`,
            date: new Date().toISOString(),
            message: newRemaining <= 0
                ? `👔 Accountant: Excellent news! The startup loan has been fully repaid! Credit score +10 pts → ${newCreditScore}.`
                : `👔 Accountant: Installment of ${fmt(payment)} paid. Remaining: ${fmt(newRemaining)}. Next due: Day ${loan.nextDueDate + 30}. Credit score +10 pts → ${newCreditScore}.`,
            read: false,
            type: 'accountant'
        };

        set((s) => ({
            playerCash: s.playerCash - payment,
            creditScore: newCreditScore,
            notifications: [paidNotif, ...s.notifications].slice(0, 50),
            activeLoans: newRemaining <= 0
                ? s.activeLoans.filter(l => l.id !== loanId)
                : s.activeLoans.map(l =>
                    l.id === loanId
                        ? { ...l, amountRemaining: newRemaining, isOverdue: false, nextDueDate: l.nextDueDate + 30 }
                        : l
                )
        }));
    },

    takeLoan: (amount) => {
        const state = get();
        if (amount <= 0) return;

        // Credit score determines interest rate
        let interestRate = 0;
        if (state.creditScore < 500) return; // Denied
        else if (state.creditScore <= 650) interestRate = 0.15;
        else interestRate = 0.05;

        const totalDebt = Math.round(amount * (1 + interestRate));
        const installment = Math.round(totalDebt / 24);
        const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

        const newLoan: Loan = {
            id: `loan-${Date.now()}`,
            amountTotal: totalDebt,
            amountRemaining: totalDebt,
            installmentAmount: installment,
            nextDueDate: state.dayCounter + 30,
            isOverdue: false,
        };

        const loanNotif: Notification = {
            id: `accountant-newloan-${newLoan.id}`,
            date: new Date().toISOString(),
            message: `👔 Accountant: New loan of ${fmt(amount)} approved at ${(interestRate * 100).toFixed(0)}% interest. Total payback: ${fmt(totalDebt)} over 24 months (${fmt(installment)}/mo). First payment due Day ${newLoan.nextDueDate}.`,
            read: false,
            type: 'accountant'
        };

        set((s) => ({
            playerCash: s.playerCash + amount,
            activeLoans: [...s.activeLoans, newLoan],
            notifications: [loanNotif, ...s.notifications].slice(0, 50),
        }));
    }
}));
