// Dashboard logic

const Dashboard = {
    render() {
        const container = document.getElementById('dashboard-content');

        const sales = Store.getSales();
        const purchases = Store.getPurchases();
        const parties = Store.getParties();

        const totalSales = sales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0);
        const totalPurchases = purchases.reduce((sum, p) => sum + parseFloat(p.totalAmount), 0);
        const totalPendingBalance = parties.reduce((sum, p) => sum + parseFloat(p.previousBalance || 0), 0);

        container.innerHTML = `
            <div class="kpi-grid">
                <div class="kpi-card">
                    <div class="kpi-icon blue"><i class="ph ph-trend-up"></i></div>
                    <div class="kpi-details">
                        <p>Total Sales</p>
                        <h3>${Store.formatCurrency(totalSales)}</h3>
                    </div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-icon orange"><i class="ph ph-shopping-bag"></i></div>
                    <div class="kpi-details">
                        <p>Total Purchases</p>
                        <h3>${Store.formatCurrency(totalPurchases)}</h3>
                    </div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-icon ${totalPendingBalance > 0 ? 'green' : 'red'}"><i class="ph ph-wallet"></i></div>
                    <div class="kpi-details">
                        <p>Net Market Balance</p>
                        <h3>${Store.formatCurrency(totalPendingBalance)}</h3>
                    </div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-icon blue"><i class="ph ph-users"></i></div>
                    <div class="kpi-details">
                        <p>Total Parties</p>
                        <h3>${parties.length}</h3>
                    </div>
                </div>
            </div>

            <div class="table-container">
                <table style="width:100%">
                    <thead>
                        <tr>
                            <th colspan="4" style="font-size: 16px; color: var(--text-main); font-weight: 700;">Recent Transactions (Last 5)</th>
                        </tr>
                        <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Party</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.renderRecentTransactions(sales, purchases)}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderRecentTransactions(sales, purchases) {
        // combine and sort
        const all = [
            ...sales.map(s => ({ ...s, type: 'Sale' })),
            ...purchases.map(p => ({ ...p, type: 'Purchase' }))
        ];

        all.sort((a, b) => new Date(b.date) - new Date(a.date));
        const recent = all.slice(0, 5);

        if (recent.length === 0) {
            return `<tr><td colspan="4" class="empty-state">No transactions yet</td></tr>`;
        }

        return recent.map(t => `
            <tr>
                <td>${t.date}</td>
                <td><span class="badge ${t.type === 'Sale' ? 'badge-success' : 'badge-warning'}">${t.type}</span></td>
                <td>${Store.getPartyName(t.partyId)}</td>
                <td><strong>${Store.formatCurrency(t.totalAmount)}</strong></td>
            </tr>
        `).join('');
    }
};

window.Dashboard = Dashboard;
