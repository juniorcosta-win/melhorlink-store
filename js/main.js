// ============================================
// CicloPet - E-commerce Pet Shop
// JavaScript Main File
// ============================================

// Import products database (for ES modules environment)
// Note: For non-module scripts, produtos will be loaded via separate script tag

// ============================================
// Apply Store Configuration (Theme Colors)
// ============================================
(function applyStoreConfig() {
    try {
        const config = JSON.parse(localStorage.getItem('ciclopet_config') || '{}');
        
        if (config.primaryColor) {
            const root = document.documentElement;
            
            // Apply primary color
            root.style.setProperty('--color-primary', config.primaryColor);
            
            // Calculate and apply darker/lighter variants
            const darkerColor = adjustColor(config.primaryColor, -20);
            const lighterColor = adjustColor(config.primaryColor, 30);
            
            root.style.setProperty('--color-primary-dark', darkerColor);
            root.style.setProperty('--color-primary-light', lighterColor);
            
            // Also update success color if it matches default primary
            root.style.setProperty('--color-success', config.primaryColor);
            
            console.log('🎨 Cor principal aplicada:', config.primaryColor);
        }
        
        // Apply store name to title if configured
        if (config.storeName) {
            const titleElements = document.querySelectorAll('.logo-text');
            titleElements.forEach(el => el.textContent = config.storeName);
        }
        
    } catch (e) {
        console.log('ℹ️ Usando cores padrão');
    }
    
    // Helper function to adjust color brightness
    function adjustColor(hex, percent) {
        // Remove # if present
        hex = hex.replace('#', '');
        
        // Convert to RGB
        let r = parseInt(hex.substring(0, 2), 16);
        let g = parseInt(hex.substring(2, 4), 16);
        let b = parseInt(hex.substring(4, 6), 16);
        
        // Adjust brightness
        r = Math.min(255, Math.max(0, r + (r * percent / 100)));
        g = Math.min(255, Math.max(0, g + (g * percent / 100)));
        b = Math.min(255, Math.max(0, b + (b * percent / 100)));
        
        // Convert back to hex
        const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
})();

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ============================================
// Product Rendering System
// ============================================

class ProductRenderer {
    constructor() {
        this.productsGrid = null;
        this.produtos = [];
    }
    
    /**
     * Initialize the product renderer
     */
    init(produtos) {
        this.produtos = produtos || [];
        this.productsGrid = document.getElementById('productsGrid');
        
        console.log('🔄 ProductRenderer.init() called');
        console.log('📦 Produtos received:', this.produtos.length);
        console.log('📍 Products grid found:', !!this.productsGrid);
        
        if (!this.productsGrid) {
            console.warn('❌ Products grid container (#productsGrid) not found');
            return;
        }
        
        if (this.produtos.length === 0) {
            console.warn('❌ No products to render');
            this.productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">Nenhum produto encontrado</p>';
            return;
        }
        
        // Get featured products (top rated)
        let featuredProducts;
        
        if (typeof window.getProdutosDestaque === 'function') {
            featuredProducts = window.getProdutosDestaque(8);
            console.log('✅ Using getProdutosDestaque():', featuredProducts.length, 'products');
        } else if (typeof getProdutosDestaque === 'function') {
            featuredProducts = getProdutosDestaque(8);
            console.log('✅ Using global getProdutosDestaque():', featuredProducts.length, 'products');
        } else {
            // Fallback: sort by rating and get top 8
            featuredProducts = [...this.produtos]
                .sort((a, b) => (b.avaliacoes || 0) - (a.avaliacoes || 0))
                .slice(0, 8);
            console.log('⚠️ getProdutosDestaque not found, using fallback:', featuredProducts.length, 'products');
        }
        
        if (featuredProducts.length > 0) {
            this.renderProducts(featuredProducts, 8);
            console.log(`✅ Rendered ${featuredProducts.length} featured products dynamically`);
        } else {
            console.warn('❌ No featured products to display');
            this.productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">Nenhum produto em destaque</p>';
        }
    }
    
    /**
     * Calculate discount percentage
     */
    calcularDesconto(preco, precoAntigo) {
        if (!precoAntigo || precoAntigo <= preco) return 0;
        return Math.round(((precoAntigo - preco) / precoAntigo) * 100);
    }
    
    /**
     * Format price to Brazilian Real
     */
    formatPrice(value) {
        return value.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
    
    /**
     * Generate star rating HTML
     */
    generateStarsHTML(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let starsHTML = '';
        
        // Full stars
        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<span class="star filled">★</span>';
        }
        
        // Half star
        if (hasHalfStar) {
            starsHTML += '<span class="star half">★</span>';
        }
        
        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<span class="star">★</span>';
        }
        
        return starsHTML;
    }
    
    /**
     * Calculate installment value
     */
    calcularParcela(preco, numParcelas = 3) {
        return (preco / numParcelas).toFixed(2).replace('.', ',');
    }
    
    /**
     * Generate HTML for a single product card
     */
    generateProductCardHTML(produto, index) {
        const desconto = this.calcularDesconto(produto.preco, produto.precoAntigo);
        const starsHTML = this.generateStarsHTML(produto.avaliacoes);
        const parcela = this.calcularParcela(produto.preco);
        const delay = ((index % 4) + 1) * 100; // Stagger animation
        
        // Determine link path based on current page location
        const isInPages = window.location.pathname.includes('/pages/');
        const productLink = isInPages ? `produto.html?id=${produto.id}` : `pages/produto.html?id=${produto.id}`;
        
        return `
            <article class="product-card" data-produto-id="${produto.id}" data-aos="fade-up" data-aos-delay="${delay}">
                <a href="${productLink}" class="product-image-wrapper">
                    ${desconto > 0 ? `<span class="discount-badge">-${desconto}%</span>` : ''}
                    <div class="product-image">
                        <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
                    </div>
                </a>
                <div class="product-content">
                    <h3 class="product-name"><a href="${productLink}">${produto.nome}</a></h3>
                    <div class="product-rating">
                        <div class="stars">
                            ${starsHTML}
                        </div>
                        <span class="rating-count">(${produto.numAvaliacoes})</span>
                    </div>
                    <div class="product-pricing">
                        <div class="price-wrapper">
                            ${produto.precoAntigo ? `<span class="price-old">R$ ${this.formatPrice(produto.precoAntigo)}</span>` : ''}
                            <span class="price-current">R$ ${this.formatPrice(produto.preco)}</span>
                        </div>
                        <span class="installment">ou 3x de R$ ${parcela}</span>
                    </div>
                    <button class="btn-add-cart" data-product-id="${produto.id}">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                        <span>Adicionar ao Carrinho</span>
                    </button>
                </div>
            </article>
        `;
    }
    
    /**
     * Render all products to the grid
     */
    renderProducts(products = null, limit = 8) {
        const productsToRender = products || this.produtos;
        
        if (!this.productsGrid) {
            console.warn('Products grid container not found');
            return;
        }
        
        // Clear existing content
        this.productsGrid.innerHTML = '';
        
        // Render products (limit to specified number for homepage)
        const displayProducts = productsToRender.slice(0, limit);
        
        displayProducts.forEach((produto, index) => {
            this.productsGrid.innerHTML += this.generateProductCardHTML(produto, index);
        });
        
        // Re-initialize cart buttons after rendering
        this.initCartButtons();
        
        // Trigger AOS refresh for new elements
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }
    
    /**
     * Initialize add to cart buttons for dynamically generated products
     */
    initCartButtons() {
        const addToCartButtons = this.productsGrid.querySelectorAll('.btn-add-cart');
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productCard = button.closest('.product-card');
                if (!productCard) return;
                
                const productId = button.dataset.productId;
                const produto = this.produtos.find(p => p.id == productId);
                
                if (produto) {
                    // Create product object for cart
                    const product = {
                        id: produto.id,
                        name: produto.nome,
                        price: produto.preco,
                        originalPrice: produto.precoAntigo || null,
                        image: produto.imagem,
                        quantity: 1
                    };
                    
                    // Add loading state
                    const originalHTML = button.innerHTML;
                    button.classList.add('loading');
                    button.innerHTML = '<span class="loading-spinner"></span> Adicionando...';
                    button.disabled = true;
                    
                    // Add to cart
                    setTimeout(() => {
                        // Use global cart instance
                        if (typeof cart !== 'undefined') {
                            cart.addItem(product);
                        } else {
                            // Fallback to localStorage directly
                            this.addToLocalStorage(product);
                        }
                        
                        button.classList.remove('loading');
                        button.innerHTML = `
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            <span>Adicionado!</span>
                        `;
                        button.style.background = '#2e7d32';
                        
                        // Show notification
                        if (typeof toast !== 'undefined') {
                            toast.success(`${produto.nome} adicionado ao carrinho!`);
                        }
                        
                        setTimeout(() => {
                            button.innerHTML = originalHTML;
                            button.style.background = '';
                            button.disabled = false;
                        }, 1500);
                    }, 400);
                }
            });
        });
    }
    
    /**
     * Fallback method to add to localStorage
     */
    addToLocalStorage(product) {
        const CART_KEY = 'ciclopet_cart';
        
        try {
            let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            
            const existingIndex = cart.findIndex(item => item.id == product.id);
            
            if (existingIndex > -1) {
                cart[existingIndex].quantity += product.quantity;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    originalPrice: product.originalPrice,
                    image: product.image,
                    quantity: product.quantity
                });
            }
            
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            
            // Update cart badge
            this.updateCartBadge(cart);
            
            console.log('🛒 Produto adicionado ao carrinho:', product);
        } catch (e) {
            console.error('Erro ao salvar no carrinho:', e);
        }
    }
    
    /**
     * Update cart badge count
     */
    updateCartBadge(cartItems) {
        const badges = document.querySelectorAll('.cart-badge');
        const totalCount = cartItems.reduce((count, item) => count + (item.quantity || 1), 0);
        
        badges.forEach(badge => {
            badge.textContent = totalCount;
            badge.style.display = totalCount > 0 ? 'flex' : 'none';
            
            // Animate
            badge.classList.remove('bump');
            void badge.offsetWidth;
            badge.classList.add('bump');
        });
    }
    
    /**
     * Filter products by category
     */
    filterByCategory(categoria) {
        const filtered = this.produtos.filter(p => p.categoria === categoria);
        this.renderProducts(filtered, filtered.length);
    }
    
    /**
     * Search products
     */
    searchProducts(termo) {
        const termoLower = termo.toLowerCase();
        const filtered = this.produtos.filter(p => 
            p.nome.toLowerCase().includes(termoLower) ||
            p.descricao.toLowerCase().includes(termoLower) ||
            p.categoria.toLowerCase().includes(termoLower)
        );
        this.renderProducts(filtered, filtered.length);
    }
}

// Global product renderer instance
let productRenderer;

// ============================================
// Toast Notification System
// ============================================

class ToastNotification {
    constructor() {
        this.container = null;
        this.queue = [];
        this.maxToasts = 5;
        this.init();
    }
    
    init() {
        // Create container if not exists
        if (!$('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            this.container.setAttribute('aria-live', 'polite');
            this.container.setAttribute('aria-atomic', 'true');
            document.body.appendChild(this.container);
        } else {
            this.container = $('.toast-container');
        }
    }
    
    show(options = {}) {
        const {
            title = '',
            message = '',
            type = 'info',
            duration = 4000,
            showProgress = true,
            closable = true
        } = options;
        
        // Limit number of toasts
        const currentToasts = this.container.querySelectorAll('.toast');
        if (currentToasts.length >= this.maxToasts) {
            this.remove(currentToasts[0]);
        }
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            ${closable ? `
                <button class="toast-close" aria-label="Fechar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"></path>
                    </svg>
                </button>
            ` : ''}
            ${showProgress ? `
                <div class="toast-progress">
                    <div class="toast-progress-bar" style="width: 100%"></div>
                </div>
            ` : ''}
        `;
        
        this.container.appendChild(toast);
        
        // Close button
        if (closable) {
            toast.querySelector('.toast-close').addEventListener('click', () => {
                this.remove(toast);
            });
        }
        
        // Progress bar animation
        if (showProgress && duration > 0) {
            const progressBar = toast.querySelector('.toast-progress-bar');
            progressBar.style.transitionDuration = `${duration}ms`;
            requestAnimationFrame(() => {
                progressBar.style.width = '0%';
            });
        }
        
        // Auto remove
        if (duration > 0) {
            setTimeout(() => {
                this.remove(toast);
            }, duration);
        }
        
        return toast;
    }
    
    remove(toast) {
        if (!toast || !toast.parentNode) return;
        
        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
    
    success(message, title = 'Sucesso!') {
        return this.show({ title, message, type: 'success' });
    }
    
    error(message, title = 'Erro!') {
        return this.show({ title, message, type: 'error' });
    }
    
    warning(message, title = 'Atenção!') {
        return this.show({ title, message, type: 'warning' });
    }
    
    info(message, title = '') {
        return this.show({ title, message, type: 'info' });
    }
}

// Global toast instance
const toast = new ToastNotification();

// ============================================
// Scroll Reveal Animation (AOS-like)
// ============================================

class ScrollReveal {
    constructor(options = {}) {
        this.options = {
            threshold: options.threshold || 0.1,
            rootMargin: options.rootMargin || '0px 0px -50px 0px',
            once: options.once !== false
        };
        this.observer = null;
        this.init();
    }
    
    init() {
        if (!('IntersectionObserver' in window)) {
            // Fallback: show all elements
            $$('[data-aos]').forEach(el => el.classList.add('aos-animate'));
            return;
        }
        
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-animate');
                    
                    if (this.options.once) {
                        this.observer.unobserve(entry.target);
                    }
                } else if (!this.options.once) {
                    entry.target.classList.remove('aos-animate');
                }
            });
        }, {
            threshold: this.options.threshold,
            rootMargin: this.options.rootMargin
        });
        
        // Observe all elements with data-aos
        this.refresh();
    }
    
    refresh() {
        $$('[data-aos]').forEach(el => {
            this.observer.observe(el);
        });
    }
}

// ============================================
// Loading Skeleton Manager
// ============================================

class SkeletonLoader {
    static createProductCard() {
        return `
            <div class="skeleton-product-card">
                <div class="skeleton-image"></div>
                <div class="skeleton-text skeleton-title"></div>
                <div class="skeleton-text skeleton-short"></div>
                <div class="skeleton-text skeleton-price"></div>
                <div class="skeleton-button"></div>
            </div>
        `;
    }
    
    static createProductGrid(count = 8) {
        return `
            <div class="skeleton-grid">
                ${Array(count).fill(this.createProductCard()).join('')}
            </div>
        `;
    }
    
    static show(container, type = 'products', count = 8) {
        const element = typeof container === 'string' ? $(container) : container;
        if (!element) return;
        
        element.dataset.originalContent = element.innerHTML;
        
        switch (type) {
            case 'products':
                element.innerHTML = this.createProductGrid(count);
                break;
            default:
                element.innerHTML = this.createProductGrid(count);
        }
    }
    
    static hide(container) {
        const element = typeof container === 'string' ? $(container) : container;
        if (!element || !element.dataset.originalContent) return;
        
        element.innerHTML = element.dataset.originalContent;
        delete element.dataset.originalContent;
    }
}

// ============================================
// Header - Sticky & Scroll Effects
// ============================================

const mainHeader = $('#mainHeader');
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Add scrolled class when page is scrolled (only if header exists)
    if (mainHeader) {
        if (scrollTop > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    }
    
    lastScrollTop = scrollTop;
});

// ============================================
// Mobile Menu Toggle
// ============================================

const menuToggle = $('#menuToggle');
const mobileNav = $('#mobileNav');
const mobileNavOverlay = $('#mobileNavOverlay');
const mobileNavClose = $('#mobileNavClose');

const openMobileMenu = () => {
    if (mobileNav) mobileNav.classList.add('active');
    if (mobileNavOverlay) mobileNavOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
};

const closeMobileMenu = () => {
    if (mobileNav) mobileNav.classList.remove('active');
    if (mobileNavOverlay) mobileNavOverlay.classList.remove('active');
    if (menuToggle) menuToggle.classList.remove('active');
    document.body.style.overflow = '';
};

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        if (menuToggle.classList.contains('active')) {
            openMobileMenu();
        } else {
            closeMobileMenu();
        }
    });
}

if (mobileNavClose) {
    mobileNavClose.addEventListener('click', closeMobileMenu);
}

if (mobileNavOverlay) {
    mobileNavOverlay.addEventListener('click', closeMobileMenu);
}

// Close menu when clicking on nav links
const mobileNavLinks = $$('.mobile-nav-link');
mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// ============================================
// Product Search System
// ============================================

class ProductSearch {
    constructor() {
        this.searchInput = $('#searchInput');
        this.searchBtn = $('.search-btn');
        this.searchBar = $('.search-bar');
        this.resultsDropdown = null;
        
        // Sample products database (in real app, this would come from API)
        this.products = [
            { id: 1, name: 'Ração Premium para Cachorros Adultos', category: 'Cachorros', subcategory: 'Rações', price: 149.90, image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=100&h=100&fit=crop', rating: 4.7 },
            { id: 2, name: 'Kit 5 Brinquedos Interativos para Cães', category: 'Cachorros', subcategory: 'Brinquedos', price: 59.90, image: 'https://images.unsplash.com/photo-1591769225440-811ad7d6eab3?w=100&h=100&fit=crop', rating: 5 },
            { id: 3, name: 'Cama Confortável Ortopédica para Pets', category: 'Cachorros', subcategory: 'Camas', price: 109.90, image: 'https://images.unsplash.com/photo-1615751072497-5f5169febe17?w=100&h=100&fit=crop', rating: 4 },
            { id: 4, name: 'Ração Premium para Gatos Adultos', category: 'Gatos', subcategory: 'Rações', price: 118.90, image: 'https://images.unsplash.com/photo-1548247661-3d7905940716?w=100&h=100&fit=crop', rating: 4.5 },
            { id: 5, name: 'Coleira Premium com Guia Retrátil', category: 'Cachorros', subcategory: 'Acessórios', price: 73.90, image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=100&h=100&fit=crop', rating: 5 },
            { id: 6, name: 'Comedouro Automático Inteligente', category: 'Cachorros', subcategory: 'Acessórios', price: 194.90, image: 'https://images.unsplash.com/photo-1541844053589-346841d0b34c?w=100&h=100&fit=crop', rating: 4 },
            { id: 7, name: 'Arranhador Torre para Gatos com Casinha', category: 'Gatos', subcategory: 'Arranhadores', price: 159.90, image: 'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=100&h=100&fit=crop', rating: 4.5 },
            { id: 8, name: 'Kit Shampoo e Condicionador Pet', category: 'Cachorros', subcategory: 'Higiene', price: 49.90, image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=100&h=100&fit=crop', rating: 5 },
            { id: 9, name: 'Ração Golden Formula Cães Filhotes', category: 'Cachorros', subcategory: 'Rações', price: 159.90, image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=100&h=100&fit=crop', rating: 4.8 },
            { id: 10, name: 'Petisco Natural para Cães', category: 'Cachorros', subcategory: 'Petiscos', price: 29.90, image: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=100&h=100&fit=crop', rating: 4.6 },
            { id: 11, name: 'Areia Higiênica para Gatos 4kg', category: 'Gatos', subcategory: 'Higiene', price: 39.90, image: 'https://images.unsplash.com/photo-1548247661-3d7905940716?w=100&h=100&fit=crop', rating: 4.3 },
            { id: 12, name: 'Aquário Completo 50L', category: 'Peixes', subcategory: 'Aquários', price: 299.90, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=100&h=100&fit=crop', rating: 4.4 },
            { id: 13, name: 'Ração para Peixes Tropicais', category: 'Peixes', subcategory: 'Rações', price: 24.90, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=100&h=100&fit=crop', rating: 4.7 },
            { id: 14, name: 'Gaiola Grande para Pássaros', category: 'Aves', subcategory: 'Gaiolas', price: 189.90, image: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=100&h=100&fit=crop', rating: 4.2 },
            { id: 15, name: 'Mistura de Sementes Premium', category: 'Aves', subcategory: 'Rações', price: 34.90, image: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=100&h=100&fit=crop', rating: 4.5 },
        ];
        
        this.categories = ['Cachorros', 'Gatos', 'Aves', 'Peixes', 'Roedores'];
        this.debounceTimer = null;
        this.minChars = 2;
        
        if (this.searchInput && this.searchBar) {
            this.init();
        }
    }
    
    init() {
        this.createResultsDropdown();
        this.bindEvents();
    }
    
    createResultsDropdown() {
        this.resultsDropdown = document.createElement('div');
        this.resultsDropdown.className = 'search-results-dropdown';
        this.resultsDropdown.id = 'searchResults';
        this.searchBar.appendChild(this.resultsDropdown);
    }
    
    bindEvents() {
        // Input event with debounce
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            const query = e.target.value.trim();
            
            if (query.length < this.minChars) {
                this.hideResults();
                return;
            }
            
            this.debounceTimer = setTimeout(() => {
                this.performSearch(query);
            }, 300);
        });
        
        // Focus event
        this.searchInput.addEventListener('focus', () => {
            const query = this.searchInput.value.trim();
            if (query.length >= this.minChars) {
                this.performSearch(query);
            }
        });
        
        // Search button click
        if (this.searchBtn) {
            this.searchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const query = this.searchInput.value.trim();
                if (query) {
                    this.goToSearchPage(query);
                }
            });
        }
        
        // Enter key
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = this.searchInput.value.trim();
                if (query) {
                    this.goToSearchPage(query);
                }
            }
            
            // Escape to close
            if (e.key === 'Escape') {
                this.hideResults();
                this.searchInput.blur();
            }
        });
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!this.searchBar.contains(e.target)) {
                this.hideResults();
            }
        });
    }
    
    performSearch(query) {
        const normalizedQuery = this.normalizeText(query);
        
        // Search in products
        const productResults = this.products.filter(product => {
            const nameMatch = this.normalizeText(product.name).includes(normalizedQuery);
            const categoryMatch = this.normalizeText(product.category).includes(normalizedQuery);
            const subcategoryMatch = this.normalizeText(product.subcategory).includes(normalizedQuery);
            return nameMatch || categoryMatch || subcategoryMatch;
        }).slice(0, 6); // Limit to 6 products
        
        // Search in categories
        const categoryResults = this.categories.filter(cat => 
            this.normalizeText(cat).includes(normalizedQuery)
        );
        
        this.showResults(productResults, categoryResults, query);
    }
    
    normalizeText(text) {
        return text.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
    
    formatPrice(price) {
        return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    
    highlightMatch(text, query) {
        const normalizedText = this.normalizeText(text);
        const normalizedQuery = this.normalizeText(query);
        const index = normalizedText.indexOf(normalizedQuery);
        
        if (index === -1) return text;
        
        const before = text.slice(0, index);
        const match = text.slice(index, index + query.length);
        const after = text.slice(index + query.length);
        
        return `${before}<mark>${match}</mark>${after}`;
    }
    
    showResults(products, categories, query) {
        let html = '';
        
        // Category suggestions
        if (categories.length > 0) {
            html += `
                <div class="search-section">
                    <div class="search-section-title">Categorias</div>
                    ${categories.map(cat => `
                        <a href="pages/categoria.html?cat=${cat.toLowerCase()}" class="search-category-item">
                            <span class="search-category-icon">${this.getCategoryIcon(cat)}</span>
                            <span>${this.highlightMatch(cat, query)}</span>
                        </a>
                    `).join('')}
                </div>
            `;
        }
        
        // Product results
        if (products.length > 0) {
            html += `
                <div class="search-section">
                    <div class="search-section-title">Produtos</div>
                    ${products.map(product => `
                        <a href="pages/produto.html?id=${product.id}" class="search-product-item">
                            <div class="search-product-image">
                                <img src="${product.image}" alt="${product.name}">
                            </div>
                            <div class="search-product-info">
                                <div class="search-product-name">${this.highlightMatch(product.name, query)}</div>
                                <div class="search-product-category">${product.category} › ${product.subcategory}</div>
                                <div class="search-product-price">${this.formatPrice(product.price)}</div>
                            </div>
                        </a>
                    `).join('')}
                </div>
            `;
        }
        
        // No results
        if (products.length === 0 && categories.length === 0) {
            html = `
                <div class="search-no-results">
                    <span class="search-no-results-icon">🔍</span>
                    <p>Nenhum resultado encontrado para "<strong>${query}</strong>"</p>
                    <span class="search-no-results-hint">Tente buscar por outro termo ou navegue pelas categorias</span>
                </div>
            `;
        }
        
        // See all results link
        if (products.length > 0 || categories.length > 0) {
            html += `
                <a href="pages/categoria.html?search=${encodeURIComponent(query)}" class="search-see-all">
                    Ver todos os resultados para "<strong>${query}</strong>"
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                </a>
            `;
        }
        
        this.resultsDropdown.innerHTML = html;
        this.resultsDropdown.classList.add('active');
    }
    
    getCategoryIcon(category) {
        const icons = {
            'Cachorros': '🐕',
            'Gatos': '🐈',
            'Aves': '🐦',
            'Peixes': '🐠',
            'Roedores': '🐹'
        };
        return icons[category] || '🐾';
    }
    
    hideResults() {
        if (this.resultsDropdown) {
            this.resultsDropdown.classList.remove('active');
        }
    }
    
    goToSearchPage(query) {
        this.hideResults();
        window.location.href = `pages/categoria.html?search=${encodeURIComponent(query)}`;
    }
}

// Initialize product search
const productSearch = new ProductSearch();

// ============================================
// User Account Button
// ============================================

const userBtn = $('#userBtn');

if (userBtn) {
    userBtn.addEventListener('click', () => {
        if (mainCart && mainCart.showNotification) mainCart.showNotification('Área de login em desenvolvimento', 'info');
        console.log('User account clicked');
    });
}

// ============================================
// Hero Carousel - Mercado Livre Style
// ============================================

class HeroCarousel {
    constructor() {
        this.slides = $$('.carousel-slide');
        this.dots = $$('.carousel-dot');
        this.prevBtn = $('#carouselPrev');
        this.nextBtn = $('#carouselNext');
        this.carouselContainer = $('.carousel-container');
        
        this.currentSlide = 0;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 5000; // 5 seconds
        this.isPaused = false;
        
        this.init();
    }
    
    init() {
        if (!this.slides.length) return;
        
        // Arrow navigation
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prevSlide());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSlide());
        }
        
        // Dot navigation
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index));
        });
        
        // Pause on hover
        if (this.carouselContainer) {
            this.carouselContainer.addEventListener('mouseenter', () => this.pause());
            this.carouselContainer.addEventListener('mouseleave', () => this.resume());
        }
        
        // Touch/swipe support for mobile
        this.initTouchSupport();
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });
        
        // Start autoplay
        this.startAutoPlay();
    }
    
    goToSlide(index) {
        // Remove active class from current slide and dot
        this.slides[this.currentSlide].classList.remove('active');
        this.dots[this.currentSlide].classList.remove('active');
        
        // Update current slide
        this.currentSlide = index;
        
        // Add active class to new slide and dot
        this.slides[this.currentSlide].classList.add('active');
        this.dots[this.currentSlide].classList.add('active');
        
        // Reset autoplay
        this.resetAutoPlay();
    }
    
    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.slides.length;
        this.goToSlide(nextIndex);
    }
    
    prevSlide() {
        const prevIndex = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
        this.goToSlide(prevIndex);
    }
    
    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            if (!this.isPaused) {
                this.nextSlide();
            }
        }, this.autoPlayDelay);
    }
    
    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
    
    resetAutoPlay() {
        this.stopAutoPlay();
        if (!this.isPaused) {
            this.startAutoPlay();
        }
    }
    
    pause() {
        this.isPaused = true;
    }
    
    resume() {
        this.isPaused = false;
        if (!this.autoPlayInterval) {
            this.startAutoPlay();
        }
    }
    
    initTouchSupport() {
        let touchStartX = 0;
        let touchEndX = 0;
        
        if (this.carouselContainer) {
            this.carouselContainer.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });
            
            this.carouselContainer.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                this.handleSwipe(touchStartX, touchEndX);
            }, { passive: true });
        }
    }
    
    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next slide
                this.nextSlide();
            } else {
                // Swipe right - prev slide
                this.prevSlide();
            }
        }
    }
}

// Initialize carousel
const heroCarousel = new HeroCarousel();

// ============================================
// Product Carousel - Horizontal Scroll
// ============================================

class ProductCarousel {
    constructor(carouselId) {
        this.carousel = $(`#${carouselId}`);
        if (!this.carousel) return;
        
        this.track = this.carousel.querySelector('.product-carousel-track');
        this.items = this.carousel.querySelectorAll('.carousel-item');
        this.leftArrow = $(`.arrow-left[data-carousel="${carouselId}"]`);
        this.rightArrow = $(`.arrow-right[data-carousel="${carouselId}"]`);
        this.counter = $(`#${carouselId.replace('carousel', 'carouselCounter')}`);
        this.progressBar = $(`#${carouselId.replace('carousel', 'carouselProgress')} .progress-bar`);
        
        this.currentIndex = 0;
        this.itemsPerView = this.getItemsPerView();
        this.totalItems = this.items.length;
        
        this.init();
    }
    
    getItemsPerView() {
        const width = window.innerWidth;
        if (width >= 1024) return 4;
        if (width >= 768) return 3;
        return 2;
    }
    
    init() {
        // Arrow navigation
        if (this.leftArrow) {
            this.leftArrow.addEventListener('click', () => this.scrollLeft());
        }
        
        if (this.rightArrow) {
            this.rightArrow.addEventListener('click', () => this.scrollRight());
        }
        
        // Track scroll for progress and counter
        this.track.addEventListener('scroll', () => this.onScroll());
        
        // Resize handler
        window.addEventListener('resize', () => {
            this.itemsPerView = this.getItemsPerView();
            this.updateUI();
        });
        
        // Touch support
        this.initTouchSupport();
        
        // Initial state
        this.updateUI();
    }
    
    scrollLeft() {
        const itemWidth = this.items[0].offsetWidth + parseInt(getComputedStyle(this.track).gap);
        this.track.scrollBy({
            left: -itemWidth * this.itemsPerView,
            behavior: 'smooth'
        });
    }
    
    scrollRight() {
        const itemWidth = this.items[0].offsetWidth + parseInt(getComputedStyle(this.track).gap);
        this.track.scrollBy({
            left: itemWidth * this.itemsPerView,
            behavior: 'smooth'
        });
    }
    
    onScroll() {
        const scrollLeft = this.track.scrollLeft;
        const scrollWidth = this.track.scrollWidth - this.track.clientWidth;
        const progress = scrollLeft / scrollWidth;
        
        // Update current index
        const itemWidth = this.items[0].offsetWidth + parseInt(getComputedStyle(this.track).gap);
        this.currentIndex = Math.round(scrollLeft / itemWidth);
        
        this.updateUI(progress);
    }
    
    updateUI(progress = 0) {
        // Update counter
        if (this.counter) {
            const currentPage = Math.floor(this.currentIndex / this.itemsPerView) + 1;
            const totalPages = Math.ceil(this.totalItems / this.itemsPerView);
            this.counter.textContent = `${currentPage} / ${totalPages}`;
        }
        
        // Update progress bar
        if (this.progressBar) {
            const barWidth = (this.itemsPerView / this.totalItems) * 100;
            const translateX = progress * (100 - barWidth);
            this.progressBar.style.width = `${barWidth}%`;
            this.progressBar.style.transform = `translateX(${translateX}%)`;
        }
        
        // Update arrow states
        const scrollLeft = this.track.scrollLeft;
        const scrollWidth = this.track.scrollWidth - this.track.clientWidth;
        
        if (this.leftArrow) {
            this.leftArrow.disabled = scrollLeft <= 0;
        }
        
        if (this.rightArrow) {
            this.rightArrow.disabled = scrollLeft >= scrollWidth - 1;
        }
    }
    
    initTouchSupport() {
        let startX = 0;
        let scrollStart = 0;
        
        this.track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].pageX;
            scrollStart = this.track.scrollLeft;
        }, { passive: true });
        
        this.track.addEventListener('touchmove', (e) => {
            const x = e.touches[0].pageX;
            const diff = startX - x;
            this.track.scrollLeft = scrollStart + diff;
        }, { passive: true });
    }
}

// ============================================
// Shopping Cart - Integration with Global Cart
// ============================================

class MainShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.updateCartBadge();
        this.initEventListeners();
    }

    loadCart() {
        const savedCart = localStorage.getItem('ciclopet_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    saveCart() {
        localStorage.setItem('ciclopet_cart', JSON.stringify(this.items));
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += product.quantity || 1;
        } else {
            this.items.push({
                id: product.id,
                name: product.name || product.title,
                price: parseFloat(product.price),
                originalPrice: product.originalPrice || null,
                image: product.image,
                variant: product.variant || null,
                quantity: product.quantity || 1
            });
        }
        
        this.saveCart();
        this.updateCartBadge();
        this.showAddAnimation(product);
        this.showNotification(`${product.name || product.title} adicionado ao carrinho!`, 'success');
        
        // Update mini cart if open
        if (typeof miniCart !== 'undefined' && miniCart) {
            miniCart.render();
        }
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartBadge();
        
        // Update mini cart
        if (typeof miniCart !== 'undefined' && miniCart) {
            miniCart.render();
        }
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveCart();
                this.updateCartBadge();
                
                // Update mini cart
                if (typeof miniCart !== 'undefined' && miniCart) {
                    miniCart.render();
                }
            }
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }

    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    updateCartBadge() {
        const cartBadges = $$('.cart-badge');
        const itemCount = this.getItemCount();
        cartBadges.forEach(badge => {
            badge.textContent = itemCount;
            badge.style.display = itemCount > 0 ? 'flex' : 'none';
        });
    }
    
    showAddAnimation(product) {
        // Bump animation on badge
        const badges = $$('.cart-badge');
        badges.forEach(badge => {
            badge.classList.remove('bump');
            void badge.offsetWidth; // Trigger reflow
            badge.classList.add('bump');
            
            // Remove class after animation
            setTimeout(() => badge.classList.remove('bump'), 500);
        });
        
        // Also add success class to cart button
        const cartBtn = $('#cartBtn');
        if (cartBtn) {
            cartBtn.classList.add('add-to-cart-success');
            setTimeout(() => cartBtn.classList.remove('add-to-cart-success'), 300);
        }
    }

    initEventListeners() {
        // Add to cart buttons - Multiple selectors for different designs
        const addToCartButtons = $$('.btn-add-cart, .add-to-cart-btn, .product-card .btn-primary');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productCard = button.closest('.product-card, .carousel-item');
                if (!productCard) return;
                
                const product = this.extractProductData(productCard, button);
                
                // Add loading state
                const originalText = button.textContent;
                button.classList.add('loading');
                button.textContent = 'Adicionando...';
                button.disabled = true;
                
                // Simulate adding to cart
                setTimeout(() => {
                    this.addItem(product);
                    button.classList.remove('loading');
                    button.textContent = 'Adicionado! ✓';
                    button.style.background = '#2e7d32';
                    
                    setTimeout(() => {
                        button.textContent = originalText;
                        button.style.background = '';
                        button.disabled = false;
                    }, 1500);
                }, 300);
            });
        });
    }

    extractProductData(productCard, button) {
        // Get product ID from button or card data attributes
        const productId = button.dataset.productId || 
                         button.dataset.id || 
                         productCard.dataset.produtoId || 
                         `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Extract product name
        const nameEl = productCard.querySelector('.product-name a, .product-name, .item-name');
        const productName = nameEl?.textContent?.trim() || 'Produto';
        
        // Extract current price
        const priceEl = productCard.querySelector('.price-current, .item-price');
        const priceText = priceEl?.textContent || 'R$ 0,00';
        const productPrice = parseFloat(priceText.replace('R$', '').replace(/\s/g, '').replace('.', '').replace(',', '.').trim());
        
        // Extract original price (if on sale)
        const originalPriceEl = productCard.querySelector('.price-old, .price-original');
        const originalPrice = originalPriceEl ? 
            parseFloat(originalPriceEl.textContent.replace('R$', '').replace(/\s/g, '').replace('.', '').replace(',', '.').trim()) : null;
        
        // Extract product image URL - try multiple selectors
        const imageEl = productCard.querySelector('.product-image img') || 
                       productCard.querySelector('.product-image-wrapper img') ||
                       productCard.querySelector('img');
        const productImage = imageEl?.src || imageEl?.getAttribute('data-src') || '';
        
        // Log for debugging
        console.log('🛒 Extracted product data:', {
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
        
        return {
            id: productId,
            name: productName,
            price: productPrice,
            originalPrice,
            image: productImage,
            quantity: 1
        };
    }

    showNotification(message, type = 'info') {
        // Use the new Toast notification system
        const titles = {
            success: 'Sucesso!',
            error: 'Erro!',
            warning: 'Atenção!',
            info: ''
        };
        
        toast.show({
            title: titles[type] || '',
            message: message,
            type: type,
            duration: 4000
        });
    }
}

// Initialize shopping cart (only if not already defined by carrinho.js)
let mainCart;
if (typeof ShoppingCart === 'undefined') {
    mainCart = new MainShoppingCart();
} else {
    // Use the cart from carrinho.js if available
    mainCart = typeof cart !== 'undefined' ? cart : new MainShoppingCart();
}

// ============================================
// Contact Form
// ============================================

const contactForm = $('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = {
            name: $('#name').value,
            email: $('#email').value,
            message: $('#message').value
        };

        // Simulate form submission
        console.log('Form submitted:', formData);
        
        // Show success message
        if (mainCart && mainCart.showNotification) mainCart.showNotification('Mensagem enviada com sucesso!', 'success');
        
        // Reset form
        contactForm.reset();
    });
}

// ============================================
// Newsletter Form
// ============================================

const newsletterForm = $('#newsletterForm');

if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailInput = $('#newsletterEmail');
        const email = emailInput.value.trim();
        const consent = newsletterForm.querySelector('input[type="checkbox"]');
        
        if (!email) {
            if (mainCart && mainCart.showNotification) mainCart.showNotification('Por favor, digite seu e-mail', 'error');
            return;
        }
        
        if (!consent.checked) {
            if (mainCart && mainCart.showNotification) mainCart.showNotification('Você precisa aceitar receber e-mails', 'error');
            return;
        }
        
        // Simulate subscription
        const btn = newsletterForm.querySelector('.btn-newsletter');
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Enviando...';
        btn.disabled = true;
        
        setTimeout(() => {
            if (mainCart && mainCart.showNotification) mainCart.showNotification('🎉 Cadastro realizado! Você ganhou 10% de desconto!', 'success');
            emailInput.value = '';
            consent.checked = false;
            btn.innerHTML = originalText;
            btn.disabled = false;
            
            // Save to localStorage
            const subscribers = JSON.parse(localStorage.getItem('ciclopet_newsletter') || '[]');
            subscribers.push({ email, date: new Date().toISOString() });
            localStorage.setItem('ciclopet_newsletter', JSON.stringify(subscribers));
        }, 1500);
    });
}

// ============================================
// Smooth Scroll Enhanced
// ============================================

const smoothScrollLinks = $$('a[href^="#"]');

smoothScrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        // Only prevent default for valid section links
        if (href !== '#' && $(href)) {
            e.preventDefault();
            const targetSection = $(href);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                
                // Smooth scroll with easing
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Update URL without jump
                history.pushState(null, '', href);
            }
        }
    });
});

// ============================================
// Favorite Button Handler
// ============================================

const initFavoriteButtons = () => {
    const favoriteButtons = $$('.favorite-btn, .action-btn[aria-label*="Favorit"]');
    
    favoriteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            btn.classList.toggle('active');
            
            if (btn.classList.contains('active')) {
                toast.success('Produto adicionado aos favoritos!', '❤️ Favorito');
            } else {
                toast.info('Produto removido dos favoritos');
            }
        });
    });
};

// ============================================
// Mini Cart Sidebar
// ============================================

class MiniCart {
    constructor() {
        this.overlay = $('#miniCartOverlay');
        this.sidebar = $('#miniCart');
        this.closeBtn = $('#miniCartClose');
        this.cartBody = $('#miniCartBody');
        this.itemsContainer = $('#miniCartItems');
        this.emptyState = $('#miniCartEmpty');
        this.footer = $('#miniCartFooter');
        this.countEl = $('#miniCartCount');
        this.subtotalEl = $('#miniCartSubtotal');
        this.shippingHint = $('#miniCartShippingHint');
        
        this.freeShippingThreshold = 199;
        
        if (this.sidebar) {
            this.init();
        }
    }
    
    init() {
        // Open cart when clicking cart button
        const cartBtn = $('#cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.open();
            });
        }
        
        // Close events
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.close());
        }
        
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.close());
        }
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.sidebar.classList.contains('active')) {
                this.close();
            }
        });
        
        // Initial render
        this.render();
    }
    
    open() {
        this.render();
        this.sidebar.classList.add('active');
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    close() {
        this.sidebar.classList.remove('active');
        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    getCartItems() {
        try {
            const savedCart = localStorage.getItem('ciclopet_cart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (e) {
            return [];
        }
    }
    
    saveCartItems(items) {
        localStorage.setItem('ciclopet_cart', JSON.stringify(items));
    }
    
    getSubtotal() {
        const items = this.getCartItems();
        return items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    getItemCount() {
        const items = this.getCartItems();
        return items.reduce((count, item) => count + item.quantity, 0);
    }
    
    formatPrice(value) {
        return value.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }
    
    updateQuantity(productId, delta) {
        const items = this.getCartItems();
        const item = items.find(i => i.id === productId);
        
        if (item) {
            item.quantity = Math.max(1, item.quantity + delta);
            this.saveCartItems(items);
            this.render();
            if (mainCart && mainCart.updateCartBadge) mainCart.updateCartBadge();
        }
    }
    
    removeItem(productId) {
        const itemEl = this.itemsContainer.querySelector(`[data-item-id="${productId}"]`);
        
        if (itemEl) {
            itemEl.classList.add('removing');
            
            setTimeout(() => {
                let items = this.getCartItems();
                items = items.filter(i => i.id !== productId);
                this.saveCartItems(items);
                this.render();
                if (mainCart && mainCart.updateCartBadge) mainCart.updateCartBadge();
                toast.info('Produto removido do carrinho');
            }, 300);
        }
    }
    
    render() {
        const items = this.getCartItems();
        const count = this.getItemCount();
        const subtotal = this.getSubtotal();
        
        // Update count
        if (this.countEl) {
            this.countEl.textContent = `(${count})`;
        }
        
        // Toggle empty state
        if (items.length === 0) {
            this.sidebar.classList.add('empty');
            this.emptyState.style.display = 'flex';
            this.itemsContainer.style.display = 'none';
            if (this.footer) this.footer.style.display = 'none';
            return;
        }
        
        this.sidebar.classList.remove('empty');
        this.emptyState.style.display = 'none';
        this.itemsContainer.style.display = 'flex';
        if (this.footer) this.footer.style.display = 'block';
        
        // Render items
        this.itemsContainer.innerHTML = items.map(item => `
            <div class="mini-cart-item" data-item-id="${item.id}">
                <div class="mini-cart-item-image">
                    <img src="${item.image || 'https://placehold.co/80x80/e0e0e0/666666?text=Pet'}" alt="${item.name}">
                </div>
                <div class="mini-cart-item-info">
                    <div class="mini-cart-item-name">
                        <a href="pages/produto.html?id=${item.id}">${item.name}</a>
                    </div>
                    <div class="mini-cart-item-price">
                        <span class="current">${this.formatPrice(item.price)}</span>
                        ${item.originalPrice ? `<span class="original">${this.formatPrice(item.originalPrice)}</span>` : ''}
                    </div>
                    <div class="mini-cart-item-qty">
                        <button class="mini-cart-qty-btn" data-action="decrease" data-id="${item.id}" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
                        <span class="mini-cart-qty-value">${item.quantity}</span>
                        <button class="mini-cart-qty-btn" data-action="increase" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="mini-cart-item-remove" data-action="remove" data-id="${item.id}" aria-label="Remover">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        `).join('');
        
        // Bind item events
        this.itemsContainer.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = btn.dataset.action;
                const id = btn.dataset.id;
                
                if (action === 'increase') this.updateQuantity(id, 1);
                if (action === 'decrease') this.updateQuantity(id, -1);
                if (action === 'remove') this.removeItem(id);
            });
        });
        
        // Update subtotal
        if (this.subtotalEl) {
            this.subtotalEl.textContent = this.formatPrice(subtotal);
        }
        
        // Update shipping hint
        if (this.shippingHint) {
            const remaining = this.freeShippingThreshold - subtotal;
            
            if (remaining <= 0) {
                this.shippingHint.textContent = '🎉 Parabéns! Você ganhou frete grátis!';
                this.shippingHint.classList.add('free-achieved');
            } else {
                this.shippingHint.textContent = `Falta ${this.formatPrice(remaining)} para frete grátis`;
                this.shippingHint.classList.remove('free-achieved');
            }
        }
    }
}

// Initialize Mini Cart
let miniCart;

// ============================================
// Initialize on DOM load
// ============================================

// Initialize Scroll Reveal
let scrollReveal;

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOMContentLoaded fired');
    
    // Initialize scroll animations
    scrollReveal = new ScrollReveal({
        threshold: 0.15,
        once: true
    });
    
    // Initialize favorite buttons
    initFavoriteButtons();
    
    // Initialize mini cart
    miniCart = new MiniCart();
    
    // Initialize product renderer with produtos data
    productRenderer = new ProductRenderer();
    
    // Check if we should skip local product rendering (Supabase will handle it)
    // The index.html has its own Supabase loading script
    const useSupabase = typeof getSupabaseClient === 'function' || typeof getStoreSupabase === 'function';
    
    if (useSupabase) {
        console.log('📦 Supabase mode detected - skipping local product rendering');
        console.log('💡 Products will be loaded from Supabase database');
        // Don't render anything - let the Supabase script handle it
    } else {
        // Debug: Check what's available
        console.log('📦 typeof produtos:', typeof produtos);
        console.log('📦 typeof window.produtos:', typeof window.produtos);
        console.log('📦 window.produtos is array:', Array.isArray(window.produtos));
        
        // Check if produtos is available (loaded from produtos.js)
        let produtosData = null;
        
        if (typeof window.produtos !== 'undefined' && Array.isArray(window.produtos)) {
            produtosData = window.produtos;
            console.log('✅ Using window.produtos:', produtosData.length, 'products');
        } else if (typeof produtos !== 'undefined' && Array.isArray(produtos)) {
            produtosData = produtos;
            console.log('✅ Using global produtos:', produtosData.length, 'products');
        }
        
        if (produtosData && produtosData.length > 0) {
            productRenderer.init(produtosData);
        } else {
            console.log('ℹ️ No local products found - this is OK if using Supabase');
        }
    }
    
    console.log('🐾 CicloPet E-commerce initialized!');
    console.log('✅ Professional header with search and cart');
    console.log('✅ Hero carousel with auto-play and navigation');
    console.log('✅ Scroll reveal animations active');
    console.log('✅ Toast notifications ready');
    console.log('✅ Mini cart sidebar ready');
    console.log('✅ Dynamic product rendering ready');
    console.log('✅ Responsive design ready');
});

// ============================================
// Export for testing (if needed)
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ShoppingCart };
}
