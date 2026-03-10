// Purchases Logic

const Purchases = {
    render() {
        const container = document.getElementById('purchases-content');
        const purchases = Store.getPurchases();

        if (purchases.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-shopping-cart"></i>
                    <h2>No Purchases Yet</h2>
                    <p>Start recording your paddy purchases</p>
                    <button class="btn btn-primary mt-3" onclick="window.Purchases.showAddModal()">New Purchase</button>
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
                            <th>Transport</th>
                            <th>Weight</th>
                            <th>Rate / KG</th>
                            <th>Total</th>
                            <th style="text-align: right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${purchases.sort((a, b) => new Date(b.date) - new Date(a.date)).map(p => `
                            <tr>
                                <td>${p.date}</td>
                                <td><strong>${Store.getPartyName(p.partyId)}</strong></td>
                                <td>
                                    <span style="font-size: 12px; color: var(--text-muted)">Builty:</span> ${p.builtyNo}<br>
                                    <span style="font-size: 12px; color: var(--text-muted)">Truck:</span> ${p.truckNo}
                                </td>
                                <td>
                                    ${p.weightKg} KG<br>
                                    <span class="badge badge-warning" style="font-size:10px">${AppUtils.formatNumber(p.weightMan)} Man</span>
                                </td>
                                <td>${Store.formatCurrency(p.rate)}</td>
                                <td><strong>${Store.formatCurrency(p.totalAmount)}</strong></td>
                                <td style="text-align: right">
                                    <div class="action-btns" style="justify-content: flex-end">
                                        <button class="action-btn delete" onclick="window.Purchases.deletePurchase('${p.id}')">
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
                <h2>Record Purchase</h2>
                <button class="close-modal" onclick="App.closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <form id="purchase-form">
                    <div class="form-group">
                        <label>Date</label>
                        <input type="date" id="p-date" class="form-control" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="form-group">
                        <label>Party</label>
                        <select id="p-party" class="form-control" required>
                            <option value="">Select Party</option>
                            ${partyOptions}
                        </select>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>Builty No.</label>
                            <input type="text" id="p-builty" class="form-control" required placeholder="e.g. B-101">
                        </div>
                        <div class="form-group">
                            <label>Truck No.</label>
                            <input type="text" id="p-truck" class="form-control" required placeholder="e.g. LES-1234">
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>Weight (KG)</label>
                            <input type="number" step="0.01" id="p-weight" class="form-control" required oninput="window.Purchases.calculateTotal()">
                        </div>
                        <div class="form-group">
                            <label>Rate / KG (Rs)</label>
                            <input type="number" step="0.01" id="p-rate" class="form-control" required oninput="window.Purchases.calculateTotal()">
                        </div>
                    </div>
                    <div class="form-group" style="background: var(--bg-color); padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--border);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                            <span style="color: var(--text-muted)">Total Man (40KG = 1 Man):</span>
                            <strong id="p-total-man">0.00</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; font-size: 18px; color: var(--primary);">
                            <span>Total Amount:</span>
                            <strong id="p-total-amount">Rs 0.00</strong>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="window.Purchases.savePurchase()">Save Entry</button>
            </div>
        `;
        App.showModal(formHtml);
    },

    calculateTotal() {
        const w = parseFloat(document.getElementById('p-weight').value) || 0;
        const r = parseFloat(document.getElementById('p-rate').value) || 0;

        const man = w / 40;
        const total = w * r;

        document.getElementById('p-total-man').innerText = man.toFixed(2);
        document.getElementById('p-total-amount').innerText = Store.formatCurrency(total);
    },

    savePurchase() {
        const date = document.getElementById('p-date').value;
        const partyId = document.getElementById('p-party').value;
        const builtyNo = document.getElementById('p-builty').value;
        const truckNo = document.getElementById('p-truck').value;
        const weightKg = document.getElementById('p-weight').value;
        const rate = document.getElementById('p-rate').value;

        if (!partyId || !weightKg || !rate) {
            alert('Please fill all required fields!');
            return;
        }

        Store.savePurchase({ date, partyId, builtyNo, truckNo, weightKg, rate });
        App.closeModal();
        this.render();
    },

    deletePurchase(id) {
        if (confirm('Are you sure you want to delete this purchase? This will affect the party balance.')) {
            Store.deletePurchase(id);
            this.render();
        }
    }
};

window.AppUtils = { formatNumber: (n) => parseFloat(n).toFixed(2) };
window.Purchases = Purchases;
