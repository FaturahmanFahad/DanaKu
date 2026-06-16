/**
 * DanaKu - Core Coordinator & Application Bootstrapper (v3.0)
 * Manages themePresets, savingsGoals, categoryBudgets, printableReports,
 * and boots modular components.
 */

// Global state variables
let currentUser = null;
let transactions = [];
let monthlyBudget = 2000000;
let activeTheme = 'midnight';
let savingsGoals = [];
let categoryBudgets = {};
let activeChartTab = 'doughnut';

// --- BOOTSTRAPPER ---
document.addEventListener('DOMContentLoaded', () => {
    // Session Guard check
    const session = localStorage.getItem('danaku_session');
    if (!session) {
        return; // auth.js will handle redirect
    }
    currentUser = JSON.parse(session);

    // Set Greeting Header
    const userGreetingEl = document.getElementById('user-greeting');
    if (userGreetingEl) {
        userGreetingEl.textContent = `Halo, ${currentUser.name}`;
    }

    // Load Local Records
    loadApplicationState();

    // Initialize Components
    ChartManager.init(categoriesConfig);
    
    // Register Table and delete handler
    TransactionTable.init(categoriesConfig, (id) => {
        deleteTransaction(id);
    });

    // Populate theme presets selectors UI
    setupThemePresetsSelector();

    // Bind event listeners
    bindEventListeners();

    // Initial render
    populateCategoryDropdown();
    populateBudgetLimitsDropdown();
    updateDashboard();
});

// Load records from StorageManager
function loadApplicationState() {
    // Transactions
    transactions = StorageManager.getTransactions(currentUser.email);

    // Budgets
    monthlyBudget = StorageManager.getMonthlyBudget(currentUser.email);

    // Active Theme
    activeTheme = StorageManager.getUserTheme(currentUser.email);
    document.documentElement.setAttribute('data-theme', activeTheme);

    // Savings Goals
    savingsGoals = StorageManager.getSavingsGoals(currentUser.email);

    // Category Budgets
    categoryBudgets = StorageManager.getCategoryBudgets(currentUser.email);

    // Bind budget input value
    const budgetInput = document.getElementById('budget-input');
    if (budgetInput) {
        budgetInput.value = monthlyBudget;
    }
}

// Save all states
function saveApplicationState() {
    StorageManager.saveTransactions(currentUser.email, transactions);
    StorageManager.saveMonthlyBudget(currentUser.email, monthlyBudget);
    StorageManager.saveSavingsGoals(currentUser.email, savingsGoals);
    StorageManager.saveCategoryBudgets(currentUser.email, categoryBudgets);
}

// Bind Global UI Actions
function bindEventListeners() {
    // Transaction Type selector changes categories dropdown
    const typeSelect = document.getElementById('tx-type');
    if (typeSelect) {
        typeSelect.addEventListener('change', () => {
            populateCategoryDropdown();
        });
    }

    // Submit form transaction
    const txForm = document.getElementById('tx-form');
    if (txForm) {
        txForm.addEventListener('submit', handleAddTransaction);
    }

    // Budget Limit Input Change
    const budgetInput = document.getElementById('budget-input');
    const updateBudgetBtn = document.getElementById('update-budget-btn');
    if (updateBudgetBtn && budgetInput) {
        updateBudgetBtn.addEventListener('click', () => {
            const val = parseInt(budgetInput.value, 10);
            if (!isNaN(val) && val >= 0) {
                monthlyBudget = val;
                StorageManager.saveMonthlyBudget(currentUser.email, monthlyBudget);
                Toast.show('Batas budget bulanan berhasil diperbarui!', 'success');
                updateDashboard();
            } else {
                Toast.show('Masukkan nilai budget yang valid!', 'error');
            }
        });
    }

    // Chart toggle tabs
    const tabDoughnut = document.getElementById('chart-tab-doughnut');
    const tabBar = document.getElementById('chart-tab-bar');

    if (tabDoughnut && tabBar) {
        tabDoughnut.addEventListener('click', () => {
            activeChartTab = 'doughnut';
            tabDoughnut.classList.add('active');
            tabBar.classList.remove('active');
            ChartManager.update(transactions, activeChartTab);
        });
        tabBar.addEventListener('click', () => {
            activeChartTab = 'bar';
            tabBar.classList.add('active');
            tabDoughnut.classList.remove('active');
            ChartManager.update(transactions, activeChartTab);
        });
    }

    // Filters and Search table hookups
    const searchInput = document.getElementById('search-tx');
    const filterType = document.getElementById('filter-type');
    const filterCategory = document.getElementById('filter-category');
    const sortTx = document.getElementById('sort-tx');

    if (searchInput) searchInput.addEventListener('input', () => updateTransactionTableWrapper());
    if (filterType) {
        filterType.addEventListener('change', () => {
            populateHistoryCategoryFilter();
            updateTransactionTableWrapper();
        });
    }
    if (filterCategory) filterCategory.addEventListener('change', () => updateTransactionTableWrapper());
    if (sortTx) sortTx.addEventListener('change', () => updateTransactionTableWrapper());

    // Print PDF button
    const printReportBtn = document.getElementById('print-report-btn');
    if (printReportBtn) {
        printReportBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Savings Goals Form Submit
    const goalForm = document.getElementById('goal-form');
    if (goalForm) {
        goalForm.addEventListener('submit', handleAddSavingsGoal);
    }

    // Category Budgets Form Submit
    const catBudgetForm = document.getElementById('cat-budget-form');
    if (catBudgetForm) {
        catBudgetForm.addEventListener('submit', handleSetCategoryBudget);
    }
}

// --- RENDERING & CRUD HANDLERS ---

function updateDashboard() {
    // Calculate aggregates
    const summary = FinanceEngine.calculateSummary(transactions);

    // Update summary metric cards
    const balanceEl = document.getElementById('total-balance');
    const incomeEl = document.getElementById('total-income');
    const expenseEl = document.getElementById('total-expense');

    if (balanceEl) {
        balanceEl.textContent = Helpers.formatIDR(summary.balance);
        balanceEl.className = summary.balance < 0 
            ? 'text-2xl font-bold text-rose-500 transition-colors' 
            : 'text-2xl font-bold text-emerald-500 transition-colors';
    }
    if (incomeEl) incomeEl.textContent = Helpers.formatIDR(summary.income);
    if (expenseEl) expenseEl.textContent = Helpers.formatIDR(summary.expense);

    // Update Circular progress SVG Ring
    BudgetRing.update(monthlyBudget, summary.expense);

    // Update health analytics widget
    const health = FinanceEngine.analyzeHealth(summary, transactions.length);
    const statusEl = document.getElementById('health-status');
    const barEl = document.getElementById('health-bar');
    const tipEl = document.getElementById('health-tip');

    if (statusEl) {
        statusEl.textContent = health.status;
        statusEl.setAttribute('class', health.statusClass);
    }
    if (barEl) barEl.setAttribute('class', `h-2 rounded-full transition-all duration-500 ${health.barClass}`);
    if (tipEl) tipEl.textContent = health.tip;

    // Render Savings Goals
    renderSavingsGoalsWidget(summary.balance);

    // Render Category Budgets
    renderCategoryBudgetsWidget();

    // Render paginated transaction table
    populateHistoryCategoryFilter();
    TransactionTable.render(transactions);

    // Draw charts
    ChartManager.update(transactions, activeChartTab);
}

// ADD TRANSACTIONS
function handleAddTransaction(e) {
    e.preventDefault();

    const titleEl = document.getElementById('tx-title');
    const amountEl = document.getElementById('tx-amount');
    const typeEl = document.getElementById('tx-type');
    const categoryEl = document.getElementById('tx-category');
    const dateEl = document.getElementById('tx-date');

    if (!titleEl || !amountEl || !typeEl || !categoryEl || !dateEl) return;

    const title = titleEl.value.trim();
    const amount = parseInt(amountEl.value, 10);
    const type = typeEl.value;
    const category = categoryEl.value;
    const date = dateEl.value;

    if (!title) {
        Toast.show('Judul transaksi tidak boleh kosong!', 'error');
        return;
    }
    if (isNaN(amount) || amount <= 0) {
        Toast.show('Nominal harus berupa angka positif!', 'error');
        return;
    }
    if (!date) {
        Toast.show('Pilih tanggal transaksi!', 'error');
        return;
    }

    // Check if adding this expense exceeds category budget limit
    if (type === 'expense' && categoryBudgets[category]) {
        const spent = transactions
            .filter(t => t.type === 'expense' && t.category === category)
            .reduce((sum, t) => sum + t.amount, 0);
        
        const limit = categoryBudgets[category];
        if (spent + amount > limit) {
            Toast.show(`Peringatan! Anggaran kategori ${category} terlampaui.`, 'warning');
        }
    }

    // Append transaction
    const newTx = {
        id: Helpers.generateId('tx'),
        title,
        amount,
        type,
        category,
        date
    };

    transactions.push(newTx);
    saveApplicationState();
    Toast.show('Transaksi berhasil ditambahkan!', 'success');

    titleEl.value = '';
    amountEl.value = '';

    updateDashboard();
}

// DELETE TRANSACTIONS
function deleteTransaction(id) {
    transactions = transactions.filter(tx => tx.id !== id);
    saveApplicationState();
    Toast.show('Transaksi berhasil dihapus.', 'success');
    updateDashboard();
}

// --- SAVINGS GOALS (TABUNGAN TARGET) ACTIONS ---

// Add a target savings goal
function handleAddSavingsGoal(e) {
    e.preventDefault();

    const nameEl = document.getElementById('goal-name');
    const targetEl = document.getElementById('goal-target');
    const dateEl = document.getElementById('goal-date');

    if (!nameEl || !targetEl || !dateEl) return;

    const name = nameEl.value.trim();
    const target = parseInt(targetEl.value, 10);
    const date = dateEl.value;

    if (!name) {
        Toast.show('Nama target tabungan tidak boleh kosong!', 'error');
        return;
    }
    if (isNaN(target) || target <= 0) {
        Toast.show('Nominal target harus bernilai positif!', 'error');
        return;
    }
    if (!date) {
        Toast.show('Pilih target tenggat tanggal!', 'error');
        return;
    }

    const newGoal = {
        id: Helpers.generateId('goal'),
        name,
        target,
        current: 0,
        date
    };

    savingsGoals.push(newGoal);
    saveApplicationState();
    Toast.show('Target tabungan baru berhasil dibuat!', 'success');

    nameEl.value = '';
    targetEl.value = '';
    dateEl.value = '';

    updateDashboard();
}

// Deposit funds into specific savings goal from main balance
function depositToGoal(goalId, currentBalance) {
    const amountStr = prompt("Masukkan jumlah nominal uang yang ingin ditabung (IDR):");
    if (!amountStr) return;

    const amount = parseInt(amountStr, 10);
    if (isNaN(amount) || amount <= 0) {
        Toast.show('Masukkan nominal angka positif!', 'error');
        return;
    }

    if (currentBalance < amount) {
        Toast.show('Saldo utama tidak mencukupi untuk ditabung!', 'error');
        return;
    }

    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    const result = FinanceEngine.updateGoalBalance(savingsGoals, goalId, amount, 'deposit', currentBalance);
    
    savingsGoals = result.goals;

    // Log a transaction record as an expense
    const newTx = {
        id: Helpers.generateId('tx'),
        title: `Tabungan: ${goal.name}`,
        amount: result.actualAmount,
        type: 'expense',
        category: 'Investasi',
        date: new Date().toISOString().split('T')[0]
    };
    transactions.push(newTx);

    saveApplicationState();
    Toast.show(`Rp ${result.actualAmount.toLocaleString('id-ID')} disisihkan ke target tabungan!`, 'success');
    updateDashboard();
}

// Withdraw funds back to main balance from specific savings goal
function withdrawFromGoal(goalId) {
    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    if (goal.current <= 0) {
        Toast.show('Belum ada dana yang terkumpul untuk ditarik!', 'error');
        return;
    }

    const amountStr = prompt(`Masukkan jumlah nominal yang ingin ditarik (Maks Rp ${goal.current.toLocaleString('id-ID')}):`);
    if (!amountStr) return;

    const amount = parseInt(amountStr, 10);
    if (isNaN(amount) || amount <= 0) {
        Toast.show('Masukkan nominal angka positif!', 'error');
        return;
    }

    const result = FinanceEngine.updateGoalBalance(savingsGoals, goalId, amount, 'withdraw', 0);
    
    savingsGoals = result.goals;

    // Log a transaction record as income
    const newTx = {
        id: Helpers.generateId('tx'),
        title: `Tarik Dana: ${goal.name}`,
        amount: result.actualAmount,
        type: 'income',
        category: 'Investasi',
        date: new Date().toISOString().split('T')[0]
    };
    transactions.push(newTx);

    saveApplicationState();
    Toast.show(`Rp ${result.actualAmount.toLocaleString('id-ID')} berhasil ditarik ke saldo utama!`, 'success');
    updateDashboard();
}

// Delete savings target
function deleteGoal(goalId) {
    if (confirm('Apakah Anda yakin ingin menghapus target tabungan ini? Dana yang sudah terkumpul akan hilang dari pencatatan target.')) {
        savingsGoals = savingsGoals.filter(g => g.id !== goalId);
        saveApplicationState();
        Toast.show('Target tabungan berhasil dihapus.', 'success');
        updateDashboard();
    }
}

// Render Tabungan Target Widgets
function renderSavingsGoalsWidget(currentBalance) {
    const listContainer = document.getElementById('goals-list-container');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    if (savingsGoals.length === 0) {
        listContainer.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">Belum ada target tabungan yang ditambahkan</p>`;
        return;
    }

    savingsGoals.forEach(goal => {
        const pct = Math.min(Math.round(((goal.current || 0) / goal.target) * 100), 100);
        
        const goalCard = document.createElement('div');
        goalCard.className = 'p-4 rounded-xl bg-slate-950/40 border border-slate-900 goal-card-hover space-y-2.5';
        goalCard.innerHTML = `
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="text-xs font-bold text-slate-200">${goal.name}</h4>
                    <span class="text-[9px] text-slate-500">Tenggat: ${Helpers.formatDateString(goal.date)}</span>
                </div>
                <button onclick="deleteGoal('${goal.id}')" class="text-slate-600 hover:text-rose-400 text-xs">
                    ✕
                </button>
            </div>
            
            <!-- Progress Bar -->
            <div class="space-y-1">
                <div class="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>${Helpers.formatIDR(goal.current || 0)} / ${Helpers.formatIDR(goal.target)}</span>
                    <span class="font-bold text-indigo-400">${pct}%</span>
                </div>
                <div class="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div class="theme-primary-bg h-1.5 rounded-full" style="width: ${pct}%"></div>
                </div>
            </div>

            <!-- Actions buttons -->
            <div class="grid grid-cols-2 gap-2 text-[10px] font-bold pt-1">
                <button onclick="depositToGoal('${goal.id}', ${currentBalance})" class="py-1.5 px-2.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-indigo-400 hover:text-white transition-all text-center">
                    ➕ Tabung
                </button>
                <button onclick="withdrawFromGoal('${goal.id}')" class="py-1.5 px-2.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-amber-500 hover:text-white transition-all text-center">
                    ➖ Tarik
                </button>
            </div>
        `;
        listContainer.appendChild(goalCard);
    });
}

// --- CATEGORY BUDGETS LIMITS ACTIONS ---

// Set specific budget limit for category
function handleSetCategoryBudget(e) {
    e.preventDefault();

    const categoryEl = document.getElementById('cat-budget-category');
    const limitEl = document.getElementById('cat-budget-limit');

    if (!categoryEl || !limitEl) return;

    const category = categoryEl.value;
    const limit = parseInt(limitEl.value, 10);

    if (isNaN(limit) || limit <= 0) {
        Toast.show('Masukkan nominal batas budget yang valid!', 'error');
        return;
    }

    categoryBudgets[category] = limit;
    saveApplicationState();
    Toast.show(`Batas anggaran kategori ${category} berhasil disimpan!`, 'success');

    limitEl.value = '';
    updateDashboard();
}

// Remove category budget limit
function removeCategoryBudget(category) {
    if (confirm(`Hapus batas budget untuk kategori ${category}?`)) {
        delete categoryBudgets[category];
        saveApplicationState();
        Toast.show(`Batas anggaran kategori ${category} dihapus.`, 'success');
        updateDashboard();
    }
}

// Populate target category selector dropdown
function populateBudgetLimitsDropdown() {
    const select = document.getElementById('cat-budget-category');
    if (!select) return;

    select.innerHTML = '';
    // Mix all categories
    const categories = { ...categoriesConfig.expense };
    Object.keys(categories).forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = `${categories[cat].emoji} ${cat}`;
        select.appendChild(option);
    });
}

// Render category budgets widget
function renderCategoryBudgetsWidget() {
    const listContainer = document.getElementById('cat-budgets-list-container');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    const activeCategories = Object.keys(categoryBudgets);
    if (activeCategories.length === 0) {
        listContainer.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">Belum ada anggaran kategori yang ditentukan</p>`;
        return;
    }

    activeCategories.forEach(cat => {
        const limit = categoryBudgets[cat];
        // Calculate spent amount in this category
        const spent = transactions
            .filter(tx => tx.type === 'expense' && tx.category === cat)
            .reduce((sum, tx) => sum + tx.amount, 0);

        const pct = Math.min(Math.round((spent / limit) * 100), 100);
        const config = categoriesConfig.expense[cat] || { emoji: '📦' };

        let progressColor = 'theme-primary-bg';
        let alertBadge = '';

        if (pct >= 100) {
            progressColor = 'bg-rose-500 glow-rose';
            alertBadge = `<span class="px-1.5 py-0.5 rounded text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold uppercase">Melebihi Limit</span>`;
        } else if (pct >= 80) {
            progressColor = 'bg-amber-500';
            alertBadge = `<span class="px-1.5 py-0.5 rounded text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase">Kritis</span>`;
        }

        const catCard = document.createElement('div');
        catCard.className = 'p-3.5 rounded-xl bg-slate-950/40 border border-slate-900 space-y-2';
        catCard.innerHTML = `
            <div class="flex justify-between items-center text-xs font-semibold text-slate-200">
                <span class="flex items-center gap-1">
                    <span>${config.emoji}</span> ${cat}
                </span>
                <div class="flex items-center gap-2">
                    ${alertBadge}
                    <button onclick="removeCategoryBudget('${cat}')" class="text-slate-600 hover:text-rose-400 text-xs">
                        ✕
                    </button>
                </div>
            </div>
            
            <div class="space-y-1">
                <div class="flex justify-between text-[10px] text-slate-400">
                    <span>Terpakai: ${Helpers.formatIDR(spent)}</span>
                    <span>Batas: ${Helpers.formatIDR(limit)}</span>
                </div>
                <div class="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div class="${progressColor} h-1.5 rounded-full transition-all duration-300" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
        listContainer.appendChild(catCard);
    });
}

// --- THEME PRESETS SELECTOR ENGINE ---

function setupThemePresetsSelector() {
    const wrapper = document.getElementById('theme-switcher-container');
    if (!wrapper) return;

    wrapper.innerHTML = '';

    const themesList = [
        { id: 'midnight', name: 'Indigo', color: 'bg-indigo-500' },
        { id: 'forest', name: 'Forest', color: 'bg-emerald-500' },
        { id: 'cyberpunk', name: 'Cyber', color: 'bg-purple-500' },
        { id: 'solar', name: 'Solar', color: 'bg-amber-500' }
    ];

    themesList.forEach(t => {
        const btn = document.createElement('button');
        btn.title = `Ganti tema ke ${t.name}`;
        
        let borderStyle = t.id === activeTheme ? 'border-white scale-110 shadow-lg' : 'border-slate-800 hover:scale-105';
        btn.className = `w-5 h-5 rounded-full ${t.color} border-2 ${borderStyle} transition-all duration-150`;
        
        btn.addEventListener('click', () => {
            activeTheme = t.id;
            StorageManager.saveUserTheme(currentUser.email, activeTheme);
            document.documentElement.setAttribute('data-theme', activeTheme);
            Toast.show(`Warna aksen diubah ke tema ${t.name}!`, 'success');
            
            // Re-render components
            setupThemePresetsSelector();
            updateDashboard();
        });
        wrapper.appendChild(btn);
    });
}

// --- TABLE DELEGATORS ---
function updateTransactionTableWrapper() {
    TransactionTable.currentPage = 1;
    TransactionTable.render(transactions);
}

function populateCategoryDropdown() {
    const typeSelect = document.getElementById('tx-type');
    const categorySelect = document.getElementById('tx-category');
    if (!typeSelect || !categorySelect) return;

    const type = typeSelect.value;
    const categories = categoriesConfig[type];

    categorySelect.innerHTML = '';
    Object.keys(categories).forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = `${categories[cat].emoji} ${cat}`;
        categorySelect.appendChild(option);
    });
}

function populateHistoryCategoryFilter() {
    const filterType = document.getElementById('filter-type');
    const filterCategory = document.getElementById('filter-category');
    if (!filterType || !filterCategory) return;

    const selectedType = filterType.value;
    const currentVal = filterCategory.value;

    filterCategory.innerHTML = '<option value="all">Semua Kategori</option>';

    if (selectedType === 'all') {
        const combined = { ...categoriesConfig.expense, ...categoriesConfig.income };
        Object.keys(combined).forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = `${combined[cat].emoji} ${cat}`;
            filterCategory.appendChild(option);
        });
    } else {
        const categories = categoriesConfig[selectedType];
        Object.keys(categories).forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = `${categories[cat].emoji} ${cat}`;
            filterCategory.appendChild(option);
        });
    }

    if (Array.from(filterCategory.options).some(opt => opt.value === currentVal)) {
        filterCategory.value = currentVal;
    }
}
