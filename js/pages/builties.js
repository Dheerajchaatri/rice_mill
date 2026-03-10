// Builties Logic

const Builties = {
    render() {
        const container = document.getElementById('builties-content');
        const builties = Store.getBuilties();

        if (builties.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-truck"></i>
                    <h2>No Builties Found</h2>
                    <p>Track your transport and logistics</p>
                    <button class="btn btn-primary mt-3" onclick="window.Builties.showAddModal()">New Builty</button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Builty No.</th>
                            <th>Date</th>
                            <th>Party</th>
                            <th>Transport Route</th>
                            <th>Truck No.</th>
                            <th>Weight</th>
                            <th style="text-align: right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${builties.sort((a, b) => new Date(b.date) - new Date(a.date)).map(b => `
                            <tr>
                                <td><strong>${b.builtyNo}</strong></td>
                                <td>${b.date}</td>
                                <td>${Store.getPartyName(b.partyId)}</td>
                                <td>
                                    <span style="font-size: 12px; color: var(--text-muted)">From:</span> ${b.fromCity}<br>
                                    <span style="font-size: 12px; color: var(--text-muted)">To:</span> ${b.toCity}
                                </td>
                                <td><span class="badge badge-warning">${b.truckNo}</span></td>
                                <td>
                                    ${b.weightKg} KG<br>
                                    <span class="badge badge-success" style="font-size:10px">${AppUtils.formatNumber(b.weightMan)} Man</span>
                                </td>
                                <td style="text-align: right">
                                    <div class="action-btns" style="justify-content: flex-end">
                                        <button class="action-btn delete" onclick="window.Builties.deleteBuilty('${b.id}')">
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
                <h2>Record Transport (Builty)</h2>
                <button class="close-modal" onclick="App.closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <form id="builty-form">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>Builty No.</label>
                            <input type="text" id="b-no" class="form-control" required placeholder="e.g. B-501">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" id="b-date" class="form-control" required value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Party</label>
                        <select id="b-party" class="form-control" required>
                            <option value="">Select Party</option>
                            ${partyOptions}
                        </select>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>From City</label>
                            <input type="text" id="b-from" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>To City</label>
                            <input type="text" id="b-to" class="form-control" required>
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label>Truck No.</label>
                            <input type="text" id="b-truck" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Weight (KG)</label>
                            <input type="number" step="0.01" id="b-weight" class="form-control" required>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="window.Builties.saveBuilty()">Save Builty</button>
            </div>
        `;
        App.showModal(formHtml);
    },

    saveBuilty() {
        const builtyNo = document.getElementById('b-no').value;
        const date = document.getElementById('b-date').value;
        const partyId = document.getElementById('b-party').value;
        const fromCity = document.getElementById('b-from').value;
        const toCity = document.getElementById('b-to').value;
        const truckNo = document.getElementById('b-truck').value;
        const weightKg = document.getElementById('b-weight').value;

        if (!builtyNo || !partyId || !weightKg) {
            alert('Please fill all required fields!');
            return;
        }

        Store.saveBuilty({ builtyNo, date, partyId, fromCity, toCity, truckNo, weightKg });
        App.closeModal();
        this.render();
    },

    deleteBuilty(id) {
        if (confirm('Are you sure you want to delete this builty record?')) {
            Store.deleteBuilty(id);
            this.render();
        }
    }
};

window.Builties = Builties;
