/**
 * CicloPet Admin Dashboard - Complete JavaScript
 * Full functionality for Products, Orders, Customers, Settings & Dashboard
 */

// ============================================
// STORAGE KEYS
// ============================================
const STORAGE_KEYS = {
    PRODUCTS: 'ciclopet_produtos',
    ORDERS: 'ciclopet_pedidos',
    CUSTOMERS: 'ciclopet_clientes',
    CONFIG: 'ciclopet_config',
    CATEGORIES: 'ciclopet_categorias'
};

// ============================================
// CATEGORIES
// ============================================
const DEFAULT_CATEGORIES = [
    { id: 1, name: 'Cachorros', slug: 'cachorros', icon: '🐕', parentId: null, description: 'Produtos para cães', active: true },
    { id: 2, name: 'Gatos', slug: 'gatos', icon: '🐈', parentId: null, description: 'Produtos para gatos', active: true },
    { id: 3, name: 'Pássaros', slug: 'passaros', icon: '🐦', parentId: null, description: 'Produtos para aves', active: true },
    { id: 4, name: 'Peixes', slug: 'peixes', icon: '🐠', parentId: null, description: 'Produtos para aquários', active: true },
    { id: 5, name: 'Outros', slug: 'outros', icon: '🐾', parentId: null, description: 'Outros animais', active: true }
];

// Legacy mapping for backward compatibility
const CATEGORIES = {
    cachorros: 'Cachorros',
    gatos: 'Gatos',
    passaros: 'Pássaros',
    peixes: 'Peixes',
    outros: 'Outros'
};

// ============================================
// ORDER STATUSES
// ============================================
const ORDER_STATUS = {
    pendente: { label: 'Pendente', color: '#FF9800' },
    pago: { label: 'Pago', color: '#2196F3' },
    enviado: { label: 'Enviado', color: '#9C27B0' },
    entregue: { label: 'Entregue', color: '#4CAF50' },
    cancelado: { label: 'Cancelado', color: '#F44336' }
};

// ============================================
// STATE
// ============================================
let adminProducts = [];
let adminOrders = [];
let adminCustomers = [];
let adminCategories = [];
let adminConfig = {};
let currentEditProductId = null;
let currentEditCustomerId = null;
let currentEditCategoryId = null;
let currentViewOrderId = null;
let deleteCallback = null;
let charts = {};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    setupEventListeners();
    setupNavigation();
    initImageUpload();
    setupCurrencyInputs();
    initStoreConfigForm();
    renderAll();
    initCharts();
    updateNotifications();
    
    // Check Supabase status after a small delay to ensure it's loaded
    setTimeout(async function() {
        checkSupabaseStatus();
        // Also try to initialize Supabase client
        if (typeof getSupabaseClient === 'function') {
            const client = getSupabaseClient();
            if (client) {
                console.log('✅ Supabase client ready for admin operations');
                
                // Load data from Supabase
                await loadCategoriesFromSupabase();
                await loadCustomersFromSupabase();
            }
        }
    }, 300);
});

function initializeData() {
    // Load products
    const storedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (storedProducts) {
        adminProducts = JSON.parse(storedProducts);
    } else if (typeof produtos !== 'undefined') {
        adminProducts = JSON.parse(JSON.stringify(produtos));
        saveProducts();
    }

    // Load categories
    const storedCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (storedCategories) {
        adminCategories = JSON.parse(storedCategories);
    } else {
        adminCategories = [...DEFAULT_CATEGORIES];
        saveCategories();
    }

    // Load or generate orders
    const storedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (storedOrders) {
        adminOrders = JSON.parse(storedOrders);
    } else {
        generateMockOrders();
    }

    // Load or generate customers
    const storedCustomers = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    if (storedCustomers) {
        adminCustomers = JSON.parse(storedCustomers);
    } else {
        generateMockCustomers();
    }

    // Load config
    const storedConfig = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (storedConfig) {
        adminConfig = JSON.parse(storedConfig);
    } else {
        adminConfig = getDefaultConfig();
        saveConfig();
    }

    loadConfigToForm();
}

function getDefaultConfig() {
    return {
        storeName: 'CicloPet',
        logoUrl: '',
        primaryColor: '#4CAF50',
        email: 'contato@ciclopet.com.br',
        phone: '(11) 99999-9999',
        shippingFee: 15.00,
        freeShippingThreshold: 150.00,
        freeShippingEnabled: true,
        adminPassword: 'admin123',
        maintenanceMode: false,
        autoDiscount: true,
        discountPercent: 10
    };
}

// ============================================
// SAVE FUNCTIONS
// ============================================
function saveProducts() {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(adminProducts));
}

function saveOrders() {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(adminOrders));
}

function saveCustomers() {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(adminCustomers));
}

function saveCategories() {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(adminCategories));
}

function saveConfig() {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(adminConfig));
}

// ============================================
// CURRENCY FORMATTING HELPERS
// ============================================
function formatCurrencyInput(value) {
    // Remove tudo exceto números
    let numbers = value.replace(/\D/g, '');
    
    // Se vazio, retorna vazio
    if (!numbers) return '';
    
    // Converte para número e divide por 100 para ter centavos
    let amount = parseFloat(numbers) / 100;
    
    // Formata com 2 casas decimais e vírgula
    return amount.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseCurrencyInput(value) {
    // Remove pontos de milhar e substitui vírgula por ponto
    return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
}

function formatPercentInput(value) {
    // Remove tudo exceto números e vírgula/ponto
    let cleaned = value.replace(/[^\d,\.]/g, '');
    
    // Substitui vírgula por ponto
    cleaned = cleaned.replace(',', '.');
    
    // Limita a 100
    let num = parseFloat(cleaned) || 0;
    if (num > 100) num = 100;
    
    return num.toString().replace('.', ',');
}

function parsePercentInput(value) {
    return parseFloat(value.replace(',', '.')) || 0;
}

function setupCurrencyInputs() {
    // Campos de preço
    const priceFields = ['productPrice', 'productOldPrice'];
    priceFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        field.addEventListener('input', function(e) {
            const cursorPos = this.selectionStart;
            const oldLength = this.value.length;
            
            this.value = formatCurrencyInput(this.value);
            
            // Ajusta posição do cursor
            const newLength = this.value.length;
            const newCursorPos = cursorPos + (newLength - oldLength);
            this.setSelectionRange(newCursorPos, newCursorPos);
        });
        
        field.addEventListener('blur', function() {
            if (!this.value) {
                this.value = '0,00';
            }
        });
        
        field.addEventListener('focus', function() {
            if (this.value === '0,00') {
                this.value = '';
            }
        });
    });
    
    // Campo de desconto (%)
    const discountField = document.getElementById('productDiscount');
    if (discountField) {
        discountField.addEventListener('input', function(e) {
            const cursorPos = this.selectionStart;
            const oldLength = this.value.length;
            
            this.value = formatPercentInput(this.value);
            
            const newLength = this.value.length;
            const newCursorPos = cursorPos + (newLength - oldLength);
            this.setSelectionRange(newCursorPos, newCursorPos);
        });
        
        discountField.addEventListener('blur', function() {
            if (!this.value) {
                this.value = '0';
            }
        });
        
        discountField.addEventListener('focus', function() {
            if (this.value === '0') {
                this.value = '';
            }
        });
    }
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Mobile menu
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menuToggle');
        if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });

    // Product filters
    document.getElementById('productSearch').addEventListener('input', debounce(filterProducts, 300));
    document.getElementById('productCategoryFilter').addEventListener('change', filterProducts);
    document.getElementById('productSort').addEventListener('change', filterProducts);

    // Order filters
    document.getElementById('orderSearch').addEventListener('input', debounce(filterOrders, 300));
    document.getElementById('orderStatusFilter').addEventListener('change', filterOrders);
    document.getElementById('orderDateFilter').addEventListener('change', filterOrders);

    // Customer filters
    document.getElementById('customerSearch').addEventListener('input', debounce(filterCustomers, 300));
    document.getElementById('customerSort').addEventListener('change', filterCustomers);

    // Category filters
    const categorySearch = document.getElementById('categorySearch');
    if (categorySearch) {
        categorySearch.addEventListener('input', debounce(filterCategories, 300));
    }
    const categoryTypeFilter = document.getElementById('categoryTypeFilter');
    if (categoryTypeFilter) {
        categoryTypeFilter.addEventListener('change', filterCategories);
    }

    // Category form
    const categoryForm = document.getElementById('categoryForm');
    if (categoryForm) {
        categoryForm.addEventListener('submit', handleCategorySubmit);
    }

    // Category name to slug
    const categoryName = document.getElementById('categoryName');
    if (categoryName) {
        categoryName.addEventListener('input', updateCategorySlug);
    }

    // Product category change for subcategory filtering
    const productCategory = document.getElementById('productCategory');
    if (productCategory) {
        productCategory.addEventListener('change', updateSubcategoryOptions);
    }

    // Gallery preview
    const productGallery = document.getElementById('productGallery');
    if (productGallery) {
        productGallery.addEventListener('input', debounce(updateGalleryPreview, 500));
    }

    // Forms
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
    document.getElementById('customerForm').addEventListener('submit', handleCustomerSubmit);
    document.getElementById('categoryForm')?.addEventListener('submit', handleCategorySubmit);

    // Image preview
    document.getElementById('productImage').addEventListener('input', updateImagePreview);
    
    // Gallery preview
    document.getElementById('productGallery')?.addEventListener('input', updateGalleryPreview);
    
    // Category filters
    document.getElementById('categorySearch')?.addEventListener('input', debounce(filterCategories, 300));
    document.getElementById('categoryTypeFilter')?.addEventListener('change', filterCategories);
    
    // Category name -> slug auto generation
    document.getElementById('categoryName')?.addEventListener('input', updateCategorySlug);
    
    // Product category -> subcategory cascade
    document.getElementById('productCategory')?.addEventListener('change', updateSubcategoryOptions);

    // Color picker
    document.getElementById('configPrimaryColor').addEventListener('input', (e) => {
        document.getElementById('configColorHex').textContent = e.target.value;
    });

    // Global search
    document.getElementById('globalSearch').addEventListener('input', debounce(handleGlobalSearch, 300));

    // Admin dropdown
    document.getElementById('adminProfile').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('adminDropdown').classList.toggle('show');
    });

    document.addEventListener('click', () => {
        document.getElementById('adminDropdown').classList.remove('show');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeProductModal();
            closeCustomerModal();
            closeOrderModal();
            closeDeleteModal();
            closeCustomerOrdersModal();
            closeCategoryModal();
        }
    });
}

// ============================================
// NAVIGATION
// ============================================
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            navigateTo(section);
        });
    });

    // Check URL hash on load
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`section-${hash}`)) {
        navigateTo(hash);
    }
}

function navigateTo(section) {
    // Update nav
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-link[data-section="${section}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Update sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    const targetSection = document.getElementById(`section-${section}`);
    if (targetSection) targetSection.classList.add('active');

    // Update title
    const titles = {
        dashboard: 'Dashboard',
        produtos: 'Gerenciamento de Produtos',
        categorias: 'Gerenciamento de Categorias',
        pedidos: 'Gerenciamento de Pedidos',
        clientes: 'Gerenciamento de Clientes',
        configuracoes: 'Configurações'
    };
    document.getElementById('pageTitle').textContent = titles[section] || 'Dashboard';

    // Update URL
    window.location.hash = section;

    // Close mobile menu
    document.getElementById('sidebar').classList.remove('active');

    // Refresh data if dashboard
    if (section === 'dashboard') {
        updateDashboard();
    }
}

// ============================================
// RENDER FUNCTIONS
// ============================================
function renderAll() {
    renderProducts();
    renderCategories();
    renderOrders();
    renderCustomers();
    updateDashboard();
    populateCategoryDropdowns();
}

function renderProducts(productsToRender = null) {
    const products = productsToRender || adminProducts;
    const tbody = document.getElementById('productsTableBody');
    const emptyState = document.getElementById('productsEmptyState');

    if (products.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        updateProductsBulkToolbar();
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = products.map((p, index) => `
        <tr data-product-id="${p.id}">
            <td class="checkbox-col">
                <input type="checkbox" class="product-checkbox" data-id="${p.id}" onchange="onProductCheckboxChange()">
            </td>
            <td>#${index + 1}</td>
            <td><img src="${p.imagem}" alt="${p.nome}" class="table-img" onerror="this.src='https://placehold.co/50x50/e0e0e0/666?text=Erro'"></td>
            <td>
                <span class="product-name">${escapeHtml(p.nome)}</span>
                ${p.destaque ? '<span class="featured-badge">★</span>' : ''}
                ${p.ativo === false ? '<span class="inactive-badge">Inativo</span>' : ''}
            </td>
            <td><span class="category-badge ${p.categoria}">${getCategoryNameBySlug(p.categoria)}</span></td>
            <td>
                ${p.desconto ? `<span class="discount-badge" style="background: #f44336; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.85em; margin-right: 4px;">-${p.desconto}%</span>` : ''}
                ${p.precoBase && p.desconto ? `<span class="old-price">R$ ${p.precoBase.toFixed(2)}</span>` : ''}
                ${!p.desconto && p.precoAntigo ? `<span class="old-price">R$ ${p.precoAntigo.toFixed(2)}</span>` : ''}
                <span class="current-price">R$ ${p.preco.toFixed(2)}</span>
            </td>
            <td><span class="stock-badge ${getStockClass(p.estoque)}">${p.estoque} un.</span></td>
            <td><span class="rating">⭐ ${(p.avaliacao || 5).toFixed(1)}</span></td>
            <td class="actions">
                <button class="btn-icon edit" onclick="editProduct('${p.id}')" title="Editar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="btn-icon delete" onclick="confirmDeleteProduct('${p.id}')" title="Excluir">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
    
    // Reset bulk selection after re-render
    updateProductsBulkToolbar();
}

function renderOrders(ordersToRender = null) {
    const orders = ordersToRender || adminOrders;
    const tbody = document.getElementById('ordersTableBody');
    const emptyState = document.getElementById('ordersEmptyState');

    document.getElementById('totalOrdersCount').textContent = adminOrders.length;
    document.getElementById('pendingOrdersCount').textContent = adminOrders.filter(o => o.status === 'pendente').length;

    if (orders.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = orders.map(o => `
        <tr data-id="${o.id}">
            <td class="checkbox-col">
                <input type="checkbox" class="order-checkbox" data-id="${o.id}" onchange="onOrderCheckboxChange()">
            </td>
            <td><strong>${o.id}</strong></td>
            <td>${escapeHtml(o.customerName)}</td>
            <td>${formatDate(o.date)}</td>
            <td>${o.items.length} item(s)</td>
            <td><strong>R$ ${o.total.toFixed(2)}</strong></td>
            <td><span class="status-badge ${o.status}">${ORDER_STATUS[o.status].label}</span></td>
            <td class="actions">
                <button class="btn-icon view" onclick="viewOrder('${o.id}')" title="Ver detalhes">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </button>
                <button class="btn-icon edit" onclick="quickUpdateStatus('${o.id}')" title="Atualizar status">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="9 11 12 14 22 4"></polyline>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
    
    // Update bulk toolbar visibility
    updateOrdersBulkToolbar();
}

function renderCustomers(customersToRender = null) {
    const customers = customersToRender || adminCustomers;
    const tbody = document.getElementById('customersTableBody');
    const emptyState = document.getElementById('customersEmptyState');

    if (customers.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = customers.map(c => {
        // Format ID for display (show short version if UUID)
        const displayId = typeof c.id === 'string' && c.id.length > 8 ? c.id.substring(0, 8) + '...' : c.id;
        
        return `
        <tr data-id="${c.id}">
            <td class="checkbox-col">
                <input type="checkbox" class="customer-checkbox" data-id="${c.id}" onchange="onCustomerCheckboxChange()">
            </td>
            <td title="${c.id}">#${displayId}</td>
            <td><strong>${escapeHtml(c.name || c.nome || '')}</strong></td>
            <td>${escapeHtml(c.email || '')}</td>
            <td>${c.phone || c.telefone || '-'}</td>
            <td>${c.totalOrders || 0}</td>
            <td><strong>R$ ${(c.totalSpent || 0).toFixed(2)}</strong></td>
            <td>${formatDate(c.registrationDate || c.dataCadastro)}</td>
            <td class="actions">
                <button class="btn-icon view" onclick="viewCustomerOrders('${c.id}')" title="Ver pedidos">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                </button>
                <button class="btn-icon edit" onclick="editCustomer('${c.id}')" title="Editar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="btn-icon delete" onclick="confirmDeleteCustomer('${c.id}')" title="Excluir">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        </tr>
    `}).join('');
    
    // Update bulk toolbar visibility
    updateCustomersBulkToolbar();
}

// ============================================
// DASHBOARD
// ============================================
function updateDashboard() {
    // Stats
    document.getElementById('dashTotalProducts').textContent = adminProducts.length;
    document.getElementById('dashTotalOrders').textContent = adminOrders.length;
    document.getElementById('dashTotalCustomers').textContent = adminCustomers.length;
    
    const totalRevenue = adminOrders
        .filter(o => o.status !== 'cancelado')
        .reduce((sum, o) => sum + o.total, 0);
    document.getElementById('dashTotalRevenue').textContent = `R$ ${totalRevenue.toFixed(2)}`;
    
    const lowStock = adminProducts.filter(p => p.estoque > 0 && p.estoque <= 10).length;
    document.getElementById('dashLowStock').textContent = lowStock;
    
    const pendingOrders = adminOrders.filter(o => o.status === 'pendente').length;
    document.getElementById('dashPendingOrders').textContent = pendingOrders;
    document.getElementById('pendingOrdersBadge').textContent = pendingOrders;

    // Growth calculation (mock)
    const growth = Math.floor(Math.random() * 20) + 5;
    document.getElementById('dashOrdersGrowth').textContent = `+${growth}%`;

    // Recent orders
    renderRecentOrders();

    // Low stock alerts
    renderLowStockAlerts();

    // Update charts
    updateCharts();
}

function renderRecentOrders() {
    const tbody = document.getElementById('recentOrdersTable');
    const recentOrders = [...adminOrders]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    if (recentOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-cell">Nenhum pedido recente</td></tr>';
        return;
    }

    tbody.innerHTML = recentOrders.map(o => `
        <tr onclick="viewOrder('${o.id}')" style="cursor:pointer">
            <td><strong>${o.id}</strong></td>
            <td>${escapeHtml(o.customerName)}</td>
            <td>R$ ${o.total.toFixed(2)}</td>
            <td><span class="status-badge small ${o.status}">${ORDER_STATUS[o.status].label}</span></td>
        </tr>
    `).join('');
}

function renderLowStockAlerts() {
    const tbody = document.getElementById('lowStockTable');
    const lowStockProducts = adminProducts
        .filter(p => p.estoque <= 10)
        .sort((a, b) => a.estoque - b.estoque)
        .slice(0, 5);

    if (lowStockProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="empty-cell">Nenhum produto com estoque baixo</td></tr>';
        return;
    }

    tbody.innerHTML = lowStockProducts.map(p => `
        <tr onclick="editProduct(${p.id})" style="cursor:pointer">
            <td>${escapeHtml(p.nome.substring(0, 30))}${p.nome.length > 30 ? '...' : ''}</td>
            <td><span class="category-badge small ${p.categoria}">${CATEGORIES[p.categoria]}</span></td>
            <td><span class="stock-badge ${getStockClass(p.estoque)}">${p.estoque}</span></td>
        </tr>
    `).join('');
}

// ============================================
// CHARTS
// ============================================
function initCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { padding: 20, usePointStyle: true }
            }
        }
    };

    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        charts.revenue = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: getLast7Days(),
                datasets: [{
                    label: 'Receita (R$)',
                    data: getRevenueData(),
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }
        });
    }

    // Category Chart
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        charts.category = new Chart(categoryCtx, {
            type: 'pie',
            data: {
                labels: Object.values(CATEGORIES),
                datasets: [{
                    data: getCategoryData(),
                    backgroundColor: ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#607D8B']
                }]
            },
            options: chartOptions
        });
    }

    // Top Products Chart
    const topProductsCtx = document.getElementById('topProductsChart');
    if (topProductsCtx) {
        const topProducts = getTopProducts();
        charts.topProducts = new Chart(topProductsCtx, {
            type: 'bar',
            data: {
                labels: topProducts.map(p => p.name.substring(0, 20)),
                datasets: [{
                    label: 'Vendas',
                    data: topProducts.map(p => p.sales),
                    backgroundColor: '#4CAF50'
                }]
            },
            options: { 
                ...chartOptions, 
                indexAxis: 'y',
                plugins: { ...chartOptions.plugins, legend: { display: false } }
            }
        });
    }

    // Order Status Chart
    const statusCtx = document.getElementById('orderStatusChart');
    if (statusCtx) {
        charts.status = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: Object.values(ORDER_STATUS).map(s => s.label),
                datasets: [{
                    data: getStatusData(),
                    backgroundColor: Object.values(ORDER_STATUS).map(s => s.color)
                }]
            },
            options: chartOptions
        });
    }
}

function updateCharts() {
    if (charts.revenue) {
        charts.revenue.data.datasets[0].data = getRevenueData();
        charts.revenue.update();
    }
    if (charts.category) {
        charts.category.data.datasets[0].data = getCategoryData();
        charts.category.update();
    }
    if (charts.topProducts) {
        const topProducts = getTopProducts();
        charts.topProducts.data.labels = topProducts.map(p => p.name.substring(0, 20));
        charts.topProducts.data.datasets[0].data = topProducts.map(p => p.sales);
        charts.topProducts.update();
    }
    if (charts.status) {
        charts.status.data.datasets[0].data = getStatusData();
        charts.status.update();
    }
}

function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toLocaleDateString('pt-BR', { weekday: 'short' }));
    }
    return days;
}

function getRevenueData() {
    const data = [0, 0, 0, 0, 0, 0, 0];
    adminOrders.forEach(order => {
        if (order.status === 'cancelado') return;
        const orderDate = new Date(order.date);
        const today = new Date();
        const diffDays = Math.floor((today - orderDate) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays < 7) {
            data[6 - diffDays] += order.total;
        }
    });
    return data;
}

function getCategoryData() {
    const counts = {};
    Object.keys(CATEGORIES).forEach(cat => counts[cat] = 0);
    adminOrders.forEach(order => {
        order.items.forEach(item => {
            const product = adminProducts.find(p => p.id === item.productId);
            if (product) {
                counts[product.categoria] = (counts[product.categoria] || 0) + item.quantity;
            }
        });
    });
    return Object.values(counts);
}

function getTopProducts() {
    const sales = {};
    adminOrders.forEach(order => {
        order.items.forEach(item => {
            sales[item.productId] = (sales[item.productId] || 0) + item.quantity;
        });
    });
    
    return Object.entries(sales)
        .map(([id, count]) => {
            const product = adminProducts.find(p => p.id === parseInt(id));
            return { name: product ? product.nome : 'Desconhecido', sales: count };
        })
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 5);
}

function getStatusData() {
    const counts = {};
    Object.keys(ORDER_STATUS).forEach(status => counts[status] = 0);
    adminOrders.forEach(order => {
        counts[order.status] = (counts[order.status] || 0) + 1;
    });
    return Object.values(counts);
}

// ============================================
// PRODUCTS CRUD
// ============================================
function openAddProductModal() {
    currentEditProductId = null;
    document.getElementById('productModalTitle').textContent = 'Novo Produto';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    
    // Reset discount field
    const discountField = document.getElementById('productDiscount');
    if (discountField) discountField.value = '';
    
    // Reset main image preview
    const mainPreview = document.getElementById('mainImagePreview');
    if (mainPreview) mainPreview.style.display = 'none';
    const previewImg = document.getElementById('previewImg');
    if (previewImg) previewImg.src = '';
    
    // Reset main image URL field
    const imageField = document.getElementById('productImage');
    if (imageField) imageField.value = '';
    
    // Reset gallery textarea and preview
    const galleryField = document.getElementById('productGallery');
    if (galleryField) galleryField.value = '';
    const galleryPreview = document.getElementById('galleryPreview');
    if (galleryPreview) galleryPreview.innerHTML = '<p class="empty-gallery">Nenhuma imagem na galeria</p>';
    
    // Reset variations
    const variationsBody = document.getElementById('variationsTableBody');
    if (variationsBody) variationsBody.innerHTML = '';
    
    // Reset status checkboxes
    const activeCheckbox = document.getElementById('productActive');
    if (activeCheckbox) activeCheckbox.checked = true;
    
    const featuredCheckbox = document.getElementById('productFeatured');
    if (featuredCheckbox) featuredCheckbox.checked = false;
    
    // Reset shipping dimensions
    const weightField = document.getElementById('productWeight');
    if (weightField) weightField.value = '';
    
    const heightField = document.getElementById('productHeight');
    if (heightField) heightField.value = '';
    
    const widthField = document.getElementById('productWidth');
    if (widthField) widthField.value = '';
    
    const lengthField = document.getElementById('productLength');
    if (lengthField) lengthField.value = '';
    
    // Reset to first tab
    switchProductTab('basic');
    
    populateCategoryDropdowns();
    document.getElementById('productModal').classList.add('active');
    document.body.classList.add('modal-open');
}

// Tab switching for product modal
function switchProductTab(tabName) {
    // Remove active from all tabs
    document.querySelectorAll('.modal-tabs-nav .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Activate selected tab
    const activeBtn = document.querySelector(`.modal-tabs-nav .tab-btn[data-tab="${tabName}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    const activeContent = document.getElementById(`tab-${tabName}`);
    if (activeContent) activeContent.classList.add('active');
}

function editProduct(id) {
    // Convert id to string for comparison (handles both UUID strings and numbers)
    const productId = String(id);
    const product = adminProducts.find(p => String(p.id) === productId);
    if (!product) {
        console.error('❌ Product not found with ID:', productId);
        return;
    }
    console.log('✏️ Editing product:', product.nome, '| UUID:', productId);

    currentEditProductId = productId;
    document.getElementById('productModalTitle').textContent = 'Editar Produto';
    document.getElementById('productId').value = productId;
    document.getElementById('productName').value = product.nome;
    document.getElementById('productCategory').value = product.categoria;
    document.getElementById('productStock').value = product.estoque;
    document.getElementById('productPrice').value = product.preco ? product.preco.toFixed(2).replace('.', ',') : '0,00';
    document.getElementById('productDiscount').value = product.desconto ? product.desconto.toString().replace('.', ',') : '';
    document.getElementById('productOldPrice').value = product.precoAntigo ? product.precoAntigo.toFixed(2).replace('.', ',') : '';
    document.getElementById('productDescription').value = product.descricao;
    
    // SKU field
    const skuField = document.getElementById('productSku');
    if (skuField) skuField.value = product.sku || '';
    
    // Brand and tags
    const brandField = document.getElementById('productBrand');
    if (brandField) brandField.value = product.marca || '';
    
    const tagsField = document.getElementById('productTags');
    if (tagsField) tagsField.value = (product.tags || []).join(', ');
    
    // Main image URL field and preview (support both imagem and imagem_principal)
    const mainImage = product.imagem_principal || product.imagem || '';
    const imageUrlField = document.getElementById('productImage');
    if (imageUrlField) imageUrlField.value = mainImage;
    
    // Update main image preview
    if (mainImage) {
        updateMainImagePreview(mainImage);
    } else {
        const preview = document.getElementById('mainImagePreview');
        if (preview) preview.style.display = 'none';
    }
    
    // Gallery images textarea (support both galeria and imagens)
    const galleryImages = product.imagens || product.galeria || [];
    const galleryField = document.getElementById('productGallery');
    if (galleryField) galleryField.value = galleryImages.join('\n');
    updateGalleryPreview();
    
    // Status toggles
    const activeCheckbox = document.getElementById('productActive');
    if (activeCheckbox) activeCheckbox.checked = product.ativo !== false;
    
    const featuredCheckbox = document.getElementById('productFeatured');
    if (featuredCheckbox) featuredCheckbox.checked = product.destaque === true;
    
    // Shipping dimensions
    const weightField = document.getElementById('productWeight');
    if (weightField) weightField.value = product.peso || '';
    
    const heightField = document.getElementById('productHeight');
    if (heightField) heightField.value = product.altura || '';
    
    const widthField = document.getElementById('productWidth');
    if (widthField) widthField.value = product.largura || '';
    
    const lengthField = document.getElementById('productLength');
    if (lengthField) lengthField.value = product.comprimento || '';
    
    // Load variations with dimensions
    loadVariationsToForm(product.variacoes || []);
    
    // Update subcategory after setting category
    populateCategoryDropdowns();
    setTimeout(() => {
        updateSubcategoryOptions();
        const subcatField = document.getElementById('productSubcategory');
        if (subcatField && product.subcategoria) {
            subcatField.value = product.subcategoria;
        }
    }, 100);
    
    // Reset to first tab
    switchProductTab('basic');
    
    document.getElementById('productModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    document.body.classList.remove('modal-open');
    currentEditProductId = null;
}

function handleProductSubmit(e) {
    e.preventDefault();
    
    // Parse tags
    const tagsInput = document.getElementById('productTags')?.value || '';
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    // Parse gallery URLs from textarea
    const galleryInput = document.getElementById('productGallery')?.value || '';
    const galeria = galleryInput.split('\n').map(url => url.trim()).filter(url => url.length > 0);
    
    // Get main image URL (from URL input field)
    const mainImageUrl = document.getElementById('productImage')?.value || '';
    
    // Validate main image
    if (!mainImageUrl) {
        showToast('Adicione uma imagem principal para o produto', 'error');
        switchProductTab('images');
        return;
    }
    
    // Parse discount and calculate final price
    const basePrice = parseCurrencyInput(document.getElementById('productPrice').value);
    const discountPercent = parsePercentInput(document.getElementById('productDiscount')?.value || '0');
    const oldPrice = parseCurrencyInput(document.getElementById('productOldPrice')?.value || '0');
    
    // Validate price
    if (basePrice <= 0) {
        showToast('O preço deve ser maior que zero', 'error');
        switchProductTab('basic');
        return;
    }
    
    // Validate discount range
    if (discountPercent < 0 || discountPercent > 100) {
        showToast('O desconto deve estar entre 0% e 100%', 'error');
        switchProductTab('basic');
        return;
    }
    
    // Calculate final price with discount
    const finalPrice = discountPercent > 0 ? basePrice * (1 - discountPercent / 100) : basePrice;

    const formData = {
        nome: document.getElementById('productName').value.trim(),
        categoria: document.getElementById('productCategory').value,
        subcategoria: document.getElementById('productSubcategory')?.value || null,
        sku: document.getElementById('productSku')?.value.trim() || null,
        estoque: parseInt(document.getElementById('productStock').value),
        preco: finalPrice, // Final price after discount
        precoBase: basePrice, // Store original price before discount
        desconto: discountPercent, // Store discount percentage
        precoAntigo: oldPrice > 0 ? oldPrice : null,
        imagem: mainImageUrl, // Legacy field for compatibility
        imagem_principal: mainImageUrl, // Main image URL (produto.imagem_principal)
        galeria: galeria, // Legacy field for compatibility
        imagens: galeria, // Gallery images array (produto.imagens)
        descricao: document.getElementById('productDescription').value.trim(),
        avaliacao: 5, // Default rating
        avaliacoes: 0, // Default reviews count
        marca: document.getElementById('productBrand')?.value.trim() || '',
        tags: tags,
        variacoes: getVariationsFromForm(),
        ativo: document.getElementById('productActive')?.checked !== false,
        destaque: document.getElementById('productFeatured')?.checked === true,
        // Shipping dimensions for freight calculation
        peso: parseInt(document.getElementById('productWeight')?.value) || null,
        altura: parseInt(document.getElementById('productHeight')?.value) || null,
        largura: parseInt(document.getElementById('productWidth')?.value) || null,
        comprimento: parseInt(document.getElementById('productLength')?.value) || null
    };

    // Validate required shipping dimensions
    if (!formData.peso || !formData.altura || !formData.largura || !formData.comprimento) {
        showToast('Preencha todas as dimensões de envio (peso, altura, largura, comprimento)', 'error');
        switchProductTab('shipping');
        return;
    }

    if (currentEditProductId) {
        // Update existing product
        const index = adminProducts.findIndex(p => p.id === currentEditProductId);
        if (index !== -1) {
            // Keep the old image if no new image was uploaded
            if (!mainImageUrl && adminProducts[index].imagem) {
                formData.imagem = adminProducts[index].imagem;
            }
            adminProducts[index] = { ...adminProducts[index], ...formData };
            
            // Save to Supabase
            if (typeof saveProductToSupabase === 'function') {
                // Get existing slug or generate new one
                const existingProduct = adminProducts.find(p => p.id === currentEditProductId);
                const slug = existingProduct?.slug || formData.nome
                    .toLowerCase()
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '') + '-' + Date.now();
                
                const supabaseData = {
                    id: existingProduct?.supabaseId || currentEditProductId,
                    nome: formData.nome,
                    slug: slug,
                    // Store category as text in 'categoria' field
                    categoria: formData.categoria || null,
                    categoria_id: null, // Leave null since we don't have category UUIDs
                    subcategoria: formData.subcategoria || null,
                    subcategoria_id: null, // Leave null since we don't have subcategory UUIDs
                    sku: formData.sku || null,
                    estoque: parseInt(formData.estoque) || 0,
                    preco: parseFloat(formData.preco) || 0,
                    preco_base: parseFloat(formData.precoBase) || parseFloat(formData.preco) || 0,
                    desconto: parseFloat(formData.desconto) || 0,
                    preco_antigo: parseFloat(formData.precoAntigo) || null,
                    imagem_principal: formData.imagem || formData.imagem_principal || null,
                    imagens: formData.imagens || formData.galeria || [],
                    descricao: formData.descricao || null,
                    marca: formData.marca || null,
                    tags: formData.tags || null,
                    variacoes: formData.variacoes || [],
                    ativo: formData.ativo !== false,
                    destaque: formData.destaque === true,
                    peso: parseInt(formData.peso) || null,
                    altura: parseInt(formData.altura) || null,
                    largura: parseInt(formData.largura) || null,
                    comprimento: parseInt(formData.comprimento) || null,
                    updated_at: new Date().toISOString()
                };
                saveProductToSupabase(supabaseData).then(result => {
                    if (result.success) {
                        console.log('✅ Produto atualizado no Supabase:', result.data);
                    } else {
                        console.warn('⚠️ Erro ao salvar no Supabase, produto salvo apenas localmente');
                    }
                });
            }
            
            showToast('Produto atualizado com sucesso!', 'success');
        }
    } else {
        // Create new product
        const newId = Math.max(0, ...adminProducts.map(p => p.id)) + 1;
        const newProduct = { id: newId, ...formData };
        adminProducts.push(newProduct);
        
        // Save to Supabase
        console.log('🔍 Verificando saveProductToSupabase:', typeof saveProductToSupabase);
        if (typeof saveProductToSupabase === 'function') {
            // Generate slug from name
            const slug = formData.nome
                .toLowerCase()
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '') + '-' + Date.now();
            
            const supabaseData = {
                nome: formData.nome,
                slug: slug,
                // Store category as text in 'categoria' field (categoria_id expects UUID)
                categoria: formData.categoria || null,
                categoria_id: null, // Leave null since we don't have category UUIDs
                subcategoria: formData.subcategoria || null,
                subcategoria_id: null, // Leave null since we don't have subcategory UUIDs
                sku: formData.sku || null,
                estoque: parseInt(formData.estoque) || 0,
                preco: parseFloat(formData.preco) || 0,
                preco_base: parseFloat(formData.precoBase) || parseFloat(formData.preco) || 0,
                desconto: parseFloat(formData.desconto) || 0,
                preco_antigo: parseFloat(formData.precoAntigo) || null,
                imagem_principal: formData.imagem || formData.imagem_principal || null,
                imagens: formData.imagens || formData.galeria || [],
                descricao: formData.descricao || null,
                marca: formData.marca || null,
                tags: formData.tags || null,
                variacoes: formData.variacoes || [],
                ativo: formData.ativo !== false,
                destaque: formData.destaque === true,
                peso: parseInt(formData.peso) || null,
                altura: parseInt(formData.altura) || null,
                largura: parseInt(formData.largura) || null,
                comprimento: parseInt(formData.comprimento) || null
            };
            
            console.log('📤 Enviando produto para Supabase:', supabaseData);
            
            saveProductToSupabase(supabaseData).then(result => {
                if (result.success) {
                    console.log('✅ Produto criado no Supabase:', result.data);
                    showToast('Produto salvo no Supabase com sucesso!', 'success');
                    // Update local ID with Supabase ID if returned
                    if (result.data && result.data[0] && result.data[0].id) {
                        const idx = adminProducts.findIndex(p => p.id === newId);
                        if (idx !== -1) {
                            adminProducts[idx].supabaseId = result.data[0].id;
                            saveProducts(); // Save updated local data
                        }
                    }
                } else {
                    console.error('❌ Erro ao salvar no Supabase:', result.error);
                    showToast('Erro ao salvar no Supabase: ' + (result.error || 'Erro desconhecido'), 'error');
                }
            }).catch(err => {
                console.error('❌ Exceção ao salvar no Supabase:', err);
                showToast('Exceção ao salvar no Supabase', 'error');
            });
        } else {
            console.warn('⚠️ saveProductToSupabase não disponível');
        }
        
        showToast('Produto adicionado com sucesso!', 'success');
    }

    saveProducts();
    renderProducts();
    updateDashboard();
    closeProductModal();
}

function confirmDeleteProduct(id) {
    // Convert id to string for comparison (handles both UUID strings and numbers)
    const productId = String(id);
    const product = adminProducts.find(p => String(p.id) === productId);
    if (!product) {
        console.error('❌ Product not found for deletion with ID:', productId);
        return;
    }
    console.log('🗑️ Preparing to delete product:', product.nome, '| UUID:', productId);

    document.getElementById('deleteItemName').textContent = product.nome;
    deleteCallback = async () => {
        // Delete from Supabase first (only for valid UUIDs)
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const isValidUuid = uuidRegex.test(productId);
        
        console.log('🗑️ Deleting product');
        console.log('🗑️ Product ID:', productId);
        console.log('🗑️ Is valid UUID:', isValidUuid);
        
        if (isValidUuid && typeof getSupabaseClient === 'function') {
            const client = getSupabaseClient();
            if (client) {
                console.log('🗑️ Deleting from Supabase...');
                
                const { data, error } = await client
                    .from('produtos')
                    .delete()
                    .eq('id', productId)
                    .select();
                
                if (error) {
                    console.error('❌ Supabase delete error:', error);
                    console.error('❌ Error code:', error.code);
                    console.error('❌ Error message:', error.message);
                    console.error('❌ Error details:', error.details);
                    
                    // Check for RLS policy errors
                    if (error.code === '42501' || error.message?.includes('policy') || error.code === 'PGRST301') {
                        showToast('Erro de permissão. Verifique as políticas RLS no Supabase.', 'error');
                        console.error('💡 DICA: Adicione uma política DELETE na tabela produtos no Supabase Dashboard');
                    } else if (error.code === '400' || error.message?.includes('400')) {
                        showToast('Erro de requisição. Verifique as políticas RLS do Supabase.', 'error');
                        console.error('💡 DICA: O erro 400 geralmente indica que as políticas RLS não permitem DELETE');
                    } else {
                        showToast('Erro ao excluir do banco de dados: ' + (error.message || 'Erro desconhecido'), 'error');
                    }
                    return;
                }
                console.log('✅ Produto deletado do Supabase', data);
            }
        } else {
            console.log('ℹ️ ID is not a UUID or Supabase not available, deleting from localStorage only');
        }
        
        // Remove from local array
        adminProducts = adminProducts.filter(p => String(p.id) !== productId);
        
        saveProducts();
        renderProducts();
        updateDashboard();
        showToast('Produto excluído com sucesso!', 'success');
    };
    document.getElementById('deleteModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function filterProducts() {
    const search = document.getElementById('productSearch').value.toLowerCase().trim();
    const category = document.getElementById('productCategoryFilter').value;
    const sort = document.getElementById('productSort').value;

    let filtered = [...adminProducts];

    // Search
    if (search) {
        const searchId = parseInt(search.replace('#', ''));
        filtered = filtered.filter(p => 
            p.nome.toLowerCase().includes(search) ||
            p.descricao?.toLowerCase().includes(search) ||
            p.id === searchId
        );
    }

    // Category
    if (category) {
        filtered = filtered.filter(p => p.categoria === category);
    }

    // Sort
    if (sort) {
        const [field, order] = sort.split('-');
        filtered.sort((a, b) => {
            let valA, valB;
            switch (field) {
                case 'name': valA = a.nome; valB = b.nome; break;
                case 'price': valA = a.preco; valB = b.preco; break;
                case 'stock': valA = a.estoque; valB = b.estoque; break;
                case 'rating': valA = a.avaliacao || 0; valB = b.avaliacao || 0; break;
                default: return 0;
            }
            if (typeof valA === 'string') {
                return order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            return order === 'asc' ? valA - valB : valB - valA;
        });
    }

    renderProducts(filtered);
}

function clearProductFilters() {
    document.getElementById('productSearch').value = '';
    document.getElementById('productCategoryFilter').value = '';
    document.getElementById('productSort').value = '';
    renderProducts();
}

// ============================================
// ORDERS CRUD
// ============================================
function viewOrder(id) {
    const order = adminOrders.find(o => o.id === id);
    if (!order) return;

    currentViewOrderId = id;
    document.getElementById('orderModalTitle').textContent = `Pedido ${id}`;
    
    // Customer info
    const customer = adminCustomers.find(c => c.id === order.customerId);
    document.getElementById('orderCustomerInfo').innerHTML = `
        <p><strong>${escapeHtml(order.customerName)}</strong></p>
        <p>${customer?.email || 'N/A'}</p>
        <p>${customer?.phone || 'N/A'}</p>
    `;

    // Address
    document.getElementById('orderAddressInfo').innerHTML = `
        <p>${escapeHtml(order.address?.street || '')} ${order.address?.number || ''}</p>
        <p>${order.address?.city || ''} - ${order.address?.state || ''}</p>
        <p>CEP: ${order.address?.zip || 'N/A'}</p>
    `;

    // Status
    document.getElementById('orderStatusSelect').value = order.status;

    // Items
    document.getElementById('orderItemsTable').innerHTML = order.items.map(item => `
        <tr>
            <td>${escapeHtml(item.productName)}</td>
            <td>${item.quantity}</td>
            <td>R$ ${item.price.toFixed(2)}</td>
            <td>R$ ${(item.quantity * item.price).toFixed(2)}</td>
        </tr>
    `).join('');

    // Summary
    const subtotal = order.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    document.getElementById('orderSubtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById('orderShipping').textContent = `R$ ${order.shipping.toFixed(2)}`;
    document.getElementById('orderTotal').textContent = `R$ ${order.total.toFixed(2)}`;

    // Timeline
    document.getElementById('orderTimeline').innerHTML = order.timeline.map(t => `
        <div class="timeline-item ${t.status}">
            <div class="timeline-marker"></div>
            <div class="timeline-content">
                <strong>${ORDER_STATUS[t.status]?.label || t.status}</strong>
                <span>${formatDateTime(t.date)}</span>
            </div>
        </div>
    `).join('');

    document.getElementById('orderModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function closeOrderModal() {
    document.getElementById('orderModal').classList.remove('active');
    document.body.classList.remove('modal-open');
    currentViewOrderId = null;
}

function updateOrderStatus() {
    if (!currentViewOrderId) return;
    
    const newStatus = document.getElementById('orderStatusSelect').value;
    const order = adminOrders.find(o => o.id === currentViewOrderId);
    
    if (order && order.status !== newStatus) {
        order.status = newStatus;
        order.timeline.push({
            status: newStatus,
            date: new Date().toISOString()
        });
        saveOrders();
        renderOrders();
        updateDashboard();
        viewOrder(currentViewOrderId); // Refresh modal
        showToast('Status atualizado com sucesso!', 'success');
    }
}

function quickUpdateStatus(id) {
    const order = adminOrders.find(o => o.id === id);
    if (!order) return;

    const statuses = Object.keys(ORDER_STATUS);
    const currentIndex = statuses.indexOf(order.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    
    order.status = statuses[nextIndex];
    order.timeline.push({
        status: statuses[nextIndex],
        date: new Date().toISOString()
    });
    
    saveOrders();
    renderOrders();
    updateDashboard();
    showToast(`Status alterado para: ${ORDER_STATUS[statuses[nextIndex]].label}`, 'success');
}

function filterOrders() {
    const search = document.getElementById('orderSearch').value.toLowerCase().trim();
    const status = document.getElementById('orderStatusFilter').value;
    const dateFilter = document.getElementById('orderDateFilter').value;

    let filtered = [...adminOrders];

    if (search) {
        filtered = filtered.filter(o => 
            o.id.toLowerCase().includes(search) ||
            o.customerName.toLowerCase().includes(search)
        );
    }

    if (status) {
        filtered = filtered.filter(o => o.status === status);
    }

    if (dateFilter) {
        const filterDate = new Date(dateFilter).toDateString();
        filtered = filtered.filter(o => new Date(o.date).toDateString() === filterDate);
    }

    renderOrders(filtered);
}

function clearOrderFilters() {
    document.getElementById('orderSearch').value = '';
    document.getElementById('orderStatusFilter').value = '';
    document.getElementById('orderDateFilter').value = '';
    renderOrders();
}

// ============================================
// CUSTOMERS CRUD
// ============================================
function openAddCustomerModal() {
    currentEditCustomerId = null;
    document.getElementById('customerModalTitle').textContent = 'Novo Cliente';
    document.getElementById('customerForm').reset();
    document.getElementById('customerId').value = '';
    document.getElementById('customerModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function editCustomer(id) {
    const customer = adminCustomers.find(c => c.id === id);
    if (!customer) return;

    currentEditCustomerId = id;
    document.getElementById('customerModalTitle').textContent = 'Editar Cliente';
    document.getElementById('customerId').value = id;
    document.getElementById('customerName').value = customer.name;
    document.getElementById('customerEmail').value = customer.email;
    document.getElementById('customerPhone').value = customer.phone;
    document.getElementById('customerCpf').value = customer.cpf || '';
    document.getElementById('customerStreet').value = customer.address?.street || '';
    document.getElementById('customerNumber').value = customer.address?.number || '';
    document.getElementById('customerCity').value = customer.address?.city || '';
    document.getElementById('customerState').value = customer.address?.state || '';
    document.getElementById('customerZip').value = customer.address?.zip || '';
    document.getElementById('customerNotes').value = customer.notes || '';
    
    document.getElementById('customerModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function closeCustomerModal() {
    document.getElementById('customerModal').classList.remove('active');
    document.body.classList.remove('modal-open');
    currentEditCustomerId = null;
}

function handleCustomerSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('customerName').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        phone: document.getElementById('customerPhone').value.trim(),
        cpf: document.getElementById('customerCpf').value.trim(),
        address: {
            street: document.getElementById('customerStreet').value.trim(),
            number: document.getElementById('customerNumber').value.trim(),
            city: document.getElementById('customerCity').value.trim(),
            state: document.getElementById('customerState').value,
            zip: document.getElementById('customerZip').value.trim()
        },
        notes: document.getElementById('customerNotes').value.trim()
    };

    if (currentEditCustomerId) {
        const index = adminCustomers.findIndex(c => c.id === currentEditCustomerId);
        if (index !== -1) {
            adminCustomers[index] = { ...adminCustomers[index], ...formData };
            showToast('Cliente atualizado com sucesso!', 'success');
        }
    } else {
        const newId = Math.max(0, ...adminCustomers.map(c => c.id)) + 1;
        adminCustomers.push({
            id: newId,
            ...formData,
            totalOrders: 0,
            totalSpent: 0,
            registrationDate: new Date().toISOString()
        });
        showToast('Cliente adicionado com sucesso!', 'success');
    }

    saveCustomers();
    renderCustomers();
    updateDashboard();
    closeCustomerModal();
}

function confirmDeleteCustomer(id) {
    const customer = adminCustomers.find(c => c.id === id);
    if (!customer) return;

    document.getElementById('deleteItemName').textContent = customer.name;
    deleteCallback = () => {
        adminCustomers = adminCustomers.filter(c => c.id !== id);
        saveCustomers();
        renderCustomers();
        updateDashboard();
        showToast('Cliente excluído com sucesso!', 'success');
    };
    document.getElementById('deleteModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function viewCustomerOrders(customerId) {
    const customer = adminCustomers.find(c => c.id === customerId);
    if (!customer) return;

    const customerOrders = adminOrders.filter(o => o.customerId === customerId);
    
    document.getElementById('customerOrdersTitle').textContent = `Pedidos de ${customer.name}`;
    document.getElementById('customerOrdersTable').innerHTML = customerOrders.length > 0 
        ? customerOrders.map(o => `
            <tr onclick="closeCustomerOrdersModal(); viewOrder('${o.id}')" style="cursor:pointer">
                <td><strong>${o.id}</strong></td>
                <td>${formatDate(o.date)}</td>
                <td>${o.items.length} item(s)</td>
                <td>R$ ${o.total.toFixed(2)}</td>
                <td><span class="status-badge ${o.status}">${ORDER_STATUS[o.status].label}</span></td>
            </tr>
        `).join('')
        : '<tr><td colspan="5" class="empty-cell">Nenhum pedido encontrado</td></tr>';

    document.getElementById('customerOrdersModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function closeCustomerOrdersModal() {
    document.getElementById('customerOrdersModal').classList.remove('active');
    document.body.classList.remove('modal-open');
}

function filterCustomers() {
    const search = document.getElementById('customerSearch').value.toLowerCase().trim();
    const sort = document.getElementById('customerSort').value;

    let filtered = [...adminCustomers];

    if (search) {
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search) ||
            c.phone.includes(search)
        );
    }

    if (sort) {
        const [field, order] = sort.split('-');
        filtered.sort((a, b) => {
            let valA, valB;
            switch (field) {
                case 'name': valA = a.name; valB = b.name; break;
                case 'orders': valA = a.totalOrders; valB = b.totalOrders; break;
                case 'spent': valA = a.totalSpent; valB = b.totalSpent; break;
                case 'date': valA = new Date(a.registrationDate); valB = new Date(b.registrationDate); break;
                default: return 0;
            }
            if (typeof valA === 'string') {
                return order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            return order === 'asc' ? valA - valB : valB - valA;
        });
    }

    renderCustomers(filtered);
}

function clearCustomerFilters() {
    document.getElementById('customerSearch').value = '';
    document.getElementById('customerSort').value = '';
    renderCustomers();
}

// ============================================
// CATEGORIES CRUD
// ============================================
function renderCategories(categoriesToRender = null) {
    const categories = categoriesToRender || adminCategories;
    const tbody = document.getElementById('categoriesTableBody');
    const emptyState = document.getElementById('categoriesEmptyState');

    if (!tbody) return;

    if (categories.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        updateCategoriesBulkToolbar();
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    
    tbody.innerHTML = categories.map(c => {
        const parent = c.parentId ? adminCategories.find(cat => cat.id === c.parentId) : null;
        const productCount = adminProducts.filter(p => p.categoria === c.slug || p.categoryId === c.id).length;
        
        // Render icon - check if it's an image URL or emoji
        let iconHTML = '📁';
        if (c.icon && c.icon.trim() !== '') {
            const icon = c.icon.trim();
            if (icon.startsWith('http://') || icon.startsWith('https://')) {
                iconHTML = `<img src="${icon}" alt="Ícone" style="width: 24px; height: 24px; object-fit: contain; border-radius: 4px;">`;
            } else {
                iconHTML = icon;
            }
        }
        
        return `
            <tr data-category-id="${c.id}">
                <td class="checkbox-col">
                    <input type="checkbox" class="category-checkbox" data-id="${c.id}" onchange="onCategoryCheckboxChange()">
                </td>
                <td>#${c.id}</td>
                <td><span class="category-icon">${iconHTML}</span></td>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td><code>${c.slug}</code></td>
                <td>${parent ? escapeHtml(parent.name) : '<span class="text-muted">--</span>'}</td>
                <td><span class="product-count">${productCount}</span></td>
                <td><span class="status-badge ${c.active ? 'active' : 'inactive'}">${c.active ? 'Ativa' : 'Inativa'}</span></td>
                <td class="actions">
                    <button class="btn-icon edit" onclick="editCategory(${c.id})" title="Editar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="btn-icon delete" onclick="confirmDeleteCategory(${c.id})" title="Excluir">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    // Reset bulk selection after re-render
    updateCategoriesBulkToolbar();
}

function openAddCategoryModal() {
    currentEditCategoryId = null;
    document.getElementById('categoryModalTitle').textContent = 'Nova Categoria';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryActive').checked = true;
    
    // Clear icon preview using global function
    if (typeof window.clearCategoryIcon === 'function') {
        window.clearCategoryIcon();
    }
    
    populateParentCategoryDropdown();
    document.getElementById('categoryModal').classList.add('active');
    document.body.classList.add('modal-open');
}

// Remove category icon preview (legacy - now using window.clearCategoryIcon)
function removeCategoryIconPreview() {
    if (typeof window.clearCategoryIcon === 'function') {
        window.clearCategoryIcon();
    }
}

function editCategory(id) {
    const category = adminCategories.find(c => c.id === id);
    if (!category) return;

    currentEditCategoryId = id;
    document.getElementById('categoryModalTitle').textContent = 'Editar Categoria';
    document.getElementById('categoryId').value = id;
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categorySlug').value = category.slug;
    document.getElementById('categoryIcon').value = category.icon || '';
    document.getElementById('categoryDescription').value = category.description || '';
    document.getElementById('categoryActive').checked = category.active !== false;
    
    // Handle icon preview - use global functions from admin.html
    if (category.icon && category.icon.trim() !== '') {
        // If the icon is an image URL or base64, show it using the global function
        if (typeof window.setCategoryIcon === 'function') {
            window.setCategoryIcon(category.icon);
        }
    } else {
        // Clear the icon preview
        if (typeof window.clearCategoryIcon === 'function') {
            window.clearCategoryIcon();
        }
    }
    
    populateParentCategoryDropdown(id);
    document.getElementById('categoryParent').value = category.parentId || '';
    
    document.getElementById('categoryModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
    document.body.classList.remove('modal-open');
    currentEditCategoryId = null;
}

function handleCategorySubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('categoryName').value.trim();
    let slug = document.getElementById('categorySlug').value.trim();
    
    // Generate slug if empty
    if (!slug) {
        slug = generateSlug(name);
    }
    
    const formData = {
        name: name,
        slug: slug,
        icon: document.getElementById('categoryIcon').value.trim() || '📁',
        parentId: document.getElementById('categoryParent').value ? parseInt(document.getElementById('categoryParent').value) : null,
        description: document.getElementById('categoryDescription').value.trim(),
        active: document.getElementById('categoryActive').checked
    };

    // Check for duplicate slug
    const existingCategory = adminCategories.find(c => c.slug === slug && c.id !== currentEditCategoryId);
    if (existingCategory) {
        showToast('Já existe uma categoria com este slug', 'error');
        return;
    }

    // Save to Supabase
    saveCategoryToSupabase(formData, currentEditCategoryId);
}

// Save category to Supabase
async function saveCategoryToSupabase(formData, editId = null) {
    const client = typeof getSupabaseClient === 'function' ? getSupabaseClient() : null;
    
    // Prepare data for Supabase (convert field names)
    const supabaseData = {
        nome: formData.name,
        slug: formData.slug,
        icone: formData.icon,
        descricao: formData.description || null,
        ativo: formData.active
    };
    
    if (client) {
        try {
            if (editId) {
                // Update existing category
                console.log('📝 Atualizando categoria no Supabase:', editId);
                
                const { data, error } = await client
                    .from('categorias')
                    .update(supabaseData)
                    .eq('id', editId)
                    .select()
                    .single();
                
                if (error) throw error;
                
                // Update local array
                const index = adminCategories.findIndex(c => c.id === editId);
                if (index !== -1) {
                    adminCategories[index] = { 
                        ...adminCategories[index], 
                        ...formData,
                        id: data.id 
                    };
                }
                
                showToast('Categoria atualizada com sucesso!', 'success');
                console.log('✅ Categoria atualizada:', data);
                
            } else {
                // Insert new category
                console.log('📝 Criando categoria no Supabase:', supabaseData);
                
                const { data, error } = await client
                    .from('categorias')
                    .insert([supabaseData])
                    .select()
                    .single();
                
                if (error) throw error;
                
                // Add to local array with Supabase ID
                const newCategory = {
                    id: data.id,
                    name: formData.name,
                    slug: formData.slug,
                    icon: formData.icon,
                    parentId: formData.parentId,
                    description: formData.description,
                    active: formData.active
                };
                adminCategories.push(newCategory);
                
                showToast('Categoria adicionada com sucesso!', 'success');
                console.log('✅ Categoria criada:', data);
            }
            
        } catch (error) {
            console.error('❌ Erro ao salvar categoria no Supabase:', error);
            showToast('Erro ao salvar categoria: ' + error.message, 'error');
            
            // Fallback to local storage only
            if (editId) {
                const index = adminCategories.findIndex(c => c.id === editId);
                if (index !== -1) {
                    adminCategories[index] = { ...adminCategories[index], ...formData };
                }
            } else {
                const newId = Math.max(0, ...adminCategories.map(c => typeof c.id === 'number' ? c.id : 0)) + 1;
                adminCategories.push({ id: newId, ...formData });
            }
        }
    } else {
        // No Supabase, save locally only
        console.log('⚠️ Supabase não disponível, salvando localmente');
        
        if (editId) {
            const index = adminCategories.findIndex(c => c.id === editId);
            if (index !== -1) {
                adminCategories[index] = { ...adminCategories[index], ...formData };
                showToast('Categoria atualizada com sucesso!', 'success');
            }
        } else {
            const newId = Math.max(0, ...adminCategories.map(c => typeof c.id === 'number' ? c.id : 0)) + 1;
            adminCategories.push({ id: newId, ...formData });
            showToast('Categoria adicionada com sucesso!', 'success');
        }
    }

    saveCategories();
    renderCategories();
    populateCategoryDropdowns();
    closeCategoryModal();
}

function confirmDeleteCategory(id) {
    const category = adminCategories.find(c => c.id === id);
    if (!category) return;

    // Check if category has products
    const productCount = adminProducts.filter(p => p.categoria === category.slug || p.categoryId === id).length;
    
    document.getElementById('deleteItemName').textContent = `${category.name} (${productCount} produtos associados)`;
    deleteCallback = async () => {
        // Try to delete from Supabase first
        const client = typeof getSupabaseClient === 'function' ? getSupabaseClient() : null;
        
        if (client) {
            try {
                console.log('🗑️ Deletando categoria do Supabase:', id);
                const { error } = await client
                    .from('categorias')
                    .delete()
                    .eq('id', id);
                
                if (error) {
                    console.error('❌ Erro ao deletar do Supabase:', error);
                } else {
                    console.log('✅ Categoria deletada do Supabase');
                }
            } catch (err) {
                console.error('❌ Erro ao deletar categoria:', err);
            }
        }
        
        // Check for subcategories
        const hasSubcategories = adminCategories.some(c => c.parentId === id);
        if (hasSubcategories) {
            // Set subcategories parentId to null
            adminCategories.forEach(c => {
                if (c.parentId === id) c.parentId = null;
            });
        }
        
        adminCategories = adminCategories.filter(c => c.id !== id);
        saveCategories();
        renderCategories();
        populateCategoryDropdowns();
        showToast('Categoria excluída com sucesso!', 'success');
    };
    document.getElementById('deleteModal').classList.add('active');
    document.body.classList.add('modal-open');
}

function filterCategories() {
    const search = document.getElementById('categorySearch')?.value.toLowerCase().trim() || '';
    const typeFilter = document.getElementById('categoryTypeFilter')?.value || '';

    let filtered = [...adminCategories];

    if (search) {
        const searchId = parseInt(search.replace('#', ''));
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(search) ||
            c.slug.toLowerCase().includes(search) ||
            c.id === searchId
        );
    }

    if (typeFilter === 'principal') {
        filtered = filtered.filter(c => !c.parentId);
    } else if (typeFilter === 'sub') {
        filtered = filtered.filter(c => c.parentId);
    }

    renderCategories(filtered);
}

function clearCategoryFilters() {
    const searchEl = document.getElementById('categorySearch');
    const typeEl = document.getElementById('categoryTypeFilter');
    if (searchEl) searchEl.value = '';
    if (typeEl) typeEl.value = '';
    renderCategories();
}

function generateSlug(text) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function updateCategorySlug() {
    const name = document.getElementById('categoryName').value;
    const slugField = document.getElementById('categorySlug');
    if (!slugField.value || slugField.dataset.autoGenerated === 'true') {
        slugField.value = generateSlug(name);
        slugField.dataset.autoGenerated = 'true';
    }
}

function populateParentCategoryDropdown(excludeId = null) {
    const select = document.getElementById('categoryParent');
    if (!select) return;
    
    select.innerHTML = '<option value="">-- Nenhuma (Categoria Principal) --</option>';
    
    adminCategories
        .filter(c => !c.parentId && c.id !== excludeId) // Only main categories, exclude self
        .forEach(c => {
            const option = document.createElement('option');
            option.value = c.id;
            option.textContent = `${c.icon || ''} ${c.name}`;
            select.appendChild(option);
        });
}

function populateCategoryDropdowns() {
    // Product category dropdown
    const productCategory = document.getElementById('productCategory');
    if (productCategory) {
        const currentValue = productCategory.value;
        productCategory.innerHTML = '<option value="">Selecione</option>';
        
        // Get main categories (those without parentId)
        adminCategories
            .filter(c => !c.parentId && c.active)
            .forEach(c => {
                const option = document.createElement('option');
                option.value = c.slug;
                option.textContent = `${c.icon || ''} ${c.name}`;
                productCategory.appendChild(option);
            });
        
        // Try to restore previous value
        if (currentValue) productCategory.value = currentValue;
    }

    // Product filter dropdown
    const productCategoryFilter = document.getElementById('productCategoryFilter');
    if (productCategoryFilter) {
        const currentValue = productCategoryFilter.value;
        productCategoryFilter.innerHTML = '<option value="">Todas as Categorias</option>';
        
        adminCategories
            .filter(c => c.active)
            .forEach(c => {
                const option = document.createElement('option');
                option.value = c.slug;
                option.textContent = `${c.parentId ? '  └ ' : ''}${c.icon || ''} ${c.name}`;
                productCategoryFilter.appendChild(option);
            });
        
        if (currentValue) productCategoryFilter.value = currentValue;
    }
    
    updateSubcategoryOptions();
}

function updateSubcategoryOptions() {
    const productCategory = document.getElementById('productCategory');
    const productSubcategory = document.getElementById('productSubcategory');
    
    if (!productSubcategory) return;
    
    const selectedCategory = productCategory?.value;
    productSubcategory.innerHTML = '<option value="">Selecione (opcional)</option>';
    
    if (selectedCategory) {
        // Find the parent category by slug
        const parentCat = adminCategories.find(c => c.slug === selectedCategory);
        if (parentCat) {
            // Get subcategories
            adminCategories
                .filter(c => c.parentId === parentCat.id && c.active)
                .forEach(c => {
                    const option = document.createElement('option');
                    option.value = c.slug;
                    option.textContent = `${c.icon || ''} ${c.name}`;
                    productSubcategory.appendChild(option);
                });
        }
    }
}

function getCategoryNameBySlug(slug) {
    const category = adminCategories.find(c => c.slug === slug);
    return category ? category.name : (CATEGORIES[slug] || slug);
}

// ============================================
// PRODUCT VARIATIONS & GALLERY
// ============================================
function addVariationRow(variation = null) {
    const tbody = document.getElementById('variationsTableBody');
    if (!tbody) return;
    
    const rowId = Date.now();
    const row = document.createElement('tr');
    row.id = `variation-${rowId}`;
    row.innerHTML = `
        <td>
            <select class="var-type" required>
                <option value="">Tipo</option>
                <option value="tamanho" ${variation?.type === 'tamanho' ? 'selected' : ''}>Tamanho</option>
                <option value="cor" ${variation?.type === 'cor' ? 'selected' : ''}>Cor</option>
                <option value="peso" ${variation?.type === 'peso' ? 'selected' : ''}>Peso</option>
                <option value="sabor" ${variation?.type === 'sabor' ? 'selected' : ''}>Sabor</option>
                <option value="outro" ${variation?.type === 'outro' ? 'selected' : ''}>Outro</option>
            </select>
        </td>
        <td><input type="text" class="var-name" placeholder="Ex: Grande" value="${variation?.name || ''}" required></td>
        <td><input type="number" class="var-price" placeholder="0.00" step="0.01" min="0" value="${variation?.price || ''}"></td>
        <td><input type="number" class="var-stock" placeholder="0" min="0" value="${variation?.stock || ''}"></td>
        <td><input type="text" class="var-sku" placeholder="SKU-001" value="${variation?.sku || ''}"></td>
        <td>
            <input type="number" class="var-weight" placeholder="Peso" min="0" value="${variation?.peso || ''}" title="Peso (g)">
        </td>
        <td>
            <button type="button" class="btn-icon delete" onclick="removeVariationRow('${rowId}')" title="Remover">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </td>
    `;
    tbody.appendChild(row);
}

function removeVariationRow(rowId) {
    const row = document.getElementById(`variation-${rowId}`);
    if (row) row.remove();
}

function getVariationsFromForm() {
    const rows = document.querySelectorAll('#variationsTableBody tr');
    const variations = [];
    
    rows.forEach(row => {
        const type = row.querySelector('.var-type')?.value;
        const name = row.querySelector('.var-name')?.value;
        
        if (type && name) {
            variations.push({
                type: type,
                name: name,
                price: parseFloat(row.querySelector('.var-price')?.value) || null,
                stock: parseInt(row.querySelector('.var-stock')?.value) || null,
                sku: row.querySelector('.var-sku')?.value || '',
                peso: parseInt(row.querySelector('.var-weight')?.value) || null
            });
        }
    });
    
    return variations;
}

function loadVariationsToForm(variations) {
    const tbody = document.getElementById('variationsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (variations && variations.length > 0) {
        variations.forEach(v => addVariationRow(v));
    }
}

function updateGalleryPreview() {
    const galleryInput = document.getElementById('galleryUrls');
    const preview = document.getElementById('galleryPreview');
    
    if (!galleryInput || !preview) return;
    
    const urls = galleryInput.value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
    
    preview.innerHTML = urls.map((url, index) => `
        <div class="gallery-thumb" data-index="${index}">
            <img src="${url}" alt="Gallery ${index + 1}" onerror="this.src='https://placehold.co/80x80/e0e0e0/666?text=Erro'">
            <button type="button" class="gallery-remove" onclick="removeGalleryImage(${index})" title="Remover">×</button>
        </div>
    `).join('');
}

function removeGalleryImage(index) {
    const galleryInput = document.getElementById('galleryUrls');
    if (!galleryInput) return;
    
    const urls = galleryInput.value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
    
    urls.splice(index, 1);
    galleryInput.value = urls.join('\n');
    updateGalleryPreview();
}

// ============================================
// IMAGE UPLOAD FUNCTIONALITY
// ============================================

// Track pending file for main image (used on save)
let pendingMainImageFile = null;
let pendingGalleryFiles = [];

function initImageUpload() {
    // Main Image Upload Area
    const mainUploadArea = document.getElementById('mainImageUpload');
    const mainFileInput = document.getElementById('mainImageFile');
    const imagemPrincipalInput = document.getElementById('imagemPrincipalInput');
    
    // Use either input ID
    const activeMainInput = imagemPrincipalInput || mainFileInput;
    
    if (mainUploadArea && activeMainInput) {
        // Click to open file dialog
        mainUploadArea.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') {
                activeMainInput.click();
            }
        });
        
        // Drag and drop events
        mainUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            mainUploadArea.classList.add('drag-over');
        });
        
        mainUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            mainUploadArea.classList.remove('drag-over');
        });
        
        mainUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            mainUploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleMainImageUpload(files[0]);
            }
        });
        
        // File input change - bind to both inputs
        [mainFileInput, imagemPrincipalInput].forEach(input => {
            if (input) {
                input.addEventListener('change', (e) => {
                    if (e.target.files.length > 0) {
                        handleMainImageUpload(e.target.files[0]);
                    }
                });
            }
        });
    }
    
    // Gallery Image Upload Area
    const galleryUploadArea = document.getElementById('galleryUpload');
    const galleryFileInput = document.getElementById('galleryImageFiles');
    const galeriaInput = document.getElementById('galeriaInput');
    
    // Use either input ID
    const activeGalleryInput = galeriaInput || galleryFileInput;
    
    if (galleryUploadArea && activeGalleryInput) {
        // Click to open file dialog
        galleryUploadArea.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') {
                activeGalleryInput.click();
            }
        });
        
        // Drag and drop for gallery
        galleryUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            galleryUploadArea.classList.add('drag-over');
        });
        
        galleryUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            galleryUploadArea.classList.remove('drag-over');
        });
        
        galleryUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            galleryUploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleGalleryImagesUpload(files);
            }
        });
        
        // File input change - bind to both inputs
        [galleryFileInput, galeriaInput].forEach(input => {
            if (input) {
                input.addEventListener('change', (e) => {
                    if (e.target.files.length > 0) {
                        handleGalleryImagesUpload(e.target.files);
                    }
                });
            }
        });
    }
    
    // URL input for main image
    const productImageUrl = document.getElementById('productImage');
    if (productImageUrl) {
        productImageUrl.addEventListener('change', (e) => {
            const url = e.target.value.trim();
            if (url) {
                updateMainImagePreview(url);
            }
        });
    }
    
    // Gallery textarea - update preview when user types URLs
    const galleryTextarea = document.getElementById('productGallery');
    if (galleryTextarea) {
        galleryTextarea.addEventListener('change', () => {
            updateGalleryPreview();
        });
        galleryTextarea.addEventListener('input', () => {
            // Debounced update for live preview while typing
            clearTimeout(galleryTextarea._debounce);
            galleryTextarea._debounce = setTimeout(() => updateGalleryPreview(), 500);
        });
    }
    
    console.log('✅ Image upload handlers initialized');
}

// Show temporary preview before upload completes
function showTempPreview(file) {
    const tempPreview = document.getElementById('tempPreview');
    const tempPreviewImg = document.getElementById('tempPreviewImg');
    
    if (tempPreview && tempPreviewImg) {
        const reader = new FileReader();
        reader.onload = (e) => {
            tempPreviewImg.src = e.target.result;
            tempPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// Hide temporary preview
function hideTempPreview() {
    const tempPreview = document.getElementById('tempPreview');
    if (tempPreview) {
        tempPreview.style.display = 'none';
    }
}

// Validate image file
function validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!validTypes.includes(file.type.toLowerCase())) {
        showToast('Tipo de arquivo inválido. Use JPG, PNG ou WebP.', 'error');
        return false;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('Arquivo muito grande. Máximo 5MB.', 'error');
        return false;
    }
    
    return true;
}

// Handle main image file upload
async function handleMainImageUpload(file) {
    console.log('📤 Uploading main image:', file.name);
    
    // Validate file
    if (!validateImageFile(file)) {
        return;
    }
    
    // Show temporary preview immediately (before upload)
    showTempPreview(file);
    
    // Show progress
    const progressContainer = document.getElementById('mainUploadProgress');
    const progressFill = document.getElementById('mainProgressFill');
    const progressText = document.getElementById('uploadProgressText');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const saveBtn = document.getElementById('saveProductBtn');
    
    if (progressContainer) progressContainer.style.display = 'block';
    if (uploadPlaceholder) uploadPlaceholder.style.display = 'none';
    if (progressText) progressText.textContent = 'Enviando imagem...';
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="spinner"></span> Enviando imagem...';
    }
    
    try {
        // Upload using Supabase function (try uploadToSupabase first, fallback to uploadImagemToSupabase)
        let result;
        
        if (typeof uploadToSupabase === 'function') {
            // Use the spec function
            const publicUrl = await uploadToSupabase(file);
            result = publicUrl ? { success: true, url: publicUrl } : { success: false, error: 'Upload failed' };
        } else {
            // Fallback to uploadImagemToSupabase
            result = await uploadImagemToSupabase(file, currentEditProductId, (progress) => {
                if (progressFill) progressFill.style.width = progress + '%';
                if (progressText) progressText.textContent = `Enviando... ${progress}%`;
            });
        }
        
        console.log('📤 Upload result:', result);
        
        if (result.success) {
            // Hide temp preview
            hideTempPreview();
            
            // Update URL field (imagem_principal)
            const urlField = document.getElementById('productImage');
            if (urlField) urlField.value = result.url;
            
            // Update final preview
            updateMainImagePreview(result.url);
            
            if (result.isLocal) {
                showToast('Imagem carregada localmente (Supabase não disponível)', 'warning');
            } else {
                showToast('Imagem enviada com sucesso!', 'success');
            }
        } else {
            throw new Error(result.error || 'Erro desconhecido');
        }
    } catch (error) {
        console.error('❌ Upload error:', error);
        showToast('Erro ao enviar imagem: ' + error.message, 'error');
    } finally {
        // Hide progress and restore button
        setTimeout(() => {
            if (progressContainer) progressContainer.style.display = 'none';
            if (progressFill) progressFill.style.width = '0%';
            if (uploadPlaceholder) uploadPlaceholder.style.display = 'flex';
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                        <polyline points="17 21 17 13 7 13 7 21"></polyline>
                        <polyline points="7 3 7 8 15 8"></polyline>
                    </svg>
                    Salvar Produto
                `;
            }
        }, 500);
    }
}

// Handle gallery images upload (multiple files)
async function handleGalleryImagesUpload(files) {
    console.log('📤 Uploading gallery images:', files.length, 'files');
    
    const galleryTextarea = document.getElementById('productGallery');
    const saveBtn = document.getElementById('saveProductBtn');
    const progressContainer = document.getElementById('galleryUploadProgress');
    const progressFill = document.getElementById('galleryProgressFill');
    const progressText = document.getElementById('galleryProgressText');
    
    // Show progress
    if (progressContainer) progressContainer.style.display = 'block';
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="spinner"></span> Enviando imagens...';
    }
    
    let uploadedCount = 0;
    let errorCount = 0;
    const totalFiles = files.length;
    const urls = []; // Array to store uploaded URLs (produto.imagens)
    
    for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        
        // Update progress text
        if (progressText) progressText.textContent = `Enviando ${i + 1}/${totalFiles}...`;
        if (progressFill) progressFill.style.width = `${((i + 1) / totalFiles) * 100}%`;
        
        // Validate each file
        if (!validateImageFile(file)) {
            errorCount++;
            continue;
        }
        
        try {
            // Try uploadToSupabase first, fallback to uploadImagemToSupabase
            let result;
            
            if (typeof uploadToSupabase === 'function') {
                const publicUrl = await uploadToSupabase(file);
                result = publicUrl ? { success: true, url: publicUrl } : { success: false, error: 'Upload failed' };
            } else {
                result = await uploadImagemToSupabase(file, currentEditProductId);
            }
            
            if (result.success) {
                // Add URL to array and textarea
                urls.push(result.url);
                const currentUrls = galleryTextarea.value.trim();
                galleryTextarea.value = currentUrls ? currentUrls + '\n' + result.url : result.url;
                uploadedCount++;
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('❌ Gallery upload error:', error);
            showToast(`Erro ao enviar ${file.name}`, 'error');
            errorCount++;
        }
    }
    
    // Hide progress
    if (progressContainer) {
        setTimeout(() => {
            progressContainer.style.display = 'none';
            if (progressFill) progressFill.style.width = '0%';
        }, 500);
    }
    
    // Update gallery preview
    updateGalleryPreview();
    
    // Restore button
    if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            Salvar Produto
        `;
    }
    
    // Show result message
    if (uploadedCount > 0) {
        showToast(`${uploadedCount} imagem(ns) adicionada(s) à galeria!`, 'success');
    }
    if (errorCount > 0) {
        showToast(`${errorCount} imagem(ns) com erro`, 'error');
    }
    
    return urls; // Return uploaded URLs array (produto.imagens)
}

// Update main image preview
function updateMainImagePreview(url) {
    const preview = document.getElementById('mainImagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (preview && previewImg && url) {
        previewImg.src = url;
        previewImg.onload = () => {
            preview.style.display = 'block';
            console.log('✅ Main image preview updated');
        };
        previewImg.onerror = () => {
            preview.style.display = 'none';
            console.error('❌ Failed to load preview image');
        };
    } else if (preview && !url) {
        preview.style.display = 'none';
    }
}

// Remove main image
function removeMainImage() {
    const urlField = document.getElementById('productImage');
    const preview = document.getElementById('mainImagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (urlField) urlField.value = '';
    if (previewImg) previewImg.src = '';
    if (preview) preview.style.display = 'none';
    
    showToast('Imagem removida', 'info');
}

// Update gallery preview from textarea
function updateGalleryPreview() {
    const galleryTextarea = document.getElementById('productGallery');
    const preview = document.getElementById('galleryPreview');
    
    if (!galleryTextarea || !preview) return;
    
    const urls = galleryTextarea.value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
    
    if (urls.length === 0) {
        preview.innerHTML = '<p class="empty-gallery">Nenhuma imagem na galeria</p>';
        return;
    }
    
    preview.innerHTML = urls.map((url, index) => `
        <div class="gallery-thumb" data-index="${index}">
            <img src="${url}" alt="Galeria ${index + 1}" onerror="this.src='https://placehold.co/80x80/e0e0e0/666?text=Erro'">
            <button type="button" class="btn-remove-gallery" onclick="removeGalleryImage(${index})" title="Remover">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `).join('');
}

// Remove image from gallery
function removeGalleryImage(index) {
    const galleryTextarea = document.getElementById('productGallery');
    if (!galleryTextarea) return;
    
    const urls = galleryTextarea.value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
    
    urls.splice(index, 1);
    galleryTextarea.value = urls.join('\n');
    updateGalleryPreview();
    
    showToast('Imagem removida da galeria', 'info');
}

// ============================================
// DELETE MODAL
// ============================================
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    document.body.classList.remove('modal-open');
    deleteCallback = null;
}

document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
    if (deleteCallback) {
        deleteCallback();
        closeDeleteModal();
    }
});

// ============================================
// VARIATIONS TOGGLE
// ============================================
function toggleVariationsSection() {
    const checkbox = document.getElementById('enableVariations');
    const container = document.getElementById('variationsContainer');
    const disabledMsg = document.getElementById('variationsDisabledMsg');
    
    if (checkbox && container && disabledMsg) {
        if (checkbox.checked) {
            container.style.display = 'block';
            disabledMsg.style.display = 'none';
        } else {
            container.style.display = 'none';
            disabledMsg.style.display = 'block';
        }
    }
}

// ============================================
// DIMENSION PREVIEW UPDATE
// ============================================
function updateDimensionPreview() {
    const weight = document.getElementById('productWeight')?.value || 0;
    const height = document.getElementById('productHeight')?.value || 0;
    const width = document.getElementById('productWidth')?.value || 0;
    const length = document.getElementById('productLength')?.value || 0;
    
    // Update dimension summary
    const summary = document.getElementById('dimensionSummary');
    if (summary) {
        summary.textContent = `${weight}g • ${height} × ${width} × ${length} cm`;
    }
    
    // Update API previews
    const correiosPreview = document.getElementById('apiPreviewCorreios');
    if (correiosPreview) {
        correiosPreview.textContent = JSON.stringify({
            nVlPeso: weight / 1000, // Convert to kg
            nVlAltura: height,
            nVlLargura: width,
            nVlComprimento: length
        }, null, 2);
    }
    
    const melhorEnvioPreview = document.getElementById('apiPreviewMelhorEnvio');
    if (melhorEnvioPreview) {
        melhorEnvioPreview.textContent = JSON.stringify({
            weight: weight / 1000,
            height: parseInt(height),
            width: parseInt(width),
            length: parseInt(length)
        }, null, 2);
    }
}

// Add event listeners for dimension fields
document.getElementById('productWeight')?.addEventListener('input', updateDimensionPreview);
document.getElementById('productHeight')?.addEventListener('input', updateDimensionPreview);
document.getElementById('productWidth')?.addEventListener('input', updateDimensionPreview);
document.getElementById('productLength')?.addEventListener('input', updateDimensionPreview);

// Expose functions globally
window.toggleVariationsSection = toggleVariationsSection;
window.updateDimensionPreview = updateDimensionPreview;

// ============================================
// SETTINGS
// ============================================
function loadConfigToForm() {
    document.getElementById('configStoreName').value = adminConfig.storeName || '';
    document.getElementById('configLogoUrl').value = adminConfig.logoUrl || '';
    document.getElementById('configPrimaryColor').value = adminConfig.primaryColor || '#4CAF50';
    document.getElementById('configColorHex').textContent = adminConfig.primaryColor || '#4CAF50';
    document.getElementById('configEmail').value = adminConfig.email || '';
    document.getElementById('configPhone').value = adminConfig.phone || '';
    document.getElementById('configShippingFee').value = adminConfig.shippingFee || 15;
    document.getElementById('configFreeShipping').value = adminConfig.freeShippingThreshold || 150;
    document.getElementById('configFreeShippingEnabled').checked = adminConfig.freeShippingEnabled !== false;
    document.getElementById('configMaintenanceMode').checked = adminConfig.maintenanceMode === true;
    document.getElementById('configAutoDiscount').checked = adminConfig.autoDiscount !== false;
    document.getElementById('configDiscountPercent').value = adminConfig.discountPercent || 10;
}

function saveSettings() {
    adminConfig = {
        ...adminConfig,
        storeName: document.getElementById('configStoreName').value,
        logoUrl: document.getElementById('configLogoUrl').value,
        primaryColor: document.getElementById('configPrimaryColor').value,
        email: document.getElementById('configEmail').value,
        phone: document.getElementById('configPhone').value,
        shippingFee: parseFloat(document.getElementById('configShippingFee').value),
        freeShippingThreshold: parseFloat(document.getElementById('configFreeShipping').value),
        freeShippingEnabled: document.getElementById('configFreeShippingEnabled').checked,
        maintenanceMode: document.getElementById('configMaintenanceMode').checked,
        autoDiscount: document.getElementById('configAutoDiscount').checked,
        discountPercent: parseInt(document.getElementById('configDiscountPercent').value)
    };
    
    saveConfig();
    showToast('Configurações salvas com sucesso!', 'success');
}

function resetSettings() {
    if (confirm('Tem certeza que deseja restaurar as configurações padrão?')) {
        adminConfig = getDefaultConfig();
        saveConfig();
        loadConfigToForm();
        showToast('Configurações restauradas!', 'info');
    }
}

function changeAdminPassword() {
    const newPass = document.getElementById('configAdminPassword').value;
    const confirmPass = document.getElementById('configAdminPasswordConfirm').value;

    if (!newPass || newPass.length < 6) {
        showToast('A senha deve ter pelo menos 6 caracteres', 'error');
        return;
    }

    if (newPass !== confirmPass) {
        showToast('As senhas não coincidem', 'error');
        return;
    }

    adminConfig.adminPassword = newPass;
    saveConfig();
    document.getElementById('configAdminPassword').value = '';
    document.getElementById('configAdminPasswordConfirm').value = '';
    showToast('Senha alterada com sucesso!', 'success');
}

// ============================================
// EXPORT / IMPORT
// ============================================
function exportData() {
    const data = {
        products: adminProducts,
        orders: adminOrders,
        customers: adminCustomers,
        config: adminConfig,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ciclopet-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Dados exportados com sucesso!', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.products) {
                adminProducts = data.products;
                saveProducts();
            }
            if (data.orders) {
                adminOrders = data.orders;
                saveOrders();
            }
            if (data.customers) {
                adminCustomers = data.customers;
                saveCustomers();
            }
            if (data.config) {
                adminConfig = data.config;
                saveConfig();
                loadConfigToForm();
            }

            renderAll();
            showToast('Dados importados com sucesso!', 'success');
        } catch (error) {
            showToast('Erro ao importar dados. Arquivo inválido.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

// ============================================
// MOCK DATA GENERATORS
// ============================================
function generateMockCustomers() {
    const firstNames = ['João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Juliana', 'Lucas', 'Fernanda', 'Rafael', 'Camila', 'Bruno', 'Patricia', 'Thiago', 'Amanda', 'Diego'];
    const lastNames = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Almeida', 'Costa', 'Gomes', 'Martins', 'Araújo', 'Lima', 'Pereira', 'Carvalho', 'Ribeiro'];
    const cities = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Porto Alegre', 'Salvador', 'Fortaleza', 'Recife', 'Brasília', 'Campinas'];
    const states = ['SP', 'RJ', 'MG', 'PR', 'RS', 'BA', 'CE', 'PE', 'DF', 'SP'];

    adminCustomers = [];
    for (let i = 1; i <= 15; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const cityIndex = Math.floor(Math.random() * cities.length);
        
        adminCustomers.push({
            id: i,
            name: `${firstName} ${lastName}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
            phone: `(${11 + Math.floor(Math.random() * 80)}) 9${Math.floor(Math.random() * 9000) + 1000}-${Math.floor(Math.random() * 9000) + 1000}`,
            cpf: `${Math.floor(Math.random() * 900) + 100}.${Math.floor(Math.random() * 900) + 100}.${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 90) + 10}`,
            address: {
                street: `Rua ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
                number: String(Math.floor(Math.random() * 2000) + 1),
                city: cities[cityIndex],
                state: states[cityIndex],
                zip: `${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 900) + 100}`
            },
            totalOrders: 0,
            totalSpent: 0,
            registrationDate: new Date(Date.now() - Math.floor(Math.random() * 180) * 24 * 60 * 60 * 1000).toISOString(),
            notes: ''
        });
    }
    saveCustomers();
}

function generateMockOrders() {
    if (adminCustomers.length === 0) generateMockCustomers();
    if (adminProducts.length === 0) return;

    const statuses = Object.keys(ORDER_STATUS);
    adminOrders = [];

    for (let i = 1; i <= 10; i++) {
        const customer = adminCustomers[Math.floor(Math.random() * adminCustomers.length)];
        const numItems = Math.floor(Math.random() * 4) + 1;
        const items = [];
        let subtotal = 0;

        for (let j = 0; j < numItems; j++) {
            const product = adminProducts[Math.floor(Math.random() * adminProducts.length)];
            const quantity = Math.floor(Math.random() * 3) + 1;
            items.push({
                productId: product.id,
                productName: product.nome,
                quantity: quantity,
                price: product.preco
            });
            subtotal += product.preco * quantity;
        }

        const shipping = subtotal >= 150 ? 0 : 15 + Math.floor(Math.random() * 20);
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const orderDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);

        const timeline = [{ status: 'pendente', date: orderDate.toISOString() }];
        if (status !== 'pendente') {
            const progressDate = new Date(orderDate.getTime() + Math.random() * 2 * 24 * 60 * 60 * 1000);
            if (status === 'cancelado') {
                timeline.push({ status: 'cancelado', date: progressDate.toISOString() });
            } else {
                timeline.push({ status: 'pago', date: progressDate.toISOString() });
                if (status === 'enviado' || status === 'entregue') {
                    timeline.push({ status: 'enviado', date: new Date(progressDate.getTime() + Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString() });
                }
                if (status === 'entregue') {
                    timeline.push({ status: 'entregue', date: new Date(progressDate.getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000).toISOString() });
                }
            }
        }

        adminOrders.push({
            id: `#PED-${String(i).padStart(3, '0')}`,
            customerId: customer.id,
            customerName: customer.name,
            date: orderDate.toISOString(),
            items: items,
            subtotal: subtotal,
            shipping: shipping,
            total: subtotal + shipping,
            status: status,
            address: customer.address,
            paymentMethod: ['Cartão de Crédito', 'Boleto', 'Pix'][Math.floor(Math.random() * 3)],
            timeline: timeline
        });

        // Update customer stats
        customer.totalOrders++;
        customer.totalSpent += subtotal + shipping;
    }

    saveOrders();
    saveCustomers();
}

// ============================================
// UTILITIES
// ============================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('pt-BR');
}

function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('pt-BR');
}

function getStockClass(stock) {
    if (stock === 0) return 'out';
    if (stock <= 10) return 'low';
    if (stock <= 30) return 'medium';
    return 'high';
}

function updateImagePreview() {
    const url = document.getElementById('productImage').value;
    const img = document.getElementById('previewImg');
    if (url) {
        img.src = url;
        img.onerror = () => { img.src = 'https://placehold.co/100x100/e0e0e0/666?text=Erro'; };
    } else {
        img.src = '';
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function updateNotifications() {
    const pendingCount = adminOrders.filter(o => o.status === 'pendente').length;
    const lowStockCount = adminProducts.filter(p => p.estoque <= 10).length;
    const total = pendingCount + lowStockCount;
    
    const badge = document.getElementById('notificationCount');
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
}

function handleGlobalSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    if (!query) return;

    // Check products
    const matchedProduct = adminProducts.find(p => 
        p.nome.toLowerCase().includes(query) || p.id === parseInt(query)
    );
    if (matchedProduct) {
        navigateTo('produtos');
        document.getElementById('productSearch').value = query;
        filterProducts();
        return;
    }

    // Check orders
    const matchedOrder = adminOrders.find(o => 
        o.id.toLowerCase().includes(query) || o.customerName.toLowerCase().includes(query)
    );
    if (matchedOrder) {
        navigateTo('pedidos');
        document.getElementById('orderSearch').value = query;
        filterOrders();
        return;
    }

    // Check customers
    const matchedCustomer = adminCustomers.find(c => 
        c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query)
    );
    if (matchedCustomer) {
        navigateTo('clientes');
        document.getElementById('customerSearch').value = query;
        filterCustomers();
    }
}

// Make functions globally available
window.navigateTo = navigateTo;
window.openAddProductModal = openAddProductModal;
window.editProduct = editProduct;
window.closeProductModal = closeProductModal;
window.confirmDeleteProduct = confirmDeleteProduct;
window.clearProductFilters = clearProductFilters;
window.viewOrder = viewOrder;
window.closeOrderModal = closeOrderModal;
window.updateOrderStatus = updateOrderStatus;
window.quickUpdateStatus = quickUpdateStatus;
window.clearOrderFilters = clearOrderFilters;
window.openAddCustomerModal = openAddCustomerModal;
window.editCustomer = editCustomer;
window.closeCustomerModal = closeCustomerModal;
window.confirmDeleteCustomer = confirmDeleteCustomer;
window.viewCustomerOrders = viewCustomerOrders;
window.closeCustomerOrdersModal = closeCustomerOrdersModal;
window.clearCustomerFilters = clearCustomerFilters;
window.closeDeleteModal = closeDeleteModal;
window.saveSettings = saveSettings;
window.resetSettings = resetSettings;
window.changeAdminPassword = changeAdminPassword;
// ============================================
// BULK ACTIONS - PRODUCTS
// ============================================

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Get selected product IDs (returns array of UUID strings)
function getSelectedProductIds() {
    const checkboxes = document.querySelectorAll('.product-checkbox:checked');
    const ids = Array.from(checkboxes)
        .map(cb => cb.dataset.id)
        .filter(id => id && id !== 'undefined' && id !== 'null');
    
    console.log('📋 Selected product IDs:', ids);
    console.log('📋 ID types:', ids.map(id => `${id} (${typeof id}, len: ${id?.length})`));
    
    // Check for invalid UUIDs and warn
    const invalidIds = ids.filter(id => !UUID_REGEX.test(id));
    if (invalidIds.length > 0) {
        console.warn('⚠️ Non-UUID IDs found (might be from localStorage):', invalidIds);
    }
    
    return ids;
}

// Toggle all products selection
function toggleAllProducts(selectAllCheckbox) {
    const checkboxes = document.querySelectorAll('.product-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
        const row = cb.closest('tr');
        if (row) {
            row.classList.toggle('selected', selectAllCheckbox.checked);
        }
    });
    updateProductsBulkToolbar();
}

// Handle individual product checkbox change
function onProductCheckboxChange() {
    const checkboxes = document.querySelectorAll('.product-checkbox');
    const checkedBoxes = document.querySelectorAll('.product-checkbox:checked');
    const selectAllCheckbox = document.getElementById('selectAllProducts');
    
    // Update row selection styling
    checkboxes.forEach(cb => {
        const row = cb.closest('tr');
        if (row) {
            row.classList.toggle('selected', cb.checked);
        }
    });
    
    // Update select all checkbox state
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = checkboxes.length > 0 && checkboxes.length === checkedBoxes.length;
        selectAllCheckbox.indeterminate = checkedBoxes.length > 0 && checkedBoxes.length < checkboxes.length;
    }
    
    updateProductsBulkToolbar();
}

// Update products bulk toolbar visibility
function updateProductsBulkToolbar() {
    const selectedIds = getSelectedProductIds();
    const toolbar = document.getElementById('productsBulkToolbar');
    const countSpan = document.getElementById('productsSelectedCount');
    
    if (toolbar && countSpan) {
        if (selectedIds.length > 0) {
            toolbar.classList.add('active');
            countSpan.textContent = selectedIds.length;
        } else {
            toolbar.classList.remove('active');
        }
    }
}

// Clear product selection
function clearProductSelection() {
    const checkboxes = document.querySelectorAll('.product-checkbox');
    const selectAllCheckbox = document.getElementById('selectAllProducts');
    
    checkboxes.forEach(cb => {
        cb.checked = false;
        const row = cb.closest('tr');
        if (row) row.classList.remove('selected');
    });
    
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = false;
    }
    
    updateProductsBulkToolbar();
}

// Set loading state on bulk buttons
function setBulkButtonsLoading(loading) {
    const buttons = document.querySelectorAll('#productsBulkToolbar .btn-bulk');
    buttons.forEach(btn => {
        btn.disabled = loading;
        if (loading) {
            btn.dataset.originalHtml = btn.innerHTML;
            const text = btn.querySelector('span') ? btn.textContent.trim() : btn.textContent.trim();
            btn.innerHTML = `<span class="spinner-small"></span> Processando...`;
        } else if (btn.dataset.originalHtml) {
            btn.innerHTML = btn.dataset.originalHtml;
        }
    });
}

// Bulk activate/deactivate products
async function bulkActivateProducts(activate) {
    const selectedIds = getSelectedProductIds();
    console.log('🔄 bulkActivateProducts called');
    console.log('🔄 Selected IDs:', selectedIds);
    
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um produto', 'warning');
        return;
    }
    
    const action = activate ? 'ativar' : 'desativar';
    const confirmMessage = `Deseja ${action} ${selectedIds.length} produto(s)?`;
    
    if (!confirm(confirmMessage)) return;
    
    setBulkButtonsLoading(true);
    
    try {
        // Try Supabase first
        if (typeof getSupabaseClient === 'function') {
            const client = getSupabaseClient();
            if (client) {
                // Map local IDs to Supabase UUIDs
                const supabaseIds = selectedIds
                    .map(localId => {
                        const product = adminProducts.find(p => String(p.id) === String(localId));
                        return product?.supabaseId || product?.id;
                    })
                    .filter(id => {
                        // Only include valid UUIDs
                        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
                        if (!isUuid) {
                            console.warn('⚠️ Skipping non-UUID:', id);
                        }
                        return isUuid;
                    });
                
                console.log('🔄 Calling Supabase update');
                console.log('🔄 Local IDs:', selectedIds);
                console.log('🔄 Supabase UUIDs:', supabaseIds);
                
                if (supabaseIds.length === 0) {
                    console.warn('⚠️ No valid Supabase UUIDs found, using localStorage only');
                    throw new Error('No valid Supabase IDs');
                }
                
                const { error } = await client
                    .from('produtos')
                    .update({ ativo: activate })
                    .in('id', supabaseIds);
                
                if (error) {
                    console.error('Supabase bulk update error:', error);
                    throw error;
                }
                
                showToast(`${supabaseIds.length} produto(s) ${activate ? 'ativado(s)' : 'desativado(s)'} com sucesso!`, 'success');
                clearProductSelection();
                // Reload products from Supabase
                await loadProductsFromSupabase();
                return;
            }
        }
        
        // Fallback to localStorage
        selectedIds.forEach(id => {
            const product = adminProducts.find(p => p.id == id);
            if (product) {
                product.ativo = activate;
            }
        });
        
        saveProducts();
        renderProducts();
        showToast(`${selectedIds.length} produto(s) ${activate ? 'ativado(s)' : 'desativado(s)'} com sucesso!`, 'success');
        clearProductSelection();
        
    } catch (error) {
        console.error('Bulk activate error:', error);
        console.error('Error details:', error.message, error.code);
        
        // Update localStorage anyway
        selectedIds.forEach(id => {
            const product = adminProducts.find(p => String(p.id) === String(id));
            if (product) {
                product.ativo = activate;
            }
        });
        saveProducts();
        renderProducts();
        
        showToast(`Produtos atualizados localmente. ${error.message || 'Erro ao sincronizar com Supabase.'}`, 'warning');
        clearProductSelection();
    } finally {
        setBulkButtonsLoading(false);
    }
}

// Bulk set featured status
async function bulkSetFeatured(featured) {
    const selectedIds = getSelectedProductIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um produto', 'warning');
        return;
    }
    
    const action = featured ? 'marcar como destaque' : 'remover destaque de';
    const confirmMessage = `Deseja ${action} ${selectedIds.length} produto(s)?`;
    
    if (!confirm(confirmMessage)) return;
    
    setBulkButtonsLoading(true);
    
    try {
        // Try Supabase first
        if (typeof getSupabaseClient === 'function') {
            const client = getSupabaseClient();
            if (client) {
                // Map local IDs to Supabase UUIDs
                const supabaseIds = selectedIds
                    .map(localId => {
                        const product = adminProducts.find(p => String(p.id) === String(localId));
                        return product?.supabaseId || product?.id;
                    })
                    .filter(id => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
                
                if (supabaseIds.length === 0) {
                    throw new Error('No valid Supabase IDs');
                }
                
                const { error } = await client
                    .from('produtos')
                    .update({ destaque: featured })
                    .in('id', supabaseIds);
                
                if (error) {
                    console.error('Supabase bulk update error:', error);
                    throw error;
                }
                
                showToast(`${supabaseIds.length} produto(s) ${featured ? 'destacado(s)' : 'com destaque removido'} com sucesso!`, 'success');
                clearProductSelection();
                // Reload products from Supabase
                await loadProductsFromSupabase();
                return;
            }
        }
        
        // Fallback to localStorage
        selectedIds.forEach(id => {
            const product = adminProducts.find(p => p.id == id);
            if (product) {
                product.destaque = featured;
            }
        });
        
        saveProducts();
        renderProducts();
        showToast(`${selectedIds.length} produto(s) ${featured ? 'destacado(s)' : 'com destaque removido'} com sucesso!`, 'success');
        clearProductSelection();
        
    } catch (error) {
        console.error('Bulk featured error:', error);
        console.error('Error details:', error.message, error.code);
        
        // Update localStorage anyway
        selectedIds.forEach(id => {
            const product = adminProducts.find(p => String(p.id) === String(id));
            if (product) {
                product.destaque = featured;
            }
        });
        saveProducts();
        renderProducts();
        
        showToast(`Produtos atualizados localmente. ${error.message || 'Erro ao sincronizar com Supabase.'}`, 'warning');
        clearProductSelection();
    } finally {
        setBulkButtonsLoading(false);
    }
}

// Bulk delete products
function bulkDeleteProducts() {
    const selectedIds = getSelectedProductIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um produto', 'warning');
        return;
    }
    
    openBulkDeleteModal('produtos', selectedIds);
}

// ============================================
// BULK ACTIONS - CATEGORIES
// ============================================

// Get selected category IDs (returns array of ID strings)
function getSelectedCategoryIds() {
    const checkboxes = document.querySelectorAll('.category-checkbox:checked');
    const ids = Array.from(checkboxes)
        .map(cb => cb.dataset.id)
        .filter(id => id && id !== 'undefined' && id !== 'null');
    console.log('📋 Selected category IDs:', ids);
    return ids;
}

// Toggle all categories selection
function toggleAllCategories(selectAllCheckbox) {
    const checkboxes = document.querySelectorAll('.category-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
        const row = cb.closest('tr');
        if (row) {
            row.classList.toggle('selected', selectAllCheckbox.checked);
        }
    });
    updateCategoriesBulkToolbar();
}

// Handle individual category checkbox change
function onCategoryCheckboxChange() {
    const checkboxes = document.querySelectorAll('.category-checkbox');
    const checkedBoxes = document.querySelectorAll('.category-checkbox:checked');
    const selectAllCheckbox = document.getElementById('selectAllCategories');
    
    // Update row selection styling
    checkboxes.forEach(cb => {
        const row = cb.closest('tr');
        if (row) {
            row.classList.toggle('selected', cb.checked);
        }
    });
    
    // Update select all checkbox state
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = checkboxes.length > 0 && checkboxes.length === checkedBoxes.length;
        selectAllCheckbox.indeterminate = checkedBoxes.length > 0 && checkedBoxes.length < checkboxes.length;
    }
    
    updateCategoriesBulkToolbar();
}

// Update categories bulk toolbar visibility
function updateCategoriesBulkToolbar() {
    const selectedIds = getSelectedCategoryIds();
    const toolbar = document.getElementById('categoriesBulkToolbar');
    const countSpan = document.getElementById('categoriesSelectedCount');
    
    if (toolbar && countSpan) {
        if (selectedIds.length > 0) {
            toolbar.style.display = 'flex';
            countSpan.textContent = selectedIds.length;
        } else {
            toolbar.style.display = 'none';
        }
    }
}

// Clear category selection
function clearCategorySelection() {
    const checkboxes = document.querySelectorAll('.category-checkbox');
    const selectAllCheckbox = document.getElementById('selectAllCategories');
    
    checkboxes.forEach(cb => {
        cb.checked = false;
        const row = cb.closest('tr');
        if (row) row.classList.remove('selected');
    });
    
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = false;
    }
    
    updateCategoriesBulkToolbar();
}

// Bulk activate/deactivate categories
function bulkActivateCategories(activate) {
    const selectedIds = getSelectedCategoryIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos uma categoria', 'warning');
        return;
    }
    
    const action = activate ? 'ativar' : 'desativar';
    const confirmMessage = `Deseja ${action} ${selectedIds.length} categoria(s)?`;
    
    if (confirm(confirmMessage)) {
        selectedIds.forEach(id => {
            const category = adminCategories.find(c => c.id === id);
            if (category) {
                category.active = activate;
            }
        });
        
        saveCategories();
        renderCategories();
        showToast(`${selectedIds.length} categoria(s) ${activate ? 'ativada(s)' : 'desativada(s)'} com sucesso!`, 'success');
    }
}

// Bulk delete categories
function bulkDeleteCategories() {
    const selectedIds = getSelectedCategoryIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos uma categoria', 'warning');
        return;
    }
    
    // Check if any category has products
    const categoriesWithProducts = selectedIds.filter(id => {
        const category = adminCategories.find(c => c.id === id);
        if (category) {
            return adminProducts.some(p => p.categoria === category.slug || p.categoryId === id);
        }
        return false;
    });
    
    if (categoriesWithProducts.length > 0) {
        showToast('Algumas categorias possuem produtos vinculados. Remova os produtos primeiro.', 'warning');
        return;
    }
    
    openBulkDeleteModal('categorias', selectedIds);
}

// ============================================
// ORDERS BULK ACTIONS
// ============================================

// Toggle all order checkboxes
function toggleAllOrders(checked) {
    const checkboxes = document.querySelectorAll('.order-checkbox');
    checkboxes.forEach(cb => cb.checked = checked);
    updateOrdersBulkToolbar();
}

// Handle order checkbox change
function onOrderCheckboxChange() {
    const checkboxes = document.querySelectorAll('.order-checkbox');
    const selectAll = document.getElementById('selectAllOrders');
    const checkedCount = document.querySelectorAll('.order-checkbox:checked').length;
    
    if (selectAll) {
        selectAll.checked = checkedCount === checkboxes.length && checkboxes.length > 0;
        selectAll.indeterminate = checkedCount > 0 && checkedCount < checkboxes.length;
    }
    
    updateOrdersBulkToolbar();
}

// Update orders bulk toolbar visibility
function updateOrdersBulkToolbar() {
    const toolbar = document.getElementById('ordersBulkToolbar');
    const countEl = document.getElementById('ordersSelectedCount');
    const selectedCount = document.querySelectorAll('.order-checkbox:checked').length;
    
    if (toolbar) {
        if (selectedCount > 0) {
            toolbar.style.display = 'flex';
            toolbar.classList.add('active');
        } else {
            toolbar.style.display = 'none';
            toolbar.classList.remove('active');
        }
    }
    
    if (countEl) {
        countEl.textContent = selectedCount;
    }
}

// Get selected order IDs
function getSelectedOrderIds() {
    const checkboxes = document.querySelectorAll('.order-checkbox:checked');
    const ids = Array.from(checkboxes).map(cb => cb.dataset.id);
    console.log('📦 getSelectedOrderIds - IDs:', ids);
    return ids;
}

// Clear order selection
function clearOrderSelection() {
    const checkboxes = document.querySelectorAll('.order-checkbox');
    const selectAll = document.getElementById('selectAllOrders');
    
    checkboxes.forEach(cb => cb.checked = false);
    if (selectAll) selectAll.checked = false;
    
    updateOrdersBulkToolbar();
}

// Bulk update order status
async function bulkUpdateOrderStatus(newStatus) {
    const selectedIds = getSelectedOrderIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um pedido', 'warning');
        return;
    }
    
    console.log('📦 bulkUpdateOrderStatus called');
    console.log('📦 New status:', newStatus);
    console.log('📦 Selected IDs:', selectedIds);
    
    const statusLabels = {
        'pendente': 'Pendente',
        'pago': 'Pago',
        'enviado': 'Enviado',
        'entregue': 'Entregue',
        'cancelado': 'Cancelado'
    };
    
    try {
        // Try Supabase first
        if (typeof getSupabaseClient === 'function') {
            const client = getSupabaseClient();
            if (client) {
                console.log('📦 Updating status in Supabase...');
                const { data, error } = await client
                    .from('pedidos')
                    .update({ status: newStatus })
                    .in('id', selectedIds)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                console.log('✅ Supabase update successful:', data);
            }
        }
        
        // Update local array
        selectedIds.forEach(id => {
            const order = adminOrders.find(o => String(o.id) === String(id));
            if (order) {
                order.status = newStatus;
            }
        });
        
        // Save to localStorage
        saveOrders();
        
        showToast(`${selectedIds.length} pedido(s) atualizado(s) para "${statusLabels[newStatus]}"`, 'success');
        clearOrderSelection();
        renderOrders();
        updateDashboard();
        
    } catch (error) {
        console.error('Bulk status update error:', error);
        showToast('Erro ao atualizar status. Tente novamente.', 'error');
    }
}

// Bulk delete orders
function bulkDeleteOrders() {
    const selectedIds = getSelectedOrderIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um pedido', 'warning');
        return;
    }
    
    openBulkDeleteModal('pedidos', selectedIds);
}

// ============================================
// CUSTOMERS BULK ACTIONS
// ============================================

// Toggle all customer checkboxes
function toggleAllCustomers(checked) {
    const checkboxes = document.querySelectorAll('.customer-checkbox');
    checkboxes.forEach(cb => cb.checked = checked);
    updateCustomersBulkToolbar();
}

// Handle customer checkbox change
function onCustomerCheckboxChange() {
    const checkboxes = document.querySelectorAll('.customer-checkbox');
    const selectAll = document.getElementById('selectAllCustomers');
    const checkedCount = document.querySelectorAll('.customer-checkbox:checked').length;
    
    if (selectAll) {
        selectAll.checked = checkedCount === checkboxes.length && checkboxes.length > 0;
        selectAll.indeterminate = checkedCount > 0 && checkedCount < checkboxes.length;
    }
    
    updateCustomersBulkToolbar();
}

// Update customers bulk toolbar visibility
function updateCustomersBulkToolbar() {
    const toolbar = document.getElementById('customersBulkToolbar');
    const countEl = document.getElementById('customersSelectedCount');
    const selectedCount = document.querySelectorAll('.customer-checkbox:checked').length;
    
    if (toolbar) {
        if (selectedCount > 0) {
            toolbar.style.display = 'flex';
            toolbar.classList.add('active');
        } else {
            toolbar.style.display = 'none';
            toolbar.classList.remove('active');
        }
    }
    
    if (countEl) {
        countEl.textContent = selectedCount;
    }
}

// Get selected customer IDs
function getSelectedCustomerIds() {
    const checkboxes = document.querySelectorAll('.customer-checkbox:checked');
    const ids = Array.from(checkboxes).map(cb => cb.dataset.id);
    console.log('👥 getSelectedCustomerIds - IDs:', ids);
    return ids;
}

// Clear customer selection
function clearCustomerSelection() {
    const checkboxes = document.querySelectorAll('.customer-checkbox');
    const selectAll = document.getElementById('selectAllCustomers');
    
    checkboxes.forEach(cb => cb.checked = false);
    if (selectAll) selectAll.checked = false;
    
    updateCustomersBulkToolbar();
}

// Bulk export customers to CSV
function bulkExportCustomers() {
    const selectedIds = getSelectedCustomerIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um cliente', 'warning');
        return;
    }
    
    console.log('📤 Exporting customers:', selectedIds);
    
    // Get selected customers
    const selectedCustomers = adminCustomers.filter(c => 
        selectedIds.some(id => String(c.id) === String(id))
    );
    
    if (selectedCustomers.length === 0) {
        showToast('Nenhum cliente encontrado', 'error');
        return;
    }
    
    // Create CSV content
    const headers = ['ID', 'Nome', 'Email', 'Telefone', 'Total Pedidos', 'Total Gasto', 'Data Cadastro'];
    const rows = selectedCustomers.map(c => [
        c.id,
        c.name,
        c.email,
        c.phone,
        c.totalOrders,
        c.totalSpent.toFixed(2),
        formatDate(c.registrationDate)
    ]);
    
    let csvContent = headers.join(';') + '\n';
    rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(';') + '\n';
    });
    
    // Download CSV
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `clientes_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    showToast(`${selectedCustomers.length} cliente(s) exportado(s) com sucesso!`, 'success');
    clearCustomerSelection();
}

// Bulk email customers - copy emails to clipboard
function bulkEmailCustomers() {
    const selectedIds = getSelectedCustomerIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um cliente', 'warning');
        return;
    }
    
    console.log('📧 Getting emails for:', selectedIds);
    
    // Get selected customers emails
    const selectedCustomers = adminCustomers.filter(c => 
        selectedIds.some(id => String(c.id) === String(id))
    );
    
    const emails = selectedCustomers.map(c => c.email).filter(e => e);
    
    if (emails.length === 0) {
        showToast('Nenhum email encontrado', 'error');
        return;
    }
    
    // Copy to clipboard
    const emailList = emails.join(', ');
    navigator.clipboard.writeText(emailList).then(() => {
        showToast(`${emails.length} email(s) copiado(s) para a área de transferência!`, 'success');
    }).catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = emailList;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`${emails.length} email(s) copiado(s) para a área de transferência!`, 'success');
    });
}

// Bulk delete customers
function bulkDeleteCustomers() {
    const selectedIds = getSelectedCustomerIds();
    if (selectedIds.length === 0) {
        showToast('Selecione pelo menos um cliente', 'warning');
        return;
    }
    
    // Check if any customer has orders
    const customersWithOrders = selectedIds.filter(id => {
        const customer = adminCustomers.find(c => String(c.id) === String(id));
        if (customer) {
            return adminOrders.some(o => o.customerId === customer.id || o.customerName === customer.name);
        }
        return false;
    });
    
    if (customersWithOrders.length > 0) {
        showToast('Alguns clientes possuem pedidos vinculados. Exclua os pedidos primeiro.', 'warning');
        return;
    }
    
    openBulkDeleteModal('clientes', selectedIds);
}

// ============================================
// BULK DELETE MODAL
// ============================================
let bulkDeleteType = null;
let bulkDeleteIds = [];

function openBulkDeleteModal(type, ids) {
    bulkDeleteType = type;
    bulkDeleteIds = ids;
    
    console.log('🗑️ openBulkDeleteModal called');
    console.log('🗑️ Type:', type);
    console.log('🗑️ IDs received:', ids);
    
    const modal = document.getElementById('bulkDeleteModal');
    const countEl = document.getElementById('bulkDeleteCount');
    const itemsList = document.getElementById('bulkDeleteItemsList');
    const typeEl = document.getElementById('bulkDeleteType');
    
    // Get type label in Portuguese
    const typeLabels = {
        'produtos': 'produto(s)',
        'categorias': 'categoria(s)',
        'pedidos': 'pedido(s)',
        'clientes': 'cliente(s)'
    };
    
    if (!modal) {
        // Fallback to simple confirm if modal doesn't exist
        const confirmMessage = `Deseja excluir ${ids.length} ${typeLabels[type] || type}?\n\nEsta ação não pode ser desfeita.`;
        if (confirm(confirmMessage)) {
            executeBulkDelete();
        }
        return;
    }
    
    countEl.textContent = ids.length;
    typeEl.textContent = typeLabels[type] || type;
    
    // List items to be deleted
    let items = [];
    if (type === 'produtos') {
        items = ids.map(id => {
            // Compare as strings since UUIDs are strings
            const p = adminProducts.find(prod => String(prod.id) === String(id));
            console.log(`🔍 Looking for product ID ${id}, found:`, p ? p.nome : 'NOT FOUND');
            return p ? p.nome : `ID: ${id}`;
        });
    } else if (type === 'categorias') {
        items = ids.map(id => {
            // Compare as strings for consistency
            const c = adminCategories.find(cat => String(cat.id) === String(id));
            console.log(`🔍 Looking for category ID ${id}, found:`, c ? c.name : 'NOT FOUND');
            return c ? c.name : `ID: ${id}`;
        });
    } else if (type === 'pedidos') {
        items = ids.map(id => {
            const o = adminOrders.find(order => String(order.id) === String(id));
            console.log(`🔍 Looking for order ID ${id}, found:`, o ? `#${o.id} - ${o.customerName}` : 'NOT FOUND');
            return o ? `#${o.id} - ${o.customerName}` : `ID: ${id}`;
        });
    } else if (type === 'clientes') {
        items = ids.map(id => {
            const c = adminCustomers.find(cust => String(cust.id) === String(id));
            console.log(`🔍 Looking for customer ID ${id}, found:`, c ? c.name : 'NOT FOUND');
            return c ? `${c.name} (${c.email})` : `ID: ${id}`;
        });
    }
    
    itemsList.innerHTML = items.map(name => `<li>${escapeHtml(name)}</li>`).join('');
    
    modal.classList.add('active');
    document.body.classList.add('modal-open');
}

function closeBulkDeleteModal() {
    const modal = document.getElementById('bulkDeleteModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
    bulkDeleteType = null;
    bulkDeleteIds = [];
}

function confirmBulkDelete() {
    executeBulkDelete();
}

async function executeBulkDelete() {
    if (!bulkDeleteType || !bulkDeleteIds.length) return;
    
    const count = bulkDeleteIds.length;
    console.log('🗑️ executeBulkDelete called');
    console.log('🗑️ Type:', bulkDeleteType);
    console.log('🗑️ IDs to delete:', bulkDeleteIds);
    console.log('🗑️ IDs type check:', bulkDeleteIds.map(id => `${id} (${typeof id})`));
    
    // Check if IDs are UUIDs or numeric
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const validUuids = bulkDeleteIds.filter(id => uuidRegex.test(id));
    const numericIds = bulkDeleteIds.filter(id => !uuidRegex.test(id));
    
    console.log('🗑️ Valid UUIDs:', validUuids);
    console.log('🗑️ Numeric/Other IDs:', numericIds);
    
    // Set loading state
    const confirmBtn = document.querySelector('#bulkDeleteModal .btn-delete');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<span class="spinner-small"></span> Excluindo...';
    }
    
    try {
        if (bulkDeleteType === 'produtos') {
            // Try Supabase first for valid UUIDs
            if (validUuids.length > 0 && typeof getSupabaseClient === 'function') {
                const client = getSupabaseClient();
                if (client) {
                    console.log('🗑️ Deleting from Supabase:', validUuids);
                    const { data, error } = await client
                        .from('produtos')
                        .delete()
                        .in('id', validUuids)
                        .select();
                    
                    if (error) {
                        console.error('Supabase bulk delete error:', error);
                        console.error('Error code:', error.code);
                        console.error('Error message:', error.message);
                        throw error;
                    }
                    
                    console.log('✅ Supabase delete successful:', data);
                }
            }
            
            // Also remove from local array (handles both UUID and numeric IDs)
            adminProducts = adminProducts.filter(p => {
                const pId = String(p.id);
                return !bulkDeleteIds.some(deleteId => String(deleteId) === pId);
            });
            saveProducts();
            
            // Reset button state before closing
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = 'Excluir Todos';
            }
            
            closeBulkDeleteModal();
            showToast(`${count} produto(s) excluído(s) com sucesso!`, 'success');
            clearProductSelection();
            
            // Reload products from Supabase if available
            if (typeof loadProductsFromSupabase === 'function') {
                await loadProductsFromSupabase();
            } else {
                renderProducts();
            }
            updateDashboard();
            
        } else if (bulkDeleteType === 'categorias') {
            console.log('🗑️ Deleting categories...');
            console.log('🗑️ Category IDs:', bulkDeleteIds);
            
            // Check if IDs are UUIDs or numeric
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            const validUuids = bulkDeleteIds.filter(id => uuidRegex.test(String(id)));
            
            // Try Supabase first for categories (only for valid UUIDs)
            if (validUuids.length > 0 && typeof getSupabaseClient === 'function') {
                const client = getSupabaseClient();
                if (client) {
                    console.log('🗑️ Deleting from Supabase:', validUuids);
                    const { data, error } = await client
                        .from('categorias')
                        .delete()
                        .in('id', validUuids)
                        .select();
                    
                    if (error) {
                        console.error('Supabase bulk delete error:', error);
                        console.error('Error code:', error.code);
                        console.error('Error message:', error.message);
                        throw error;
                    }
                    console.log('✅ Supabase delete successful:', data);
                }
            }
            
            // Also remove from local array (handles both UUID and numeric IDs)
            adminCategories = adminCategories.filter(c => {
                const cId = String(c.id);
                return !bulkDeleteIds.some(deleteId => String(deleteId) === cId);
            });
            saveCategories();
            
            // Reset button state before closing
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = 'Excluir Todos';
            }
            
            closeBulkDeleteModal();
            showToast(`${count} categoria(s) excluída(s) com sucesso!`, 'success');
            clearCategorySelection();
            renderCategories();
        } else if (bulkDeleteType === 'pedidos') {
            console.log('🗑️ Deleting orders...');
            console.log('🗑️ Order IDs:', bulkDeleteIds);
            
            // Check if IDs are UUIDs or numeric
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            const validUuids = bulkDeleteIds.filter(id => uuidRegex.test(String(id)));
            
            // Try Supabase first for orders (only for valid UUIDs)
            if (validUuids.length > 0 && typeof getSupabaseClient === 'function') {
                const client = getSupabaseClient();
                if (client) {
                    console.log('🗑️ Deleting orders from Supabase:', validUuids);
                    const { data, error } = await client
                        .from('pedidos')
                        .delete()
                        .in('id', validUuids)
                        .select();
                    
                    if (error) {
                        console.error('Supabase bulk delete error:', error);
                        console.error('Error code:', error.code);
                        console.error('Error message:', error.message);
                        throw error;
                    }
                    console.log('✅ Supabase delete successful:', data);
                }
            }
            
            // Also remove from local array (handles both UUID and numeric IDs)
            adminOrders = adminOrders.filter(o => {
                const oId = String(o.id);
                return !bulkDeleteIds.some(deleteId => String(deleteId) === oId);
            });
            saveOrders();
            
            // Reset button state before closing
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = 'Excluir Todos';
            }
            
            closeBulkDeleteModal();
            showToast(`${count} pedido(s) excluído(s) com sucesso!`, 'success');
            clearOrderSelection();
            renderOrders();
            updateDashboard();
        } else if (bulkDeleteType === 'clientes') {
            console.log('🗑️ Deleting customers...');
            console.log('🗑️ Customer IDs:', bulkDeleteIds);
            
            // Check if IDs are UUIDs or numeric
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            const validUuids = bulkDeleteIds.filter(id => uuidRegex.test(String(id)));
            
            // Try Supabase first for customers (only for valid UUIDs)
            if (validUuids.length > 0 && typeof getSupabaseClient === 'function') {
                const client = getSupabaseClient();
                if (client) {
                    console.log('🗑️ Deleting customers from Supabase:', validUuids);
                    const { data, error } = await client
                        .from('clientes')
                        .delete()
                        .in('id', validUuids)
                        .select();
                    
                    if (error) {
                        console.error('Supabase bulk delete error:', error);
                        console.error('Error code:', error.code);
                        console.error('Error message:', error.message);
                        throw error;
                    }
                    console.log('✅ Supabase delete successful:', data);
                }
            }
            
            // Also remove from local array (handles both UUID and numeric IDs)
            adminCustomers = adminCustomers.filter(c => {
                const cId = String(c.id);
                return !bulkDeleteIds.some(deleteId => String(deleteId) === cId);
            });
            saveCustomers();
            
            // Reset button state before closing
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = 'Excluir Todos';
            }
            
            closeBulkDeleteModal();
            showToast(`${count} cliente(s) excluído(s) com sucesso!`, 'success');
            clearCustomerSelection();
            renderCustomers();
            updateDashboard();
        }
    } catch (error) {
        console.error('Bulk delete error:', error);
        showToast('Erro ao excluir. Tente novamente.', 'error');
    } finally {
        // Always reset button state
        const confirmBtn = document.querySelector('#bulkDeleteModal .btn-delete');
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.innerHTML = 'Excluir Todos';
        }
    }
}

// Helper function to load products from Supabase
async function loadProductsFromSupabase() {
    if (typeof getSupabaseClient !== 'function') return;
    
    const client = getSupabaseClient();
    if (!client) return;
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('Error loading products:', error);
            return;
        }
        
        if (data) {
            // Map Supabase fields to admin fields
            adminProducts = data.map(p => ({
                id: p.id,
                nome: p.nome,
                slug: p.slug,
                categoria: p.categoria,
                preco: parseFloat(p.preco) || 0,
                precoAntigo: parseFloat(p.preco_antigo) || null,
                estoque: p.estoque || 0,
                imagem: p.imagem_principal || (p.imagens && p.imagens[0]) || '',
                ativo: p.ativo !== false,
                destaque: p.destaque === true,
                avaliacao: p.avaliacoes || 5
            }));
            renderProducts();
        }
    } catch (err) {
        console.error('Error loading products from Supabase:', err);
    }
}

// Helper function to load customers from Supabase
async function loadCustomersFromSupabase() {
    if (typeof getSupabaseClient !== 'function') return;
    
    const client = getSupabaseClient();
    if (!client) return;
    
    try {
        console.log('📋 Carregando clientes do Supabase...');
        
        const { data, error } = await client
            .from('clientes')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('❌ Erro ao carregar clientes:', error);
            return;
        }
        
        if (data && data.length > 0) {
            console.log('✅ Clientes carregados do Supabase:', data.length);
            
            // Map Supabase fields to admin fields (using English names as expected by renderCustomers)
            adminCustomers = data.map(c => ({
                id: c.id,
                name: c.nome || 'Sem nome',
                email: c.email || '',
                phone: c.telefone || '',
                cpf: c.cpf || '',
                totalOrders: c.total_pedidos || 0,
                totalSpent: parseFloat(c.total_gasto) || 0,
                registrationDate: c.created_at || new Date().toISOString(),
                lastPurchase: c.ultima_compra || null,
                status: c.ativo !== false ? 'ativo' : 'inativo',
                active: c.ativo !== false,
                newsletter: c.newsletter || false
            }));
            
            // Save to localStorage as backup
            saveCustomers();
            
            // Render customers table
            renderCustomers();
            
            // Update dashboard
            updateDashboard();
            
            console.log('✅ Clientes renderizados:', adminCustomers.length);
        } else {
            console.log('ℹ️ Nenhum cliente encontrado no Supabase');
        }
    } catch (err) {
        console.error('❌ Erro ao carregar clientes do Supabase:', err);
    }
}

// Helper function to load categories from Supabase
async function loadCategoriesFromSupabase() {
    if (typeof getSupabaseClient !== 'function') return;
    
    const client = getSupabaseClient();
    if (!client) return;
    
    try {
        console.log('📋 Carregando categorias do Supabase...');
        
        const { data, error } = await client
            .from('categorias')
            .select('*')
            .order('nome', { ascending: true });
        
        if (error) {
            console.error('❌ Erro ao carregar categorias:', error);
            return;
        }
        
        if (data && data.length > 0) {
            console.log('✅ Categorias carregadas do Supabase:', data.length);
            
            // Map Supabase fields to admin fields
            adminCategories = data.map(c => ({
                id: c.id,
                name: c.nome || 'Sem nome',
                slug: c.slug || '',
                icon: c.icone || '📁',
                description: c.descricao || '',
                active: c.ativo !== false,
                parentId: c.categoria_pai_id || null
            }));
            
            // Save to localStorage as backup
            saveCategories();
            
            // Render categories table
            renderCategories();
            
            // Update category dropdowns
            populateCategoryDropdowns();
            
            console.log('✅ Categorias renderizadas:', adminCategories.length);
        } else {
            console.log('ℹ️ Nenhuma categoria encontrada no Supabase');
        }
    } catch (err) {
        console.error('❌ Erro ao carregar categorias do Supabase:', err);
    }
}

// Export bulk action functions to window
window.toggleAllProducts = toggleAllProducts;
window.onProductCheckboxChange = onProductCheckboxChange;
window.clearProductSelection = clearProductSelection;
window.bulkActivateProducts = bulkActivateProducts;
window.bulkSetFeatured = bulkSetFeatured;
window.bulkDeleteProducts = bulkDeleteProducts;
window.toggleAllCategories = toggleAllCategories;
window.onCategoryCheckboxChange = onCategoryCheckboxChange;
window.clearCategorySelection = clearCategorySelection;
window.bulkActivateCategories = bulkActivateCategories;
window.bulkDeleteCategories = bulkDeleteCategories;
window.toggleAllOrders = toggleAllOrders;
window.onOrderCheckboxChange = onOrderCheckboxChange;
window.clearOrderSelection = clearOrderSelection;
window.bulkUpdateOrderStatus = bulkUpdateOrderStatus;
window.bulkDeleteOrders = bulkDeleteOrders;
window.toggleAllCustomers = toggleAllCustomers;
window.onCustomerCheckboxChange = onCustomerCheckboxChange;
window.clearCustomerSelection = clearCustomerSelection;
window.bulkExportCustomers = bulkExportCustomers;
window.bulkEmailCustomers = bulkEmailCustomers;
window.bulkDeleteCustomers = bulkDeleteCustomers;
window.closeBulkDeleteModal = closeBulkDeleteModal;
window.confirmBulkDelete = confirmBulkDelete;

window.exportData = exportData;
window.importData = importData;
window.openAddCategoryModal = openAddCategoryModal;
window.editCategory = editCategory;
window.closeCategoryModal = closeCategoryModal;
window.confirmDeleteCategory = confirmDeleteCategory;
window.clearCategoryFilters = clearCategoryFilters;
window.addVariationRow = addVariationRow;
window.switchProductTab = switchProductTab;
window.removeMainImage = removeMainImage;
window.removeGalleryImage = removeGalleryImage;
window.updateMainImagePreview = updateMainImagePreview;
window.updateGalleryPreview = updateGalleryPreview;

// ============================================
// SUPABASE STATUS CHECK
// ============================================
function checkSupabaseStatus() {
    const warningBanner = document.getElementById('supabaseWarning');
    
    if (typeof isSupabaseConfigured === 'function' && isSupabaseConfigured()) {
        // Supabase is configured, hide warning
        if (warningBanner) warningBanner.style.display = 'none';
        console.log('✅ Supabase configurado e conectado');
    } else {
        // Supabase not configured, show warning
        if (warningBanner) warningBanner.style.display = 'flex';
        console.log('⚠️ Supabase não configurado - usando localStorage como fallback');
    }
}

function dismissSupabaseWarning() {
    const warningBanner = document.getElementById('supabaseWarning');
    if (warningBanner) warningBanner.style.display = 'none';
}

window.checkSupabaseStatus = checkSupabaseStatus;
window.dismissSupabaseWarning = dismissSupabaseWarning;
window.removeVariationRow = removeVariationRow;
window.showTempPreview = showTempPreview;
window.hideTempPreview = hideTempPreview;
window.validateImageFile = validateImageFile;
window.handleMainImageUpload = handleMainImageUpload;
window.handleGalleryImagesUpload = handleGalleryImagesUpload;
window.loadCustomersFromSupabase = loadCustomersFromSupabase;
window.loadProductsFromSupabase = loadProductsFromSupabase;
window.loadCategoriesFromSupabase = loadCategoriesFromSupabase;
window.saveCategoryToSupabase = saveCategoryToSupabase;

// ============================================
// EXPORT FUNCTIONS - Clientes e Pedidos
// ============================================

// Toggle export dropdown menu
function toggleExportDropdown(type) {
    const menuId = type === 'customers' ? 'customersExportMenu' : 'ordersExportMenu';
    const menu = document.getElementById(menuId);
    
    // Close other menus
    document.querySelectorAll('.export-menu').forEach(m => {
        if (m.id !== menuId) m.classList.remove('active');
    });
    
    menu.classList.toggle('active');
    
    // Close on click outside
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!e.target.closest('.export-dropdown')) {
                menu.classList.remove('active');
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 10);
}

// ============================================
// CUSTOMERS EXPORT
// ============================================

function exportCustomersCSV() {
    if (adminCustomers.length === 0) {
        showToast('Nenhum cliente para exportar', 'warning');
        return;
    }
    
    const headers = ['ID', 'Nome', 'Email', 'Telefone', 'CPF', 'Total Pedidos', 'Total Gasto', 'Data Cadastro', 'Status'];
    const rows = adminCustomers.map(c => [
        c.id,
        c.name || c.nome || '',
        c.email || '',
        c.phone || c.telefone || '',
        c.cpf || '',
        c.totalOrders || 0,
        (c.totalSpent || 0).toFixed(2),
        formatDateExport(c.registrationDate || c.dataCadastro),
        c.active !== false ? 'Ativo' : 'Inativo'
    ]);
    
    downloadCSV(headers, rows, 'clientes_ciclopet');
    showToast('Clientes exportados com sucesso!', 'success');
    document.getElementById('customersExportMenu').classList.remove('active');
}

function exportCustomersJSON() {
    if (adminCustomers.length === 0) {
        showToast('Nenhum cliente para exportar', 'warning');
        return;
    }
    
    const data = adminCustomers.map(c => ({
        id: c.id,
        nome: c.name || c.nome || '',
        email: c.email || '',
        telefone: c.phone || c.telefone || '',
        cpf: c.cpf || '',
        totalPedidos: c.totalOrders || 0,
        totalGasto: c.totalSpent || 0,
        dataCadastro: c.registrationDate || c.dataCadastro,
        ativo: c.active !== false
    }));
    
    downloadJSON(data, 'clientes_ciclopet');
    showToast('Clientes exportados com sucesso!', 'success');
    document.getElementById('customersExportMenu').classList.remove('active');
}

function exportCustomersNFe() {
    if (adminCustomers.length === 0) {
        showToast('Nenhum cliente para exportar', 'warning');
        return;
    }
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<clientes>\n';
    
    adminCustomers.forEach(c => {
        const cpf = (c.cpf || '').replace(/\D/g, '');
        const telefone = (c.phone || c.telefone || '').replace(/\D/g, '');
        
        xml += '  <cliente>\n';
        xml += `    <id>${escapeXML(c.id)}</id>\n`;
        xml += `    <nome>${escapeXML(c.name || c.nome || '')}</nome>\n`;
        xml += `    <email>${escapeXML(c.email || '')}</email>\n`;
        xml += `    <telefone>${escapeXML(telefone)}</telefone>\n`;
        xml += `    <cpf>${escapeXML(cpf)}</cpf>\n`;
        xml += `    <indIEDest>9</indIEDest>\n`; // 9 = Não contribuinte
        xml += '  </cliente>\n';
    });
    
    xml += '</clientes>';
    
    downloadXML(xml, 'clientes_nfe');
    showToast('Dados NFe exportados com sucesso!', 'success');
    document.getElementById('customersExportMenu').classList.remove('active');
}

// ============================================
// ORDERS EXPORT
// ============================================

function exportOrdersCSV() {
    if (adminOrders.length === 0) {
        showToast('Nenhum pedido para exportar', 'warning');
        return;
    }
    
    const headers = ['Pedido', 'Data', 'Cliente', 'Email', 'CPF', 'Produtos', 'Subtotal', 'Frete', 'Desconto', 'Total', 'Pagamento', 'Status'];
    const rows = adminOrders.map(o => [
        o.id,
        formatDateExport(o.date || o.data),
        o.customer || o.cliente || '',
        o.customerEmail || o.email || '',
        o.customerCpf || o.cpf || '',
        (o.items || o.itens || []).map(i => `${i.name || i.nome} (${i.quantity || i.qtd}x)`).join('; '),
        (o.subtotal || 0).toFixed(2),
        (o.shipping || o.frete || 0).toFixed(2),
        (o.discount || o.desconto || 0).toFixed(2),
        (o.total || 0).toFixed(2),
        o.payment || o.pagamento || '',
        o.status || ''
    ]);
    
    downloadCSV(headers, rows, 'pedidos_ciclopet');
    showToast('Pedidos exportados com sucesso!', 'success');
    document.getElementById('ordersExportMenu').classList.remove('active');
}

function exportOrdersJSON() {
    if (adminOrders.length === 0) {
        showToast('Nenhum pedido para exportar', 'warning');
        return;
    }
    
    const data = adminOrders.map(o => ({
        id: o.id,
        data: o.date || o.data,
        cliente: {
            nome: o.customer || o.cliente || '',
            email: o.customerEmail || o.email || '',
            cpf: o.customerCpf || o.cpf || '',
            telefone: o.customerPhone || o.telefone || ''
        },
        endereco: o.address || o.endereco || {},
        itens: (o.items || o.itens || []).map(i => ({
            nome: i.name || i.nome,
            quantidade: i.quantity || i.qtd || 1,
            precoUnitario: i.price || i.preco || 0,
            total: (i.price || i.preco || 0) * (i.quantity || i.qtd || 1)
        })),
        subtotal: o.subtotal || 0,
        frete: o.shipping || o.frete || 0,
        desconto: o.discount || o.desconto || 0,
        total: o.total || 0,
        formaPagamento: o.payment || o.pagamento || '',
        status: o.status || ''
    }));
    
    downloadJSON(data, 'pedidos_ciclopet');
    showToast('Pedidos exportados com sucesso!', 'success');
    document.getElementById('ordersExportMenu').classList.remove('active');
}

function exportOrdersNFe() {
    if (adminOrders.length === 0) {
        showToast('Nenhum pedido para exportar', 'warning');
        return;
    }
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<pedidos>\n';
    
    adminOrders.forEach(o => {
        const cpf = (o.customerCpf || o.cpf || '').replace(/\D/g, '');
        const telefone = (o.customerPhone || o.telefone || '').replace(/\D/g, '');
        
        xml += '  <pedido>\n';
        xml += `    <numero>${escapeXML(o.id)}</numero>\n`;
        xml += `    <data>${formatDateExport(o.date || o.data)}</data>\n`;
        xml += '    <destinatario>\n';
        xml += `      <nome>${escapeXML(o.customer || o.cliente || '')}</nome>\n`;
        xml += `      <cpf>${escapeXML(cpf)}</cpf>\n`;
        xml += `      <email>${escapeXML(o.customerEmail || o.email || '')}</email>\n`;
        xml += `      <telefone>${escapeXML(telefone)}</telefone>\n`;
        xml += `      <indIEDest>9</indIEDest>\n`;
        
        if (o.address || o.endereco) {
            const addr = o.address || o.endereco;
            xml += '      <endereco>\n';
            xml += `        <logradouro>${escapeXML(addr.street || addr.rua || '')}</logradouro>\n`;
            xml += `        <numero>${escapeXML(addr.number || addr.numero || '')}</numero>\n`;
            xml += `        <complemento>${escapeXML(addr.complement || addr.complemento || '')}</complemento>\n`;
            xml += `        <bairro>${escapeXML(addr.neighborhood || addr.bairro || '')}</bairro>\n`;
            xml += `        <cidade>${escapeXML(addr.city || addr.cidade || '')}</cidade>\n`;
            xml += `        <uf>${escapeXML(addr.state || addr.uf || '')}</uf>\n`;
            xml += `        <cep>${escapeXML((addr.zipCode || addr.cep || '').replace(/\D/g, ''))}</cep>\n`;
            xml += '      </endereco>\n';
        }
        xml += '    </destinatario>\n';
        
        xml += '    <itens>\n';
        (o.items || o.itens || []).forEach((item, idx) => {
            xml += '      <item>\n';
            xml += `        <numero>${idx + 1}</numero>\n`;
            xml += `        <descricao>${escapeXML(item.name || item.nome || '')}</descricao>\n`;
            xml += `        <quantidade>${item.quantity || item.qtd || 1}</quantidade>\n`;
            xml += `        <valorUnitario>${(item.price || item.preco || 0).toFixed(2)}</valorUnitario>\n`;
            xml += `        <valorTotal>${((item.price || item.preco || 0) * (item.quantity || item.qtd || 1)).toFixed(2)}</valorTotal>\n`;
            xml += '      </item>\n';
        });
        xml += '    </itens>\n';
        
        xml += '    <totais>\n';
        xml += `      <subtotal>${(o.subtotal || 0).toFixed(2)}</subtotal>\n`;
        xml += `      <frete>${(o.shipping || o.frete || 0).toFixed(2)}</frete>\n`;
        xml += `      <desconto>${(o.discount || o.desconto || 0).toFixed(2)}</desconto>\n`;
        xml += `      <total>${(o.total || 0).toFixed(2)}</total>\n`;
        xml += '    </totais>\n';
        
        xml += `    <formaPagamento>${escapeXML(o.payment || o.pagamento || '')}</formaPagamento>\n`;
        xml += `    <status>${escapeXML(o.status || '')}</status>\n`;
        xml += '  </pedido>\n';
    });
    
    xml += '</pedidos>';
    
    downloadXML(xml, 'pedidos_nfe');
    showToast('Dados NFe exportados com sucesso!', 'success');
    document.getElementById('ordersExportMenu').classList.remove('active');
}

// ============================================
// EXPORT HELPERS
// ============================================

function downloadCSV(headers, rows, filename) {
    const csvContent = [
        headers.join(';'),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    ].join('\n');
    
    // Add BOM for Excel UTF-8 compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `${filename}_${formatFilenameDate()}.csv`);
}

function downloadJSON(data, filename) {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    downloadBlob(blob, `${filename}_${formatFilenameDate()}.json`);
}

function downloadXML(xml, filename) {
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    downloadBlob(blob, `${filename}_${formatFilenameDate()}.xml`);
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function formatDateExport(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toISOString().split('T')[0];
}

function formatFilenameDate() {
    const now = new Date();
    return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
}

function escapeXML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

// Export functions to window
window.toggleExportDropdown = toggleExportDropdown;
window.exportCustomersCSV = exportCustomersCSV;
window.exportCustomersJSON = exportCustomersJSON;
window.exportCustomersNFe = exportCustomersNFe;
window.exportOrdersCSV = exportOrdersCSV;
window.exportOrdersJSON = exportOrdersJSON;
window.exportOrdersNFe = exportOrdersNFe;
// ============================================
// STORE CONFIGURATION MANAGEMENT
// ============================================

// Default store configuration
const defaultStoreConfig = {
    nome_loja: 'CicloPet',
    slogan: 'Tudo para seu Pet com Amor',
    logo_url: '',
    favicon_url: '',
    banner_principal_url: '',
    banner_secundario_url: '',
    cor_primaria: '#4CAF50',
    cor_secundaria: '#2196F3',
    cor_texto: '#333333',
    cor_fundo: '#FFFFFF',
    email_contato: '',
    telefone_contato: '',
    endereco: '',
    instagram_url: '',
    facebook_url: '',
    whatsapp_url: '',
    youtube_url: '',
    descricao_meta: '',
    palavras_chave_meta: ''
};

// Current store configuration
let currentStoreConfig = { ...defaultStoreConfig };

// Load store configuration from Supabase
async function loadStoreConfig() {
    try {
        console.log('📥 Loading store configuration...');
        
        // Try Supabase first
        const { data, error } = await supabase
            .from('configuracoes_loja')
            .select('*')
            .limit(1)
            .single();
        
        if (error) {
            console.warn('⚠️ Supabase config error, trying localStorage:', error.message);
            // Fallback to localStorage
            const localConfig = localStorage.getItem('storeConfig');
            if (localConfig) {
                currentStoreConfig = { ...defaultStoreConfig, ...JSON.parse(localConfig) };
            }
        } else if (data) {
            currentStoreConfig = { ...defaultStoreConfig, ...data };
            // Save to localStorage as backup
            localStorage.setItem('storeConfig', JSON.stringify(currentStoreConfig));
        }
        
        populateStoreConfigForm();
        console.log('✅ Store configuration loaded:', currentStoreConfig);
        
    } catch (error) {
        console.error('❌ Error loading store config:', error);
        // Try localStorage fallback
        const localConfig = localStorage.getItem('storeConfig');
        if (localConfig) {
            currentStoreConfig = { ...defaultStoreConfig, ...JSON.parse(localConfig) };
            populateStoreConfigForm();
        }
    }
}

// Populate form with current configuration
function populateStoreConfigForm() {
    // Basic info
    const nameInput = document.getElementById('storeNome');
    if (nameInput) nameInput.value = currentStoreConfig.nome_loja || '';
    
    const sloganInput = document.getElementById('storeSlogan');
    if (sloganInput) sloganInput.value = currentStoreConfig.slogan || '';
    
    const descInput = document.getElementById('storeDescricao');
    if (descInput) descInput.value = currentStoreConfig.descricao_meta || '';
    
    const keywordsInput = document.getElementById('storePalavrasChave');
    if (keywordsInput) keywordsInput.value = currentStoreConfig.palavras_chave_meta || '';
    
    // Colors
    setColorInput('storePrimaryColor', 'storePrimaryColorHex', currentStoreConfig.cor_primaria);
    setColorInput('storeSecondaryColor', 'storeSecondaryColorHex', currentStoreConfig.cor_secundaria);
    setColorInput('storeTextColor', 'storeTextColorHex', currentStoreConfig.cor_texto);
    setColorInput('storeBackgroundColor', 'storeBackgroundColorHex', currentStoreConfig.cor_fundo);
    
    // Contact
    const emailInput = document.getElementById('storeEmail');
    if (emailInput) emailInput.value = currentStoreConfig.email_contato || '';
    
    const phoneInput = document.getElementById('storeTelefone');
    if (phoneInput) phoneInput.value = currentStoreConfig.telefone_contato || '';
    
    const addressInput = document.getElementById('storeEndereco');
    if (addressInput) addressInput.value = currentStoreConfig.endereco || '';
    
    // Social
    const igInput = document.getElementById('storeInstagram');
    if (igInput) igInput.value = currentStoreConfig.instagram_url || '';
    
    const fbInput = document.getElementById('storeFacebook');
    if (fbInput) fbInput.value = currentStoreConfig.facebook_url || '';
    
    const waInput = document.getElementById('storeWhatsapp');
    if (waInput) waInput.value = currentStoreConfig.whatsapp_url || '';
    
    const ytInput = document.getElementById('storeYoutube');
    if (ytInput) ytInput.value = currentStoreConfig.youtube_url || '';
    
    // Image previews
    if (currentStoreConfig.logo_url) showImagePreview('logo', currentStoreConfig.logo_url);
    if (currentStoreConfig.favicon_url) showImagePreview('favicon', currentStoreConfig.favicon_url);
    if (currentStoreConfig.banner_principal_url) showImagePreview('bannerPrincipal', currentStoreConfig.banner_principal_url);
    if (currentStoreConfig.banner_secundario_url) showImagePreview('bannerSecundario', currentStoreConfig.banner_secundario_url);
    
    // Update color preview
    updateColorPreview();
}

// Set color input and hex field
function setColorInput(colorId, hexId, value) {
    const colorInput = document.getElementById(colorId);
    const hexInput = document.getElementById(hexId);
    if (colorInput) colorInput.value = value || '#000000';
    if (hexInput) hexInput.value = value || '#000000';
}

// Show image preview
function showImagePreview(type, url) {
    const previewImg = document.getElementById(`${type}PreviewImg`);
    const placeholder = document.getElementById(`${type}Placeholder`);
    const removeBtn = document.getElementById(`${type}RemoveBtn`);
    
    if (previewImg && url) {
        previewImg.src = url;
        previewImg.style.display = 'block';
        if (placeholder) placeholder.style.display = 'none';
        if (removeBtn) removeBtn.style.display = 'inline-flex';
    }
}

// Preview config image before upload
function previewConfigImage(type) {
    const input = document.getElementById(`${type}Input`);
    const previewImg = document.getElementById(`${type}PreviewImg`);
    const placeholder = document.getElementById(`${type}Placeholder`);
    const removeBtn = document.getElementById(`${type}RemoveBtn`);
    
    if (!input || !input.files || !input.files[0]) return;
    
    const file = input.files[0];
    
    // Validate file size (max 5MB)
    const maxSize = type.includes('banner') ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxSize) {
        showToast(`Arquivo muito grande. Máximo: ${maxSize / 1024 / 1024}MB`, 'error');
        input.value = '';
        return;
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Por favor, selecione uma imagem válida', 'error');
        input.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        if (previewImg) {
            previewImg.src = e.target.result;
            previewImg.style.display = 'block';
        }
        if (placeholder) placeholder.style.display = 'none';
        if (removeBtn) removeBtn.style.display = 'inline-flex';
    };
    reader.readAsDataURL(file);
}

// Remove config image
function removeConfigImage(type) {
    const input = document.getElementById(`${type}Input`);
    const previewImg = document.getElementById(`${type}PreviewImg`);
    const placeholder = document.getElementById(`${type}Placeholder`);
    const removeBtn = document.getElementById(`${type}RemoveBtn`);
    
    if (input) input.value = '';
    if (previewImg) {
        previewImg.src = '';
        previewImg.style.display = 'none';
    }
    if (placeholder) placeholder.style.display = 'flex';
    if (removeBtn) removeBtn.style.display = 'none';
    
    // Mark for removal on save
    const fieldMap = {
        'logo': 'logo_url',
        'favicon': 'favicon_url',
        'bannerPrincipal': 'banner_principal_url',
        'bannerSecundario': 'banner_secundario_url'
    };
    
    if (fieldMap[type]) {
        currentStoreConfig[fieldMap[type]] = '';
    }
}

// Upload image to Supabase storage
async function uploadConfigImage(file, type) {
    try {
        const bucket = 'configuracoes';
        const fileName = `${type}_${Date.now()}.${file.name.split('.').pop()}`;
        
        console.log(`📤 Uploading ${type} image:`, fileName);
        
        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: true
            });
        
        if (error) {
            console.error(`❌ Error uploading ${type}:`, error);
            throw error;
        }
        
        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(fileName);
        
        console.log(`✅ ${type} uploaded:`, publicUrl);
        return publicUrl;
        
    } catch (error) {
        console.error(`❌ Failed to upload ${type}:`, error);
        // Return data URL as fallback for localStorage
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
        });
    }
}

// Save store configuration
async function saveStoreConfig(event) {
    if (event) event.preventDefault();
    
    try {
        showToast('Salvando configurações...', 'info');
        
        // Gather form data
        const configData = {
            nome_loja: document.getElementById('storeNome')?.value || defaultStoreConfig.nome_loja,
            slogan: document.getElementById('storeSlogan')?.value || '',
            descricao_meta: document.getElementById('storeDescricao')?.value || '',
            palavras_chave_meta: document.getElementById('storePalavrasChave')?.value || '',
            cor_primaria: document.getElementById('storePrimaryColor')?.value || defaultStoreConfig.cor_primaria,
            cor_secundaria: document.getElementById('storeSecondaryColor')?.value || defaultStoreConfig.cor_secundaria,
            cor_texto: document.getElementById('storeTextColor')?.value || defaultStoreConfig.cor_texto,
            cor_fundo: document.getElementById('storeBackgroundColor')?.value || defaultStoreConfig.cor_fundo,
            email_contato: document.getElementById('storeEmail')?.value || '',
            telefone_contato: document.getElementById('storeTelefone')?.value || '',
            endereco: document.getElementById('storeEndereco')?.value || '',
            instagram_url: document.getElementById('storeInstagram')?.value || '',
            facebook_url: document.getElementById('storeFacebook')?.value || '',
            whatsapp_url: document.getElementById('storeWhatsapp')?.value || '',
            youtube_url: document.getElementById('storeYoutube')?.value || '',
            updated_at: new Date().toISOString()
        };
        
        // Handle image uploads
        const imageTypes = [
            { type: 'logo', field: 'logo_url' },
            { type: 'favicon', field: 'favicon_url' },
            { type: 'bannerPrincipal', field: 'banner_principal_url' },
            { type: 'bannerSecundario', field: 'banner_secundario_url' }
        ];
        
        for (const { type, field } of imageTypes) {
            const input = document.getElementById(`${type}Input`);
            if (input && input.files && input.files[0]) {
                configData[field] = await uploadConfigImage(input.files[0], type);
            } else if (currentStoreConfig[field]) {
                configData[field] = currentStoreConfig[field];
            }
        }
        
        console.log('💾 Saving store config:', configData);
        
        // Try to save to Supabase
        let savedToSupabase = false;
        try {
            // Check if config exists
            const { data: existing } = await supabase
                .from('configuracoes_loja')
                .select('id')
                .limit(1)
                .single();
            
            if (existing) {
                // Update existing
                const { error } = await supabase
                    .from('configuracoes_loja')
                    .update(configData)
                    .eq('id', existing.id);
                
                if (error) throw error;
            } else {
                // Insert new
                const { error } = await supabase
                    .from('configuracoes_loja')
                    .insert([configData]);
                
                if (error) throw error;
            }
            
            savedToSupabase = true;
            console.log('✅ Config saved to Supabase');
            
        } catch (supabaseError) {
            console.warn('⚠️ Could not save to Supabase:', supabaseError);
        }
        
        // Always save to localStorage as backup
        currentStoreConfig = { ...currentStoreConfig, ...configData };
        localStorage.setItem('storeConfig', JSON.stringify(currentStoreConfig));
        console.log('✅ Config saved to localStorage');
        
        showToast('Configurações da loja salvas com sucesso!', 'success');
        
        // Clear file inputs after successful save
        imageTypes.forEach(({ type }) => {
            const input = document.getElementById(`${type}Input`);
            if (input) input.value = '';
        });
        
    } catch (error) {
        console.error('❌ Error saving store config:', error);
        showToast('Erro ao salvar configurações: ' + error.message, 'error');
    }
}

// Reset store configuration to defaults
function resetStoreConfig() {
    if (!confirm('Tem certeza que deseja restaurar as configurações padrão? Todas as personalizações serão perdidas.')) {
        return;
    }
    
    currentStoreConfig = { ...defaultStoreConfig };
    populateStoreConfigForm();
    
    // Clear image previews
    ['logo', 'favicon', 'bannerPrincipal', 'bannerSecundario'].forEach(type => {
        removeConfigImage(type);
    });
    
    showToast('Configurações restauradas para o padrão', 'info');
}

// Update color preview box
function updateColorPreview() {
    const previewBox = document.getElementById('colorPreviewBox');
    if (!previewBox) return;
    
    const content = previewBox.querySelector('.color-preview-content');
    const primaryBtn = previewBox.querySelector('.preview-btn-primary');
    const secondaryBtn = previewBox.querySelector('.preview-btn-secondary');
    const text = previewBox.querySelector('.preview-text');
    
    const primaryColor = document.getElementById('storePrimaryColor')?.value || '#4CAF50';
    const secondaryColor = document.getElementById('storeSecondaryColor')?.value || '#2196F3';
    const textColor = document.getElementById('storeTextColor')?.value || '#333333';
    const bgColor = document.getElementById('storeBackgroundColor')?.value || '#FFFFFF';
    
    if (content) content.style.backgroundColor = bgColor;
    if (primaryBtn) primaryBtn.style.backgroundColor = primaryColor;
    if (secondaryBtn) secondaryBtn.style.backgroundColor = secondaryColor;
    if (text) text.style.color = textColor;
}

// Sync color picker with hex input
function syncColorWithHex(colorInputId, hexInputId) {
    const colorInput = document.getElementById(colorInputId);
    const hexInput = document.getElementById(hexInputId);
    
    if (colorInput && hexInput) {
        colorInput.addEventListener('input', () => {
            hexInput.value = colorInput.value.toUpperCase();
            updateColorPreview();
        });
        
        hexInput.addEventListener('input', () => {
            let value = hexInput.value;
            if (!value.startsWith('#')) value = '#' + value;
            if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                colorInput.value = value;
                updateColorPreview();
            }
        });
    }
}

// Initialize store config form
function initStoreConfigForm() {
    // Set up form submit handler
    const form = document.getElementById('storeConfigForm');
    if (form) {
        form.addEventListener('submit', saveStoreConfig);
    }
    
    // Sync color pickers with hex inputs
    syncColorWithHex('storePrimaryColor', 'storePrimaryColorHex');
    syncColorWithHex('storeSecondaryColor', 'storeSecondaryColorHex');
    syncColorWithHex('storeTextColor', 'storeTextColorHex');
    syncColorWithHex('storeBackgroundColor', 'storeBackgroundColorHex');
    
    // Set up drag and drop for upload areas
    const uploadAreas = document.querySelectorAll('.upload-area');
    uploadAreas.forEach(area => {
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            area.classList.add('drag-over');
        });
        
        area.addEventListener('dragleave', () => {
            area.classList.remove('drag-over');
        });
        
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.classList.remove('drag-over');
            
            const input = area.querySelector('input[type="file"]');
            if (input && e.dataTransfer.files.length > 0) {
                input.files = e.dataTransfer.files;
                input.dispatchEvent(new Event('change'));
            }
        });
    });
    
    // Load configuration
    loadStoreConfig();
}

// Export store config functions
window.previewConfigImage = previewConfigImage;
window.removeConfigImage = removeConfigImage;
window.saveStoreConfig = saveStoreConfig;
window.resetStoreConfig = resetStoreConfig;
window.loadStoreConfig = loadStoreConfig;
window.initStoreConfigForm = initStoreConfigForm;