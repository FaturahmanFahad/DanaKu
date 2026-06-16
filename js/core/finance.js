/**
 * DanaKu - Financial Calculation & Analytics Engine
 */

const FinanceEngine = {
    // Calculate totals: balance, income, expense
    calculateSummary: function(transactions) {
        let income = 0;
        let expense = 0;

        transactions.forEach(tx => {
            const amount = parseInt(tx.amount, 10) || 0;
            if (tx.type === 'income') {
                income += amount;
            } else if (tx.type === 'expense') {
                expense += amount;
            }
        });

        return {
            income: income,
            expense: expense,
            balance: income - expense
        };
    },

    // Analyze financial health score based on savings rate
    analyzeHealth: function(summary, transactionCount) {
        if (transactionCount === 0 || (summary.income === 0 && summary.expense === 0)) {
            return {
                status: 'Belum Ada Data',
                statusClass: 'text-slate-400 font-bold',
                barClass: 'bg-slate-700 w-1/4',
                tip: 'Silakan tambahkan data transaksi pemasukan dan pengeluaran Anda untuk melihat analisis kesehatan keuangan.'
            };
        }

        // If no income but has expenses, health is in critical state
        if (summary.income <= 0 && summary.expense > 0) {
            return {
                status: 'Waspada (Defisit)',
                statusClass: 'text-rose-500 font-bold animate-pulse',
                barClass: 'bg-rose-500 w-12',
                tip: 'Waspada! Anda memiliki pengeluaran tanpa adanya pemasukan aktif. Segera cari sumber pemasukan atau batasi pengeluaran Anda!'
            };
        }

        // Calculate Savings Rate percentage
        const savingsRate = (summary.balance / summary.income) * 100;

        if (savingsRate >= 35) {
            return {
                status: 'Sangat Sehat',
                statusClass: 'text-emerald-400 font-bold',
                barClass: 'bg-emerald-500 w-full',
                tip: 'Luar biasa! Rasio tabungan Anda sangat tinggi. Pertahankan alokasi dana dan teruskan investasi serta tabungan konsisten Anda.'
            };
        } else if (savingsRate >= 15) {
            return {
                status: 'Cukup Sehat',
                statusClass: 'text-indigo-400 font-bold',
                barClass: 'bg-indigo-500 w-2/3',
                tip: 'Kondisi keuangan Anda relatif stabil. Coba kurangi pengeluaran non-primer agar rasio tabungan bisa ditingkatkan ke tingkat prima.'
            };
        } else {
            return {
                status: 'Waspada (Kritis)',
                statusClass: 'text-rose-400 font-bold',
                barClass: 'bg-rose-500 w-1/3',
                tip: 'Peringatan! Porsi pengeluaran terlalu besar dibanding pemasukan. Evaluasi kembali catatan belanja Anda dan tekan pengeluaran tersier.'
            };
        }
    },

    // Update goal balance and return the updated goal objects and actual adjustment amount
    updateGoalBalance: function(goals, goalId, amount, type, currentBalance) {
        const updatedGoals = goals.map(goal => {
            if (goal.id === goalId) {
                const current = goal.current || 0;
                let actualAmount = 0;

                if (type === 'deposit') {
                    const maxDeposit = goal.target - current;
                    actualAmount = Math.min(amount, maxDeposit);
                    goal.current = current + actualAmount;
                    goal.actualAmount = actualAmount; // temporary holder to return
                } else if (type === 'withdraw') {
                    actualAmount = Math.min(amount, current);
                    goal.current = current - actualAmount;
                    goal.actualAmount = actualAmount; // temporary holder to return
                }
            }
            return goal;
        });

        const targetGoal = updatedGoals.find(g => g.id === goalId);
        const actualAmount = targetGoal ? targetGoal.actualAmount : 0;
        
        // Clean up temporary property
        if (targetGoal) {
            delete targetGoal.actualAmount;
        }

        return {
            goals: updatedGoals,
            actualAmount: actualAmount
        };
    }
};
