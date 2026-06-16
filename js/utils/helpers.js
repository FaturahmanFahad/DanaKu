/**
 * DanaKu - Formatting & Helper Utilities
 */

const Helpers = {
    // Format number to Indonesian Rupiah currency style
    formatIDR: function(number) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(number);
    },

    // Convert YYYY-MM-DD date string to Indonesian representation
    formatDateString: function(dateStr) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        const date = new Date(dateStr);
        return isNaN(date) ? dateStr : date.toLocaleDateString('id-ID', options);
    },

    // Generate unique ID for transactions or savings goals
    generateId: function(prefix = 'id') {
        return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }
};

// Categories configuration with symbols & colors
const categoriesConfig = {
    expense: {
        'Makanan': { emoji: '🍔', color: '#f43f5e' }, // Rose-500
        'Transportasi': { emoji: '🚗', color: '#fb923c' }, // Orange-400
        'Belanja': { emoji: '🛍️', color: '#a855f7' }, // Purple-500
        'Hiburan': { emoji: '🎮', color: '#ec4899' }, // Pink-500
        'Kebutuhan Rumah': { emoji: '🏠', color: '#eab308' }, // Yellow-500
        'Lain-lain': { emoji: '📦', color: '#64748b' } // Slate-500
    },
    income: {
        'Gaji': { emoji: '💼', color: '#10b981' }, // Emerald-500
        'Investasi': { emoji: '📈', color: '#3b82f6' }, // Blue-500
        'Bisnis': { emoji: '🏢', color: '#06b6d4' }, // Cyan-500
        'Hadiah': { emoji: '🎁', color: '#f59e0b' }, // Amber-500
        'Lain-lain': { emoji: '💰', color: '#94a3b8' } // Slate-400
    }
};
