// Sales Logic

const Sales = {
    render() {
        const container = document.getElementById('sales-content');
        const sales = Store.getSales();

        if (sales.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-tag"></i>
                    <h2>No Sales Yet</h2>
                    <p>Start recording your rice sales</p>
                    <button class="btn btn-primary mt-3" onclick="window.Sales.showAddModal()">New Sale</button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Party</th>
                            <th>Builty No.</th>
                            <th>Weight</th>
                            <th>Rate / KG</th>
                            <th>Total</th>
                            <th style="text-align: right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sales.sort((a, b) => new Date(b.date) - new Date(a.date)).map(p => `
                            <tr>
                                <td>${p.date}</td>
                                <td><strong>${Store.getPartyName(p.partyId)}</strong></td>
                                <td>${p.builtyNo}</td>
                                <td>
                                    ${p.weightKg} KG<br>
                                    <span class="badge badge-success" style="font-size:10px">${AppUtils.formatNumber(p.weightMan)} Man</span>
                                </td>
                                <td>${Store.formatCurrency(p.rate)}</td>
                                <td><strong>${Store.formatCurrency(p.totalAmount)}</strong></td>
                                <td style="text-align: right">
                                    <div class="action-btns" style="justify-content: flex-end">
                                        <button class="action-btn delete" onclick="window.Sales.deleteSale('${p.id}')">
                                            <i class="ph ph-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    showAddModal() {
        const parties = Store.getParties();
        if (parties.length === 0) {
            alert("Please add a Party first!");
            App.navigateTo('parties');
            return;
        }

        const partyOptions = parties.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

        const formHtml = `
            <div class="modal-header">
                <h2>Record Sale</h2>
                <button class="close-modal" onclick="App.closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <form id="sale-form">
                    <div class="form-group">
                        <label>Date</label>
                        <input type="date" id="s-date" class="form-control" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group">
                        <label>Party</label>
                        <select id="s-party" class="form-control" required>
                            <option value="">Select Party</option>
                            ${partyOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Builty No.</label>
                        <input type="text" id="s-builty" class="form-control" required placeholder="e.g. B-202">
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>Weight (KG)</label>
                            <input type="number" step="0.01" id="s-weight" class="form-control" required oninput="window.Sales.calculateTotal()">
                        </div>
                        <div class="form-group">
                            <label>Rate / KG (Rs)</label>
                            <input type="number" step="0.01" id="s-rate" class="form-control" required oninput="window.Sales.calculateTotal()">
                        </div>
                    </div>
                    <div class="form-group" style="background: var(--bg-color); padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--border);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                            <span style="color: var(--text-muted)">Total Man (40KG = 1 Man):</span>
                            <strong id="s-total-man">0.00</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; font-size: 18px; color: var(--primary);">
                            <span>Total Amount:</span>
                            <strong id="s-total-amount">Rs 0.00</strong>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="window.Sales.saveSale()">Save Entry</button>
            </div>
        `;
        App.showModal(formHtml);
    },

    calculateTotal() {
        const w = parseFloat(document.getElementById('s-weight').value) || 0;
        const r = parseFloat(document.getElementById('s-rate').value) || 0;

        const man = w / 40;
        const total = w * r;

        document.getElementById('s-total-man').innerText = man.toFixed(2);
        document.getElementById('s-total-amount').innerText = Store.formatCurrency(total);
    },

    saveSale() {
        const date = document.getElementById('s-date').value;
        const partyId = document.getElementById('s-party').value;
        const builtyNo = document.getElementById('s-builty').value;
        const weightKg = document.getElementById('s-weight').value;
        const rate = document.getElementById('s-rate').value;

        if (!partyId || !weightKg || !rate) {
            alert('Please fill all required fields!');
            return;
        }

        Store.saveSale({ date, partyId, builtyNo, weightKg, rate });
        App.closeModal();
        this.render();
    },

    deleteSale(id) {
        if (confirm('Are you sure you want to delete this sale? This will affect the party balance.')) {
            Store.deleteSale(id);
            this.render();
        }
    }
};

window.Sales = Sales;
