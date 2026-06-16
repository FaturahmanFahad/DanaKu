/**
 * DanaKu - Budget Circular SVG Ring Component
 */

const BudgetRing = {
    update: function(monthlyBudget, currentExpense) {
        const budgetLimitValEl = document.getElementById('budget-limit-val');
        const budgetExpenseValEl = document.getElementById('budget-expense-val');
        const progressCircle = document.getElementById('budget-radial-progress');
        const budgetPctEl = document.getElementById('budget-pct');
        const budgetAlertEl = document.getElementById('budget-alert');

        if (!budgetLimitValEl || !budgetExpenseValEl || !progressCircle || !budgetPctEl) return;

        // Display labels in IDR format
        budgetLimitValEl.textContent = Helpers.formatIDR(monthlyBudget);
        budgetExpenseValEl.textContent = Helpers.formatIDR(currentExpense);

        // Circle circumference for R=40 is 251.2 (2 * PI * R)
        const circumference = 251.2;
        progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;

        if (monthlyBudget === 0) {
            progressCircle.style.strokeDashoffset = circumference;
            budgetPctEl.textContent = '0%';
            progressCircle.setAttribute('class', 'progress-ring-circle stroke-indigo-500 transition-all duration-500');
            if (budgetAlertEl) budgetAlertEl.classList.add('hidden');
            return;
        }

        const pct = Math.round((currentExpense / monthlyBudget) * 100);
        budgetPctEl.textContent = `${pct}%`;

        // Calculate offset
        const clampedPct = Math.min(pct, 100);
        const offset = circumference - (clampedPct / 100) * circumference;
        progressCircle.style.strokeDashoffset = offset;

        // Progressive color styling based on percentage
        if (pct < 65) {
            progressCircle.setAttribute('class', 'progress-ring-circle stroke-emerald-500 transition-all duration-500');
            if (budgetAlertEl) budgetAlertEl.classList.add('hidden');
        } else if (pct < 90) {
            progressCircle.setAttribute('class', 'progress-ring-circle stroke-amber-500 transition-all duration-500');
            if (budgetAlertEl) {
                budgetAlertEl.classList.remove('hidden', 'bg-rose-500/10', 'border-rose-500/30 text-rose-400');
                budgetAlertEl.classList.add('bg-amber-500/10', 'border-amber-500/30', 'text-amber-400');
                budgetAlertEl.querySelector('.alert-title').textContent = 'Peringatan Budget Hampir Habis!';
                budgetAlertEl.querySelector('.alert-desc').textContent = 'Pengeluaran Anda melebihi 65% dari batas budget bulanan.';
            }
        } else {
            progressCircle.setAttribute('class', 'progress-ring-circle stroke-rose-500 transition-all duration-500');
            if (budgetAlertEl) {
                budgetAlertEl.classList.remove('hidden', 'bg-amber-500/10', 'border-amber-500/30 text-amber-400');
                budgetAlertEl.classList.add('bg-rose-500/10', 'border-rose-500/30', 'text-rose-400');
                budgetAlertEl.querySelector('.alert-title').textContent = 'Peringatan Melebihi Batas!';
                budgetAlertEl.querySelector('.alert-desc').textContent = pct >= 100 
                    ? 'Pengeluaran Anda TELAH MELEBIHI batas budget bulanan yang ditentukan!'
                    : 'Pengeluaran Anda kritis mendekati 90% dari batas budget bulanan.';
            }
        }
    }
};
