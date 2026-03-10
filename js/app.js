// Main Application Controller

const App = {
    init() {
        this.cacheDOM();
        this.bindEvents();

        // Initialize Theme
        const theme = localStorage.getItem('rice_mill_theme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);

        // Load Default Page
        this.navigateTo('dashboard');
    },

    cacheDOM() {
        this.navItems = document.querySelectorAll('.nav-item');
        this.pageSections = document.querySelectorAll('.page-section');
        this.themeToggleBtn = document.querySelector('.theme-toggle');
        this.globalSearch = document.getElementById('global-search');
    },

    bindEvents() {
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.navigateTo(page);
            });
        });

        this.themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('rice_mill_theme', newTheme);
        });

        // Global Search
        this.globalSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const activeTable = document.querySelector('.page-section.active table tbody');
            if (activeTable) {
                const rows = activeTable.querySelectorAll('tr');
                rows.forEach(row => {
                    const text = row.innerText.toLowerCase();
                    row.style.display = text.includes(query) ? '' : 'none';
                });
            }
        });

        // Setup Modal overlay clicks
        document.body.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                App.closeModal();
            }
        });
    },

    navigateTo(pageId) {
        // Update Nav UI
        this.navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === pageId) {
                item.classList.add('active');
            }
        });

        // Toggle Sections
        this.pageSections.forEach(section => {
            section.classList.remove('active');
            if (section.id === pageId) {
                section.classList.add('active');
            }
        });

        // Trigger Page Specific Initializers
        if (pageId === 'dashboard' && window.Dashboard) window.Dashboard.render();
        if (pageId === 'parties' && window.Parties) window.Parties.render();
        if (pageId === 'purchases' && window.Purchases) window.Purchases.render();
        if (pageId === 'sales' && window.Sales) window.Sales.render();
        if (pageId === 'builties' && window.Builties) window.Builties.render();
        if (pageId === 'ledger' && window.Ledger) window.Ledger.render();
        if (pageId === 'reports' && window.Reports) window.Reports.render();
    },

    showModal(contentHTML) {
        const container = document.getElementById('modal-container');
        container.innerHTML = `
            <div class="modal-overlay open" id="app-modal">
                <div class="modal">
                    ${contentHTML}
                </div>
            </div>
        `;
    },

    closeModal() {
        const modal = document.getElementById('app-modal');
        if (modal) {
            modal.classList.remove('open');
            setTimeout(() => {
                document.getElementById('modal-container').innerHTML = '';
            }, 200);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
    window.App = App;
});
