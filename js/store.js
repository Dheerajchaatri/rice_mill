// Store module to handle all LocalStorage interactions

const Store = {
    // Initializing the store if it's empty
    init() {
        if (!localStorage.getItem('rice_mill_parties')) {
            localStorage.setItem('rice_mill_parties', JSON.stringify([]));
        }
        if (!localStorage.getItem('rice_mill_purchases')) {
            localStorage.setItem('rice_mill_purchases', JSON.stringify([]));
        }
        if (!localStorage.getItem('rice_mill_sales')) {
            localStorage.setItem('rice_mill_sales', JSON.stringify([]));
        }
        if (!localStorage.getItem('rice_mill_builties')) {
            localStorage.setItem('rice_mill_builties', JSON.stringify([]));
        }
    },

    // Generates a unique ID
    generateId() {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    },

    // --- Parties ---
    getParties() {
        return JSON.parse(localStorage.getItem('rice_mill_parties')) || [];
    },
    saveParty(party) {
        const parties = this.getParties();
        if (party.id) {
            const index = parties.findIndex(p => p.id === party.id);
            if (index !== -1) parties[index] = party;
        } else {
            party.id = this.generateId();
            parties.push(party);
        }
        localStorage.setItem('rice_mill_parties', JSON.stringify(parties));
    },
    deleteParty(id) {
        let parties = this.getParties();
        parties = parties.filter(p => p.id !== id);
        localStorage.setItem('rice_mill_parties', JSON.stringify(parties));
    },

    // --- Purchases ---
    getPurchases() {
        return JSON.parse(localStorage.getItem('rice_mill_purchases')) || [];
    },
    savePurchase(purchase) {
        const purchases = this.getPurchases();
        if (purchase.id) {
            const index = purchases.findIndex(p => p.id === purchase.id);
            if (index !== -1) purchases[index] = purchase;
        } else {
            purchase.id = this.generateId();
            purchase.totalAmount = parseFloat(purchase.weightKg) * parseFloat(purchase.rate);
            purchase.weightMan = parseFloat(purchase.weightKg) / 40;
            purchases.push(purchase);
        }
        localStorage.setItem('rice_mill_purchases', JSON.stringify(purchases));
        this.updatePartyBalance(purchase.partyId, purchase.totalAmount, 'credit');
    },
    deletePurchase(id) {
        let purchases = this.getPurchases();
        const purchase = purchases.find(p => p.id === id);
        if (purchase) {
            this.updatePartyBalance(purchase.partyId, purchase.totalAmount, 'debit'); // Revert
        }
        purchases = purchases.filter(p => p.id !== id);
        localStorage.setItem('rice_mill_purchases', JSON.stringify(purchases));
    },

    // --- Sales ---
    getSales() {
        return JSON.parse(localStorage.getItem('rice_mill_sales')) || [];
    },
    saveSale(sale) {
        const sales = this.getSales();
        if (sale.id) {
            const index = sales.findIndex(s => s.id === sale.id);
            if (index !== -1) sales[index] = sale;
        } else {
            sale.id = this.generateId();
            sale.totalAmount = parseFloat(sale.weightKg) * parseFloat(sale.rate);
            sale.weightMan = parseFloat(sale.weightKg) / 40;
            sales.push(sale);
        }
        localStorage.setItem('rice_mill_sales', JSON.stringify(sales));
        this.updatePartyBalance(sale.partyId, sale.totalAmount, 'debit');
    },
    deleteSale(id) {
        let sales = this.getSales();
        const sale = sales.find(s => s.id === id);
        if (sale) {
            this.updatePartyBalance(sale.partyId, sale.totalAmount, 'credit'); // Revert
        }
        sales = sales.filter(s => s.id !== id);
        localStorage.setItem('rice_mill_sales', JSON.stringify(sales));
    },

    // --- Builties ---
    getBuilties() {
        return JSON.parse(localStorage.getItem('rice_mill_builties')) || [];
    },
    saveBuilty(builty) {
        const builties = this.getBuilties();
        if (builty.id) {
            const index = builties.findIndex(b => b.id === builty.id);
            if (index !== -1) builties[index] = builty;
        } else {
            builty.id = this.generateId();
            builty.weightMan = parseFloat(builty.weightKg) / 40;
            builties.push(builty);
        }
        localStorage.setItem('rice_mill_builties', JSON.stringify(builties));
    },
    deleteBuilty(id) {
        let builties = this.getBuilties();
        builties = builties.filter(b => b.id !== id);
        localStorage.setItem('rice_mill_builties', JSON.stringify(builties));
    },

    // --- Helpers ---
    updatePartyBalance(partyId, amount, type) {
        const parties = this.getParties();
        const party = parties.find(p => p.id === partyId);
        if (party) {
            let bal = parseFloat(party.previousBalance || 0);
            if (type === 'debit') bal += parseFloat(amount); // Sale increases what they owe us
            if (type === 'credit') bal -= parseFloat(amount); // Purchase decreases what they owe us
            party.previousBalance = bal.toFixed(2);
            this.saveParty(party);
        }
    },
    
    getPartyName(id) {
        const p = this.getParties().find(x => x.id === id);
        return p ? p.name : 'Unknown';
    },

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'PKR' }).format(amount).replace('PKR', 'Rs');
    },
    
    formatNumber(num) {
        return parseFloat(num).toFixed(2);
    }
};

// Initialize Store
Store.init();
window.Store = Store;
