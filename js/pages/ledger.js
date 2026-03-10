// Party Ledger Logic

const Ledger = {
    render() {
        const container = document.getElementById('ledger-content');
        const parties = Store.getParties();

        if (parties.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-book-open"></i>
                    <h2>No Data Available</h2>
                    <p>Add parties and transactions to view their ledger.</p>
                </div>
            `;
            return;
        }

        const partyOptions = parties.map(p => `<option value="${p.id}">${p.name} (${Store.formatCurrency(p.previousBalance)})</option>`).join('');

        container.innerHTML = `
            <div style="background: var(--surface); padding: 24px; border-radius: var(--radius-lg); border: 1px solid var(--border); margin-bottom: 24px;">
                <div class="form-group" style="max-width: 400px; margin-bottom: 0;">
                    <label>Select Party</label>
                    <select id="ledger-party-select" class="form-control" onchange="window.Ledger.renderLedgerData(this.value)">
                        <option value="">-- Choose a Party --</option>
                        ${partyOptions}
                    </select>
                </div>
            </div>
            <div id="ledger-data-container"></div>
        `;
    },

    renderLedgerData(partyId) {
        const container = document.getElementById('ledger-data-container');
        if (!partyId) {
            container.innerHTML = '';
            return;
        }

        const party = Store.getParties().find(p => p.id === partyId);
        const sales = Store.getSales().filter(s => s.partyId === partyId).map(s => ({ ...s, type: 'Sale', amount: parseFloat(s.totalAmount) }));
        const purchases = Store.getPurchases().filter(p => p.partyId === partyId).map(p => ({ ...p, type: 'Purchase', amount: parseFloat(p.totalAmount) }));

        // A sale increases the balance (they owe us) -- DEBIT
        // A purchase decreases the balance (we owe them) -- CREDIT
        // Because of our simple accounting, we'll just show the raw transactions and the final balance.

        let allTx = [...sales, ...purchases];
        allTx.sort((a, b) => new Date(a.date) - new Date(b.date)); // Oldest first for running sum

        if (allTx.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);">
                    <i class="ph ph-receipt"></i>
                    <h2>No transactions found</h2>
                    <p>Current Balance: ${Store.formatCurrency(party.previousBalance)}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h3>Ledger for ${party.name}</h3>
                <div style="text-align: right">
                    <p style="font-size: 14px; color: var(--text-muted);">Current Market Balance</p>
                    <h2 style="color: ${parseFloat(party.previousBalance) > 0 ? 'var(--success)' : 'var(--danger)'}">
                        ${Store.formatCurrency(party.previousBalance)}
                    </h2>
                </div>
            </div>
            
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Debit (Sale)</th>
                            <th>Credit (Purchase)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${allTx.map(tx => `
                            <tr>
                                <td>${tx.date}</td>
                                <td>
                                    <strong>${tx.type}</strong><br>
                                    <span style="font-size: 12px; color: var(--text-muted)">
                                        Weight: ${tx.weightKg} KG @ Rs ${tx.rate}<br>
                                        Builty: ${tx.builtyNo || 'N/A'}
                                    </span>
                                </td>
                                <td>${tx.type === 'Sale' ? Store.formatCurrency(tx.amount) : '-'}</td>
                                <td>${tx.type === 'Purchase' ? Store.formatCurrency(tx.amount) : '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
};

window.Ledger = Ledger;
