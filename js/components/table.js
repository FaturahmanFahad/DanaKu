/**
 * DanaKu - Paginated History Data Table Component
 */

const TransactionTable = {
    currentPage: 1,
    rowsPerPage: 5,
    categories: null,
    onDeleteCallback: null,
    totalPages: 1,

    init: function(categoriesConfig, onDeleteHandler) {
        this.categories = categoriesConfig;
        this.onDeleteCallback = onDeleteHandler;

        // Hook rows per page dropdown
        const rowsSelect = document.getElementById('table-rows-select');
        if (rowsSelect) {
            rowsSelect.value = this.rowsPerPage.toString();
            rowsSelect.addEventListener('change', (e) => {
                this.rowsPerPage = parseInt(e.target.value, 10);
                this.currentPage = 1;
                if (typeof updateDashboard === 'function') {
                    updateDashboard();
                }
            });
        }

        // Attach event listeners for pagination buttons once
        const prevBtn = document.getElementById('table-prev-btn');
        const nextBtn = document.getElementById('table-next-btn');

        if (prevBtn) {
            prevBtn.onclick = () => this.prevPage();
        }
        if (nextBtn) {
            nextBtn.onclick = () => this.nextPage();
        }
    },

    render: function(transactions = []) {
        const tbody = document.getElementById('tx-list-body');
        const prevBtn = document.getElementById('table-prev-btn');
        const nextBtn = document.getElementById('table-next-btn');
        const pageIndicator = document.getElementById('table-page-indicator');
        if (!tbody) return;

        // Retrieve filter states from UI inputs
        const searchVal = document.getElementById('search-tx')?.value.toLowerCase().trim() || '';
        const typeVal = document.getElementById('filter-type')?.value || 'all';
        const categoryVal = document.getElementById('filter-category')?.value || 'all';
        const sortVal = document.getElementById('sort-tx')?.value || 'date-desc';

        // Apply filters
        let filtered = transactions.filter(tx => {
            const matchesSearch = tx.title.toLowerCase().includes(searchVal);
            const matchesType = (typeVal === 'all') || (tx.type === typeVal);
            const matchesCategory = (categoryVal === 'all') || (tx.category === categoryVal);
            return matchesSearch && matchesType && matchesCategory;
        });

        // Apply sorting
        filtered.sort((a, b) => {
            if (sortVal === 'date-desc') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortVal === 'date-asc') {
                return new Date(a.date) - new Date(b.date);
            } else if (sortVal === 'amount-desc') {
                return b.amount - a.amount;
            } else if (sortVal === 'amount-asc') {
                return a.amount - b.amount;
            }
            return 0;
        });

        // Pagination
        const totalItems = filtered.length;
        this.totalPages = Math.max(1, Math.ceil(totalItems / this.rowsPerPage));
        
        if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages;
        }

        const startIndex = (this.currentPage - 1) * this.rowsPerPage;
        const endIndex = Math.min(startIndex + this.rowsPerPage, totalItems);
        const paginatedItems = filtered.slice(startIndex, endIndex);

        // Render rows
        tbody.innerHTML = '';
        if (paginatedItems.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-6 py-8 text-center text-xs text-slate-500">
                        Tidak ada transaksi ditemukan.
                    </td>
                </tr>
            `;
        } else {
            paginatedItems.forEach(tx => {
                const isIncome = tx.type === 'income';
                const sign = isIncome ? '+' : '-';
                const amountClass = isIncome ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold';
                const typeConfig = this.categories[tx.type]?.[tx.category] || { emoji: '📦' };

                const tr = document.createElement('tr');
                tr.className = 'border-b border-slate-900/60 hover:bg-slate-900/20 transition-colors text-xs text-slate-300';
                tr.innerHTML = `
                    <td class="px-6 py-4 font-medium text-slate-100 max-w-[200px] truncate">${tx.title}</td>
                    <td class="px-6 py-4 text-slate-400">${Helpers.formatDateString(tx.date)}</td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-900 border border-slate-800 text-slate-300">
                            <span>${typeConfig.emoji}</span> ${tx.category}
                        </span>
                    </td>
                    <td class="px-6 py-4 ${amountClass}">${sign} ${Helpers.formatIDR(tx.amount)}</td>
                    <td class="px-6 py-4 text-right">
                        <button class="delete-tx-btn p-1 text-slate-500 hover:text-rose-500 transition-colors" data-id="${tx.id}">
                            ✕
                        </button>
                    </td>
                `;

                // Bind delete handler
                tr.querySelector('.delete-tx-btn').onclick = (e) => {
                    e.stopPropagation();
                    if (confirm(`Hapus transaksi "${tx.title}"?`)) {
                        this.onDeleteCallback(tx.id);
                    }
                };

                tbody.appendChild(tr);
            });
        }

        // Update Page Controls
        if (pageIndicator) {
            pageIndicator.textContent = `Halaman ${this.currentPage} dari ${this.totalPages}`;
        }
        if (prevBtn) {
            prevBtn.disabled = this.currentPage === 1;
            prevBtn.className = this.currentPage === 1 
                ? 'px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-950/40 text-slate-600 cursor-not-allowed text-xs font-semibold'
                : 'px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors text-xs font-semibold';
        }
        if (nextBtn) {
            nextBtn.disabled = this.currentPage === this.totalPages;
            nextBtn.className = this.currentPage === this.totalPages 
                ? 'px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-950/40 text-slate-600 cursor-not-allowed text-xs font-semibold'
                : 'px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors text-xs font-semibold';
        }
    },

    prevPage: function() {
        if (this.currentPage > 1) {
            this.currentPage--;
            if (typeof updateDashboard === 'function') {
                updateDashboard();
            }
        }
    },

    nextPage: function() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            if (typeof updateDashboard === 'function') {
                updateDashboard();
            }
        }
    }
};
