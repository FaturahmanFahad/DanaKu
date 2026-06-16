/**
 * Chart.js Wrapper Component for DanaKu
 */

const ChartManager = {
    myChart: null,
    categories: null, // configuration pointer from parent app

    init: function(categoriesConfig) {
        this.categories = categoriesConfig;
    },

    update: function(transactions, activeTab) {
        const canvas = document.getElementById('expense-chart');
        const chartNoDataEl = document.getElementById('chart-no-data');
        if (!canvas) return;

        if (transactions.length === 0) {
            canvas.classList.add('hidden');
            if (chartNoDataEl) chartNoDataEl.classList.remove('hidden');
            if (this.myChart) {
                this.myChart.destroy();
                this.myChart = null;
            }
            return;
        }

        let totalIncome = 0;
        let totalExpense = 0;
        const expenseData = {};

        transactions.forEach(tx => {
            if (tx.type === 'income') {
                totalIncome += tx.amount;
            } else if (tx.type === 'expense') {
                totalExpense += tx.amount;
                expenseData[tx.category] = (expenseData[tx.category] || 0) + tx.amount;
            }
        });

        // 1. Doughnut Chart mode (Expenses breakdown)
        if (activeTab === 'doughnut') {
            if (totalExpense === 0) {
                canvas.classList.add('hidden');
                if (chartNoDataEl) {
                    chartNoDataEl.classList.remove('hidden');
                    chartNoDataEl.innerHTML = `<span class="text-3xl mb-2">📊</span> Belum ada data pengeluaran untuk dianalisis`;
                }
                if (this.myChart) {
                    this.myChart.destroy();
                    this.myChart = null;
                }
                return;
            }

            canvas.classList.remove('hidden');
            if (chartNoDataEl) chartNoDataEl.classList.add('hidden');

            const labels = Object.keys(expenseData);
            const dataVals = Object.values(expenseData);
            const colors = labels.map(label => {
                const conf = this.categories.expense[label];
                return conf ? conf.color : '#64748b';
            });

            if (this.myChart && this.myChart.config.type === 'doughnut') {
                this.myChart.data.labels = labels;
                this.myChart.data.datasets[0].data = dataVals;
                this.myChart.data.datasets[0].backgroundColor = colors;
                this.myChart.update();
            } else {
                if (this.myChart) this.myChart.destroy();
                const ctx = canvas.getContext('2d');
                this.myChart = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: labels,
                        datasets: [{
                            data: dataVals,
                            backgroundColor: colors,
                            borderWidth: 2,
                            borderColor: '#0f172a'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    color: '#e2e8f0',
                                    font: { family: 'Outfit', size: 11 },
                                    padding: 12
                                }
                            },
                            tooltip: {
                                callbacks: {
                                    label: function(context) {
                                        const val = context.raw;
                                        const pct = ((val / totalExpense) * 100).toFixed(1);
                                        return ` ${context.label}: ${Helpers.formatIDR(val)} (${pct}%)`;
                                    }
                                }
                            }
                        },
                        cutout: '65%'
                    }
                });
            }
        } 
        // 2. Bar Chart mode (Income vs Expense)
        else if (activeTab === 'bar') {
            canvas.classList.remove('hidden');
            if (chartNoDataEl) chartNoDataEl.classList.add('hidden');

            if (this.myChart && this.myChart.config.type === 'bar') {
                this.myChart.data.datasets[0].data = [totalIncome, totalExpense];
                this.myChart.update();
            } else {
                if (this.myChart) this.myChart.destroy();
                const ctx = canvas.getContext('2d');
                this.myChart = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Pemasukan', 'Pengeluaran'],
                        datasets: [{
                            label: 'Rupiah (IDR)',
                            data: [totalIncome, totalExpense],
                            backgroundColor: ['#10b981', '#f43f5e'],
                            borderRadius: 8,
                            borderWidth: 0
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: function(context) {
                                        return ` Total: ${Helpers.formatIDR(context.raw)}`;
                                    }
                                }
                            }
                        },
                        scales: {
                            x: {
                                grid: { display: false },
                                ticks: { color: '#e2e8f0', font: { family: 'Outfit' } }
                            },
                            y: {
                                grid: { color: '#1e293b' },
                                ticks: {
                                    color: '#94a3b8',
                                    font: { family: 'Outfit' },
                                    callback: function(value) {
                                        return value >= 1000000 
                                            ? (value / 1000000) + 'jt'
                                            : value >= 1000 ? (value / 1000) + 'rb' : value;
                                    }
                                }
                            }
                        }
                    }
                });
            }
        }
    }
};
