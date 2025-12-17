/**
 * CicloPet - Category Page JavaScript
 * Sidebar Filters & Product Grid Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    new FiltersManager();
    new PriceRangeSlider();
    new ProductGridManager();
});

/**
 * Filters Manager
 * Handles sidebar filters, mobile modal, and filter state
 */
class FiltersManager {
    constructor() {
        // Elements
        this.sidebar = document.getElementById('filtersSidebar');
        this.overlay = document.getElementById('filtersOverlay');
        this.filterToggle = document.getElementById('filterToggle');
        this.filtersClose = document.getElementById('filtersClose');
        this.clearFiltersBtn = document.getElementById('clearFilters');
        this.applyFiltersBtn = document.getElementById('applyFilters');
        this.activeFiltersContainer = document.getElementById('activeFilters');
        this.resultsCount = document.getElementById('resultsCount');
        this.resultsCountMobile = document.getElementById('resultsCountMobile');
        this.activeFiltersCount = document.getElementById('activeFiltersCount');
        
        // Filter sections
        this.filterHeaders = document.querySelectorAll('.filter-header');
        this.brandSearch = document.getElementById('brandSearch');
        this.showMoreBrands = document.getElementById('showMoreBrands');
        
        // State
        this.activeFilters = {
            price: { min: 0, max: 500 },
            brands: [],
            rating: null,
            animals: [],
            sizes: [],
            ages: []
        };
        
        this.totalProducts = 48;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadFiltersFromURL();
    }
    
    bindEvents() {
        // Mobile toggle
        if (this.filterToggle) {
            this.filterToggle.addEventListener('click', () => this.openFilters());
        }
        
        if (this.filtersClose) {
            this.filtersClose.addEventListener('click', () => this.closeFilters());
        }
        
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.closeFilters());
        }
        
        // Clear filters
        if (this.clearFiltersBtn) {
            this.clearFiltersBtn.addEventListener('click', () => this.clearAllFilters());
        }
        
        // Apply filters (mobile)
        if (this.applyFiltersBtn) {
            this.applyFiltersBtn.addEventListener('click', () => {
                this.applyFilters();
                this.closeFilters();
            });
        }
        
        // Filter section toggles
        this.filterHeaders.forEach(header => {
            header.addEventListener('click', (e) => this.toggleFilterSection(e));
        });
        
        // Brand search
        if (this.brandSearch) {
            this.brandSearch.addEventListener('input', (e) => this.filterBrands(e.target.value));
        }
        
        // Show more brands
        if (this.showMoreBrands) {
            this.showMoreBrands.addEventListener('click', () => this.toggleMoreBrands());
        }
        
        // Checkbox filters
        document.querySelectorAll('input[name="brand"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleBrandChange(e));
        });
        
        document.querySelectorAll('input[name="rating"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleRatingChange(e));
        });
        
        document.querySelectorAll('input[name="animal"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleAnimalChange(e));
        });
        
        document.querySelectorAll('input[name="size"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleSizeChange(e));
        });
        
        document.querySelectorAll('input[name="age"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleAgeChange(e));
        });
        
        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.sidebar.classList.contains('active')) {
                this.closeFilters();
            }
        });
    }
    
    openFilters() {
        this.sidebar.classList.add('active');
        document.body.classList.add('filters-open');
    }
    
    closeFilters() {
        this.sidebar.classList.remove('active');
        document.body.classList.remove('filters-open');
    }
    
    toggleFilterSection(e) {
        const header = e.currentTarget;
        const filterName = header.dataset.filter;
        const content = document.getElementById(`filter-${filterName}`);
        
        if (content) {
            header.classList.toggle('collapsed');
            content.classList.toggle('collapsed');
        }
    }
    
    filterBrands(searchTerm) {
        const brands = document.querySelectorAll('#brandsList .checkbox-item');
        const term = searchTerm.toLowerCase();
        
        brands.forEach(brand => {
            const label = brand.querySelector('.checkbox-label').textContent.toLowerCase();
            brand.style.display = label.includes(term) ? 'flex' : 'none';
        });
    }
    
    toggleMoreBrands() {
        const brandsList = document.getElementById('brandsList');
        const btn = this.showMoreBrands;
        
        if (brandsList.classList.contains('expanded')) {
            brandsList.classList.remove('expanded');
            brandsList.style.maxHeight = '250px';
            btn.textContent = 'Ver mais marcas';
        } else {
            brandsList.classList.add('expanded');
            brandsList.style.maxHeight = 'none';
            btn.textContent = 'Ver menos';
        }
    }
    
    handleBrandChange(e) {
        const value = e.target.value;
        const label = e.target.closest('.checkbox-item').querySelector('.checkbox-label').textContent;
        
        if (e.target.checked) {
            this.activeFilters.brands.push({ value, label });
            this.addFilterTag('brand', value, label);
        } else {
            this.activeFilters.brands = this.activeFilters.brands.filter(b => b.value !== value);
            this.removeFilterTag('brand', value);
        }
        
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    handleRatingChange(e) {
        const value = e.target.value;
        
        // Remove previous rating tag
        if (this.activeFilters.rating) {
            this.removeFilterTag('rating', this.activeFilters.rating);
        }
        
        this.activeFilters.rating = value;
        this.addFilterTag('rating', value, `${value}+ estrelas`);
        
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    handleAnimalChange(e) {
        const value = e.target.value;
        const label = e.target.closest('.animal-item').querySelector('.animal-name').textContent;
        
        if (e.target.checked) {
            this.activeFilters.animals.push({ value, label });
            this.addFilterTag('animal', value, label);
        } else {
            this.activeFilters.animals = this.activeFilters.animals.filter(a => a.value !== value);
            this.removeFilterTag('animal', value);
        }
        
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    handleSizeChange(e) {
        const value = e.target.value;
        const label = e.target.closest('.checkbox-item').querySelector('.checkbox-label').textContent;
        
        if (e.target.checked) {
            this.activeFilters.sizes.push({ value, label });
            this.addFilterTag('size', value, label);
        } else {
            this.activeFilters.sizes = this.activeFilters.sizes.filter(s => s.value !== value);
            this.removeFilterTag('size', value);
        }
        
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    handleAgeChange(e) {
        const value = e.target.value;
        const label = e.target.closest('.checkbox-item').querySelector('.checkbox-label').textContent;
        
        if (e.target.checked) {
            this.activeFilters.ages.push({ value, label });
            this.addFilterTag('age', value, label);
        } else {
            this.activeFilters.ages = this.activeFilters.ages.filter(a => a.value !== value);
            this.removeFilterTag('age', value);
        }
        
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    addFilterTag(type, value, label) {
        const tag = document.createElement('div');
        tag.className = 'filter-tag';
        tag.dataset.type = type;
        tag.dataset.value = value;
        tag.innerHTML = `
            <span>${label}</span>
            <button class="filter-tag-remove" title="Remover filtro">✕</button>
        `;
        
        tag.querySelector('.filter-tag-remove').addEventListener('click', () => {
            this.removeFilter(type, value);
        });
        
        this.activeFiltersContainer.appendChild(tag);
    }
    
    removeFilterTag(type, value) {
        const tag = this.activeFiltersContainer.querySelector(`[data-type="${type}"][data-value="${value}"]`);
        if (tag) {
            tag.remove();
        }
    }
    
    removeFilter(type, value) {
        // Update state
        switch (type) {
            case 'brand':
                this.activeFilters.brands = this.activeFilters.brands.filter(b => b.value !== value);
                document.querySelector(`input[name="brand"][value="${value}"]`).checked = false;
                break;
            case 'rating':
                this.activeFilters.rating = null;
                document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
                break;
            case 'animal':
                this.activeFilters.animals = this.activeFilters.animals.filter(a => a.value !== value);
                document.querySelector(`input[name="animal"][value="${value}"]`).checked = false;
                break;
            case 'size':
                this.activeFilters.sizes = this.activeFilters.sizes.filter(s => s.value !== value);
                document.querySelector(`input[name="size"][value="${value}"]`).checked = false;
                break;
            case 'age':
                this.activeFilters.ages = this.activeFilters.ages.filter(a => a.value !== value);
                document.querySelector(`input[name="age"][value="${value}"]`).checked = false;
                break;
            case 'price':
                this.activeFilters.price = { min: 0, max: 500 };
                document.getElementById('priceMin').value = 0;
                document.getElementById('priceMax').value = 500;
                document.getElementById('priceSliderMin').value = 0;
                document.getElementById('priceSliderMax').value = 500;
                window.priceSlider?.updateTrack();
                break;
        }
        
        this.removeFilterTag(type, value);
        this.updateFiltersCount();
        this.applyFilters();
    }
    
    clearAllFilters() {
        // Reset all checkboxes and radios
        document.querySelectorAll('.filters-container input[type="checkbox"], .filters-container input[type="radio"]').forEach(input => {
            input.checked = false;
        });
        
        // Reset price
        document.getElementById('priceMin').value = 0;
        document.getElementById('priceMax').value = 500;
        document.getElementById('priceSliderMin').value = 0;
        document.getElementById('priceSliderMax').value = 500;
        window.priceSlider?.updateTrack();
        
        // Clear state
        this.activeFilters = {
            price: { min: 0, max: 500 },
            brands: [],
            rating: null,
            animals: [],
            sizes: [],
            ages: []
        };
        
        // Clear tags
        this.activeFiltersContainer.innerHTML = '';
        
        this.updateFiltersCount();
        this.updateResultsCount(this.totalProducts);
        
        // Show all products
        document.querySelectorAll('.product-card').forEach(card => {
            card.style.display = 'block';
        });
        
        this.showNotification('Filtros limpos');
    }
    
    updateFiltersCount() {
        const count = this.activeFilters.brands.length +
                     (this.activeFilters.rating ? 1 : 0) +
                     this.activeFilters.animals.length +
                     this.activeFilters.sizes.length +
                     this.activeFilters.ages.length +
                     (this.activeFilters.price.min > 0 || this.activeFilters.price.max < 500 ? 1 : 0);
        
        if (this.activeFiltersCount) {
            this.activeFiltersCount.textContent = count;
            this.activeFiltersCount.classList.toggle('active', count > 0);
        }
    }
    
    updateResultsCount(count) {
        if (this.resultsCount) {
            this.resultsCount.textContent = count;
        }
        if (this.resultsCountMobile) {
            this.resultsCountMobile.textContent = `${count} produtos encontrados`;
        }
    }
    
    applyFilters() {
        // In a real application, this would filter products from an API
        // For demo, we'll simulate filtering with random count
        const hasActiveFilters = this.activeFilters.brands.length > 0 ||
                                 this.activeFilters.rating !== null ||
                                 this.activeFilters.animals.length > 0 ||
                                 this.activeFilters.sizes.length > 0 ||
                                 this.activeFilters.ages.length > 0 ||
                                 this.activeFilters.price.min > 0 ||
                                 this.activeFilters.price.max < 500;
        
        let filteredCount = this.totalProducts;
        
        if (hasActiveFilters) {
            // Simulate filtering - reduce count based on active filters
            const reduction = Math.floor(Math.random() * 20) + 10;
            filteredCount = Math.max(5, this.totalProducts - reduction);
        }
        
        this.updateResultsCount(filteredCount);
        this.updateURL();
    }
    
    updateURL() {
        // Update URL with filter params (for sharing/bookmarking)
        const params = new URLSearchParams();
        
        if (this.activeFilters.brands.length > 0) {
            params.set('brands', this.activeFilters.brands.map(b => b.value).join(','));
        }
        if (this.activeFilters.rating) {
            params.set('rating', this.activeFilters.rating);
        }
        if (this.activeFilters.animals.length > 0) {
            params.set('animals', this.activeFilters.animals.map(a => a.value).join(','));
        }
        if (this.activeFilters.price.min > 0) {
            params.set('priceMin', this.activeFilters.price.min);
        }
        if (this.activeFilters.price.max < 500) {
            params.set('priceMax', this.activeFilters.price.max);
        }
        
        const newURL = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.replaceState({}, '', newURL);
    }
    
    loadFiltersFromURL() {
        const params = new URLSearchParams(window.location.search);
        
        // Load brands
        const brands = params.get('brands');
        if (brands) {
            brands.split(',').forEach(value => {
                const checkbox = document.querySelector(`input[name="brand"][value="${value}"]`);
                if (checkbox) {
                    checkbox.checked = true;
                    checkbox.dispatchEvent(new Event('change'));
                }
            });
        }
        
        // Load rating
        const rating = params.get('rating');
        if (rating) {
            const radio = document.querySelector(`input[name="rating"][value="${rating}"]`);
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        }
        
        // Load price
        const priceMin = params.get('priceMin');
        const priceMax = params.get('priceMax');
        if (priceMin || priceMax) {
            if (priceMin) {
                document.getElementById('priceMin').value = priceMin;
                document.getElementById('priceSliderMin').value = priceMin;
            }
            if (priceMax) {
                document.getElementById('priceMax').value = priceMax;
                document.getElementById('priceSliderMax').value = priceMax;
            }
            setTimeout(() => window.priceSlider?.updateTrack(), 100);
        }
    }
    
    showNotification(message) {
        // Check if notification function exists from main.js
        if (typeof showNotification === 'function') {
            showNotification(message, 'info');
        } else {
            // Simple fallback notification
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #333;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                z-index: 10000;
                animation: fadeInUp 0.3s ease;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.opacity = '0';
                setTimeout(() => notification.remove(), 300);
            }, 2000);
        }
    }
}

/**
 * Price Range Slider
 * Dual thumb range slider for price filtering
 */
class PriceRangeSlider {
    constructor() {
        this.sliderMin = document.getElementById('priceSliderMin');
        this.sliderMax = document.getElementById('priceSliderMax');
        this.inputMin = document.getElementById('priceMin');
        this.inputMax = document.getElementById('priceMax');
        this.track = document.getElementById('priceTrack');
        
        if (!this.sliderMin || !this.sliderMax) return;
        
        this.minGap = 20;
        this.min = 0;
        this.max = 500;
        
        // Make accessible globally for FiltersManager
        window.priceSlider = this;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateTrack();
    }
    
    bindEvents() {
        this.sliderMin.addEventListener('input', () => this.handleSliderMin());
        this.sliderMax.addEventListener('input', () => this.handleSliderMax());
        this.inputMin.addEventListener('change', () => this.handleInputMin());
        this.inputMax.addEventListener('change', () => this.handleInputMax());
        
        // Debounced filter application
        let debounceTimer;
        const applyFilter = () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                this.applyPriceFilter();
            }, 500);
        };
        
        this.sliderMin.addEventListener('input', applyFilter);
        this.sliderMax.addEventListener('input', applyFilter);
        this.inputMin.addEventListener('change', applyFilter);
        this.inputMax.addEventListener('change', applyFilter);
    }
    
    handleSliderMin() {
        const minVal = parseInt(this.sliderMin.value);
        const maxVal = parseInt(this.sliderMax.value);
        
        if (maxVal - minVal < this.minGap) {
            this.sliderMin.value = maxVal - this.minGap;
        }
        
        this.inputMin.value = this.sliderMin.value;
        this.updateTrack();
    }
    
    handleSliderMax() {
        const minVal = parseInt(this.sliderMin.value);
        const maxVal = parseInt(this.sliderMax.value);
        
        if (maxVal - minVal < this.minGap) {
            this.sliderMax.value = minVal + this.minGap;
        }
        
        this.inputMax.value = this.sliderMax.value;
        this.updateTrack();
    }
    
    handleInputMin() {
        let val = parseInt(this.inputMin.value) || 0;
        val = Math.max(this.min, Math.min(val, parseInt(this.inputMax.value) - this.minGap));
        
        this.inputMin.value = val;
        this.sliderMin.value = val;
        this.updateTrack();
    }
    
    handleInputMax() {
        let val = parseInt(this.inputMax.value) || this.max;
        val = Math.min(this.max, Math.max(val, parseInt(this.inputMin.value) + this.minGap));
        
        this.inputMax.value = val;
        this.sliderMax.value = val;
        this.updateTrack();
    }
    
    updateTrack() {
        const minVal = parseInt(this.sliderMin.value);
        const maxVal = parseInt(this.sliderMax.value);
        
        const minPercent = (minVal / this.max) * 100;
        const maxPercent = (maxVal / this.max) * 100;
        
        this.track.style.setProperty('--min-percent', `${minPercent}%`);
        this.track.style.setProperty('--max-percent', `${maxPercent}%`);
    }
    
    applyPriceFilter() {
        const minVal = parseInt(this.sliderMin.value);
        const maxVal = parseInt(this.sliderMax.value);
        
        // Update active filters in FiltersManager
        const filtersManager = window.filtersManager;
        if (filtersManager) {
            filtersManager.activeFilters.price = { min: minVal, max: maxVal };
            
            // Update or add price tag
            const priceTag = document.querySelector('[data-type="price"]');
            if (priceTag) {
                priceTag.remove();
            }
            
            if (minVal > 0 || maxVal < 500) {
                const container = document.getElementById('activeFilters');
                const tag = document.createElement('div');
                tag.className = 'filter-tag';
                tag.dataset.type = 'price';
                tag.dataset.value = 'range';
                tag.innerHTML = `
                    <span>R$ ${minVal} - R$ ${maxVal}</span>
                    <button class="filter-tag-remove" title="Remover filtro">✕</button>
                `;
                
                tag.querySelector('.filter-tag-remove').addEventListener('click', () => {
                    filtersManager.removeFilter('price', 'range');
                });
                
                container.appendChild(tag);
            }
            
            filtersManager.updateFiltersCount();
            filtersManager.applyFilters();
        }
    }
}

/**
 * Product Grid Manager
 * Handles sorting, view modes, and pagination
 */
class ProductGridManager {
    constructor() {
        this.grid = document.getElementById('productsGrid');
        this.sortSelect = document.getElementById('sortSelect');
        this.viewBtns = document.querySelectorAll('.view-btn');
        this.paginationBtns = document.querySelectorAll('.pagination-number');
        this.prevBtn = document.querySelector('.pagination-btn.prev');
        this.nextBtn = document.querySelector('.pagination-btn.next');
        
        this.currentPage = 1;
        this.totalPages = 8;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.initWishlistButtons();
        this.initAddToCartButtons();
    }
    
    bindEvents() {
        // Sort select
        if (this.sortSelect) {
            this.sortSelect.addEventListener('change', (e) => this.handleSort(e.target.value));
        }
        
        // View toggle
        this.viewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleView(e));
        });
        
        // Pagination
        this.paginationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.goToPage(parseInt(e.target.textContent)));
        });
        
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.goToPage(this.currentPage - 1));
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.goToPage(this.currentPage + 1));
        }
    }
    
    handleSort(sortBy) {
        const products = Array.from(this.grid.querySelectorAll('.product-card'));
        
        products.sort((a, b) => {
            const priceA = this.getProductPrice(a);
            const priceB = this.getProductPrice(b);
            const ratingA = this.getProductRating(a);
            const ratingB = this.getProductRating(b);
            
            switch (sortBy) {
                case 'price-asc':
                    return priceA - priceB;
                case 'price-desc':
                    return priceB - priceA;
                case 'rating':
                    return ratingB - ratingA;
                case 'newest':
                    return b.querySelector('.badge-new') ? 1 : -1;
                case 'bestseller':
                    return b.querySelector('.badge-bestseller') ? 1 : -1;
                default:
                    return 0;
            }
        });
        
        // Re-append sorted products
        products.forEach(product => this.grid.appendChild(product));
        
        // Animate
        products.forEach((product, index) => {
            product.style.opacity = '0';
            product.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                product.style.transition = 'all 0.3s ease';
                product.style.opacity = '1';
                product.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }
    
    getProductPrice(card) {
        const priceText = card.querySelector('.price-current')?.textContent || '0';
        return parseFloat(priceText.replace(/[^\d,]/g, '').replace(',', '.'));
    }
    
    getProductRating(card) {
        const starsText = card.querySelector('.stars')?.textContent || '';
        return (starsText.match(/★/g) || []).length;
    }
    
    toggleView(e) {
        const btn = e.currentTarget;
        const view = btn.dataset.view;
        
        // Update active state
        this.viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Toggle grid class
        if (view === 'list') {
            this.grid.classList.add('list-view');
        } else {
            this.grid.classList.remove('list-view');
        }
    }
    
    goToPage(page) {
        if (page < 1 || page > this.totalPages) return;
        
        this.currentPage = page;
        
        // Update active pagination button
        this.paginationBtns.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.textContent) === page);
        });
        
        // Update prev/next buttons
        if (this.prevBtn) {
            this.prevBtn.disabled = page === 1;
        }
        if (this.nextBtn) {
            this.nextBtn.disabled = page === this.totalPages;
        }
        
        // Scroll to top of products
        this.grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // In a real app, this would fetch new products
        console.log(`Navegando para página ${page}`);
    }
    
    initWishlistButtons() {
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                btn.classList.toggle('active');
                
                const isActive = btn.classList.contains('active');
                const productName = btn.closest('.product-card').querySelector('.product-name a').textContent;
                
                if (isActive) {
                    this.showNotification(`${productName} adicionado aos favoritos`);
                } else {
                    this.showNotification(`${productName} removido dos favoritos`);
                }
            });
        });
    }
    
    initAddToCartButtons() {
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                
                const card = btn.closest('.product-card');
                
                // Extract product data
                const productId = btn.dataset.productId || 
                                 card.dataset.produtoId || 
                                 `product-${Date.now()}`;
                const productName = card.querySelector('.product-name a')?.textContent?.trim() || 'Produto';
                const priceText = card.querySelector('.price-current')?.textContent || 'R$ 0,00';
                const productPrice = parseFloat(priceText.replace('R$', '').replace(/\s/g, '').replace('.', '').replace(',', '.').trim());
                
                // Extract original price
                const originalPriceEl = card.querySelector('.price-old');
                const originalPrice = originalPriceEl ? 
                    parseFloat(originalPriceEl.textContent.replace('R$', '').replace(/\s/g, '').replace('.', '').replace(',', '.').trim()) : null;
                
                // Extract product image URL
                const imageEl = card.querySelector('.product-image img') || card.querySelector('img');
                const productImage = imageEl?.src || '';
                
                // Create product object
                const product = {
                    id: productId,
                    name: productName,
                    price: productPrice,
                    originalPrice: originalPrice,
                    image: productImage,
                    quantity: 1
                };
                
                // Save to localStorage
                this.addToLocalStorageCart(product);
                
                // Log for debugging
                console.log('🛒 Produto adicionado ao carrinho:', product);
                
                // Animate button
                btn.textContent = 'Adicionado! ✓';
                btn.style.background = '#2e7d32';
                
                setTimeout(() => {
                    btn.textContent = 'Adicionar ao Carrinho';
                    btn.style.background = '';
                }, 2000);
                
                // Update cart badge
                this.updateCartBadge(true);
                
                this.showNotification(`${productName} adicionado ao carrinho`);
            });
        });
    }
    
    addToLocalStorageCart(product) {
        const CART_KEY = 'ciclopet_cart';
        
        try {
            // Load existing cart
            let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            
            // Check if product already exists
            const existingIndex = cart.findIndex(item => item.id === product.id);
            
            if (existingIndex > -1) {
                // Update quantity
                cart[existingIndex].quantity += product.quantity;
            } else {
                // Add new item with all required data
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    originalPrice: product.originalPrice || null,
                    image: product.image,
                    variant: product.variant || null,
                    quantity: product.quantity
                });
            }
            
            // Save to localStorage
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            
            return true;
        } catch (e) {
            console.error('Erro ao salvar no carrinho:', e);
            return false;
        }
    }
    
    updateCartBadge(animate = false) {
        const badge = document.querySelector('.cart-badge');
        if (badge) {
            // Get actual cart count from localStorage
            const CART_KEY = 'ciclopet_cart';
            let cart = [];
            try {
                cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            } catch (e) {
                cart = [];
            }
            
            const totalCount = cart.reduce((count, item) => count + (item.quantity || 1), 0);
            badge.textContent = totalCount;
            badge.style.display = totalCount > 0 ? 'flex' : 'none';
            
            // Animate badge if requested
            if (animate) {
                badge.style.transform = 'scale(1.3)';
                setTimeout(() => {
                    badge.style.transform = 'scale(1)';
                }, 200);
            }
        }
    }
    
    showNotification(message) {
        if (typeof showNotification === 'function') {
            showNotification(message, 'success');
        } else {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: var(--color-primary, #4CAF50);
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                z-index: 10000;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            `;
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transition = 'opacity 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }, 2500);
        }
    }
}

// Make FiltersManager accessible globally
document.addEventListener('DOMContentLoaded', () => {
    window.filtersManager = document.querySelector('.filters-sidebar') ? 
        new FiltersManager() : null;
});
