// Parties Logic

const Parties = {
    render() {
        const container = document.getElementById('parties-content');
        const parties = Store.getParties();

        if (parties.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-users"></i>
                    <h2>No Parties Found</h2>
                    <p>Start by adding your first customer or supplier</p>
                    <button class="btn btn-primary mt-3" onclick="window.Parties.showAddModal()">Add Party</button>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Mobile</th>
                            <th>Address</th>
                            <th>Balance</th>
                            <th style="text-align: right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${parties.map(p => `
                            <tr>
                                <td><strong>${p.name}</strong></td>
                                <td>${p.mobile}</td>
                                <td>${p.address}</td>
                                <td>
                                    <span class="badge ${parseFloat(p.previousBalance) >= 0 ? 'badge-success' : 'badge-danger'}">
                                        ${Store.formatCurrency(p.previousBalance)}
                                    </span>
                                </td>
                                <td style="text-align: right">
                                    <div class="action-btns" style="justify-content: flex-end">
                                        <button class="action-btn" onclick="window.Parties.showEditModal('${p.id}')">
                                            <i class="ph ph-pencil-simple"></i>
                                        </button>
                                        <button class="action-btn delete" onclick="window.Parties.deleteParty('${p.id}')">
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
        const formHtml = `
            <div class="modal-header">
                <h2>Add Party</h2>
                <button class="close-modal" onclick="App.closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <form id="party-form">
                    <div class="form-group">
                        <label>Party Name</label>
                        <input type="text" id="party-name" class="form-control" required placeholder="e.g. Ali Traders">
                    </div>
                    <div class="form-group">
                        <label>Mobile Number</label>
                        <input type="text" id="party-mobile" class="form-control" required placeholder="0300-1234567">
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <input type="text" id="party-address" class="form-control" required placeholder="City/Market">
                    </div>
                    <div class="form-group">
                        <label>Initial Balance (Rs)</label>
                        <input type="number" step="0.01" id="party-balance" class="form-control" value="0.00" placeholder="0 if none">
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="window.Parties.saveParty()">Save</button>
            </div>
        `;
        App.showModal(formHtml);
    },

    showEditModal(id) {
        const p = Store.getParties().find(x => x.id === id);
        if (!p) return;

        const formHtml = `
            <div class="modal-header">
                <h2>Edit Party</h2>
                <button class="close-modal" onclick="App.closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <form id="party-form">
                    <input type="hidden" id="party-id" value="${p.id}">
                    <div class="form-group">
                        <label>Party Name</label>
                        <input type="text" id="party-name" class="form-control" required value="${p.name}">
                    </div>
                    <div class="form-group">
                        <label>Mobile Number</label>
                        <input type="text" id="party-mobile" class="form-control" required value="${p.mobile}">
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <input type="text" id="party-address" class="form-control" required value="${p.address}">
                    </div>
                    <div class="form-group">
                        <label>Balance (Rs)</label>
                        <input type="number" step="0.01" id="party-balance" class="form-control" value="${p.previousBalance}">
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="window.Parties.saveParty()">Update</button>
            </div>
        `;
        App.showModal(formHtml);
    },

    saveParty() {
        const id = document.getElementById('party-id') ? document.getElementById('party-id').value : null;
        const name = document.getElementById('party-name').value;
        const mobile = document.getElementById('party-mobile').value;
        const address = document.getElementById('party-address').value;
        const previousBalance = document.getElementById('party-balance').value;

        if (!name || !mobile) {
            alert('Name and Mobile are required!');
            return;
        }

        Store.saveParty({ id, name, mobile, address, previousBalance });
        App.closeModal();
        this.render();
    },

    deleteParty(id) {
        if (confirm('Are you sure you want to delete this party?')) {
            Store.deleteParty(id);
            this.render();
        }
    }
};

window.Parties = Parties;
