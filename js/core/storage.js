/**
 * DanaKu - LocalStorage Interface (Data Access Layer)
 * Isolates user records based on active session emails.
 */

const StorageManager = {
    // Get transaction key
    getTxKey: function(email) {
        return `danaku_transactions_${email}`;
    },

    // Get budget key
    getBudgetKey: function(email) {
        return `danaku_budget_${email}`;
    },

    // Get category budgets key
    getCatBudgetKey: function(email) {
        return `danaku_category_budgets_${email}`;
    },

    // Get savings goals key
    getGoalsKey: function(email) {
        return `danaku_goals_${email}`;
    },

    // Get active theme key
    getThemeKey: function(email) {
        return `danaku_theme_${email}`;
    },

    // TRANSACTIONS
    getTransactions: function(email) {
        const stored = localStorage.getItem(this.getTxKey(email));
        return stored ? JSON.parse(stored) : [];
    },

    saveTransactions: function(email, transactions) {
        localStorage.setItem(this.getTxKey(email), JSON.stringify(transactions));
    },

    // MONTHLY BUDGET LIMITS
    getMonthlyBudget: function(email) {
        const stored = localStorage.getItem(this.getBudgetKey(email));
        return stored ? parseInt(stored, 10) : 2000000; // default 2 mil IDR
    },

    saveMonthlyBudget: function(email, amount) {
        localStorage.setItem(this.getBudgetKey(email), amount.toString());
    },

    // CATEGORY BUDGET LIMITS
    getCategoryBudgets: function(email) {
        const stored = localStorage.getItem(this.getCatBudgetKey(email));
        return stored ? JSON.parse(stored) : {}; // e.g. { 'Makanan': 500000 }
    },

    saveCategoryBudgets: function(email, budgets) {
        localStorage.setItem(this.getCatBudgetKey(email), JSON.stringify(budgets));
    },

    // SAVINGS GOALS (TABUNGAN TARGET)
    getSavingsGoals: function(email) {
        const stored = localStorage.getItem(this.getGoalsKey(email));
        return stored ? JSON.parse(stored) : [];
    },

    saveSavingsGoals: function(email, goals) {
        localStorage.setItem(this.getGoalsKey(email), JSON.stringify(goals));
    },

    // USER THEME
    getUserTheme: function(email) {
        const stored = localStorage.getItem(this.getThemeKey(email));
        return stored ? stored : 'midnight';
    },

    saveUserTheme: function(email, theme) {
        localStorage.setItem(this.getThemeKey(email), theme);
    }
};
