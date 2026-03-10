// Reports Logic

const Reports = {
    render() {
        const container = document.getElementById('reports-content');

        container.innerHTML = `
            <div style="background: var(--surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border); margin-bottom: 24px;">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>Report Type</label>
                        <select id="report-type" class="form-control">
                            <option value="sales">Daily Sales Report</option>
                            <option value="purchases">Daily Purchases Report</option>
                            <option value="builties">Transportation (Builty) Report</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>From Date</label>
                        <input type="date" id="report-from" class="form-control" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>To Date</label>
                        <input type="date" id="report-to" class="form-control" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group" style="margin-bottom: 0; display: flex; align-items: flex-end;">
                        <button class="btn btn-primary" style="width: 100%; justify-content: center" onclick="window.Reports.generateReport()">
                            <i class="ph ph-magnifying-glass"></i> Generate
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="report-results">
                <div class="empty-state">
                    <i class="ph ph-chart-bar"></i>
                    <h2>Select criteria to generate report</h2>
                </div>
            </div>
        `;
    },

    generateReport() {
        const type = document.getElementById('report-type').value;
        const fromDateStr = document.getElementById('report-from').value;
        const toDateStr = document.getElementById('report-to').value;

        if (!fromDateStr || !toDateStr) {
            alert('Please select both from and to dates');
            return;
        }

        const fromDate = new Date(fromDateStr);
        const toDate = new Date(toDateStr);
        toDate.setHours(23, 59, 59); // include entire to-date

        if (type === 'sales') this.renderSalesReport(fromDate, toDate);
        if (type === 'purchases') this.renderPurchasesReport(fromDate, toDate);
        if (type === 'builties') this.renderBuiltiesReport(fromDate, toDate);
    },

    renderSalesReport(fromDate, toDate) {
        const sales = Store.getSales().filter(s => {
            const d = new Date(s.date);
            return d >= fromDate && d <= toDate;
        });

        const container = document.getElementById('report-results');

        if (sales.length === 0) {
            container.innerHTML = `<div class="empty-state"><h3>No sales found in this period.</h3></div>`;
            return;
        }

        const totalAmount = sales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0);
        const totalKg = sales.reduce((sum, s) => sum + parseFloat(s.weightKg), 0);

        container.innerHTML = `
            <div style="display: flex; gap: 24px; margin-bottom: 24px;">
                <div class="kpi-card" style="flex: 1">
                    <div class="kpi-icon blue"><i class="ph ph-cash-register"></i></div>
                    <div class="kpi-details">
                        <p>Total Revenue</p>
                        <h3>${Store.formatCurrency(totalAmount)}</h3>
                    </div>
                </div>
                <div class="kpi-card" style="flex: 1">
                    <div class="kpi-icon orange"><i class="ph ph-scales"></i></div>
                    <div class="kpi-details">
                        <p>Total Weight Sold</p>
                        <h3>${AppUtils.formatNumber(totalKg)} KG (${AppUtils.formatNumber(totalKg / 40)} Man)</h3>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Party</th>
                            <th>Builty No.</th>
                            <th>Weight</th>
                            <th>Rate</th>
                            <th>Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sales.map(s => `
                            <tr>
                                <td>${s.date}</td>
                                <td>${Store.getPartyName(s.partyId)}</td>
                                <td>${s.builtyNo}</td>
                                <td>${s.weightKg} KG</td>
                                <td>${Store.formatCurrency(s.rate)}</td>
                                <td><strong>${Store.formatCurrency(s.totalAmount)}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderPurchasesReport(fromDate, toDate) {
        const purchases = Store.getPurchases().filter(p => {
            const d = new Date(p.date);
            return d >= fromDate && d <= toDate;
        });

        const container = document.getElementById('report-results');

        if (purchases.length === 0) {
            container.innerHTML = `<div class="empty-state"><h3>No purchases found in this period.</h3></div>`;
            return;
        }

        const totalAmount = purchases.reduce((sum, p) => sum + parseFloat(p.totalAmount), 0);
        const totalKg = purchases.reduce((sum, p) => sum + parseFloat(p.weightKg), 0);

        container.innerHTML = `
            <div style="display: flex; gap: 24px; margin-bottom: 24px;">
                <div class="kpi-card" style="flex: 1">
                    <div class="kpi-icon red"><i class="ph ph-shopping-cart"></i></div>
                    <div class="kpi-details">
                        <p>Total Expense</p>
                        <h3>${Store.formatCurrency(totalAmount)}</h3>
                    </div>
                </div>
                <div class="kpi-card" style="flex: 1">
                    <div class="kpi-icon orange"><i class="ph ph-scales"></i></div>
                    <div class="kpi-details">
                        <p>Total Weight Bought</p>
                        <h3>${AppUtils.formatNumber(totalKg)} KG (${AppUtils.formatNumber(totalKg / 40)} Man)</h3>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Party</th>
                            <th>Transport/Builty</th>
                            <th>Weight</th>
                            <th>Rate</th>
                            <th>Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${purchases.map(p => `
                            <tr>
                                <td>${p.date}</td>
                                <td>${Store.getPartyName(p.partyId)}</td>
                                <td>${p.builtyNo} (Truck: ${p.truckNo})</td>
                                <td>${p.weightKg} KG</td>
                                <td>${Store.formatCurrency(p.rate)}</td>
                                <td><strong>${Store.formatCurrency(p.totalAmount)}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderBuiltiesReport(fromDate, toDate) {
        const builties = Store.getBuilties().filter(b => {
            const d = new Date(b.date);
            return d >= fromDate && d <= toDate;
        });

        const container = document.getElementById('report-results');

        if (builties.length === 0) {
            container.innerHTML = `<div class="empty-state"><h3>No builties found in this period.</h3></div>`;
            return;
        }

        container.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h3>Total Transport Records: ${builties.length}</h3>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Builty No.</th>
                            <th>Party</th>
                            <th>Route</th>
                            <th>Truck No.</th>
                            <th>Weight</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${builties.map(b => `
                            <tr>
                                <td>${b.date}</td>
                                <td>${b.builtyNo}</td>
                                <td>${Store.getPartyName(b.partyId)}</td>
                                <td>${b.fromCity} &rarr; ${b.toCity}</td>
                                <td>${b.truckNo}</td>
                                <td>${b.weightKg} KG</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
};

window.Reports = Reports;
