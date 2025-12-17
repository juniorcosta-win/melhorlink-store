/**
 * CicloPet - Shopping Cart JavaScript
 * Full cart functionality with localStorage persistence
 */

// Cart Storage Key
const CART_STORAGE_KEY = 'ciclopet_cart';
const SHIPPING_STORAGE_KEY = 'ciclopet_shipping';

/**
 * Shopping Cart Class
 * Manages cart state, localStorage, and UI updates
 */
class ShoppingCart {
    constructor() {
        this.items = [];
        this.coupon = null;
        this.shipping = null;
        this.freeShippingThreshold = 199;
        
        this.init();
    }
    
    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.updateUI();
    }
    
    // ==========================================
    // STORAGE METHODS
    // ==========================================
    
    loadFromStorage() {
        try {
            const savedCart = localStorage.getItem(CART_STORAGE_KEY);
            console.log('🔍 Carregando carrinho do localStorage:', savedCart);
            
            if (savedCart) {
                const parsedCart = JSON.parse(savedCart);
                console.log('📦 Carrinho parseado:', parsedCart);
                
                // Validate items
                if (Array.isArray(parsedCart)) {
                    this.items = parsedCart.filter(item => {
                        // Ensure each item has required fields
                        const isValid = item && item.id && item.name && item.price !== undefined;
                        if (!isValid) {
                            console.warn('⚠️ Item inválido removido:', item);
                        }
                        return isValid;
                    });
                    console.log('✅ Itens válidos carregados:', this.items.length);
                } else {
                    console.warn('⚠️ Carrinho não é um array, resetando');
                    this.items = [];
                }
            } else {
                console.log('ℹ️ Nenhum carrinho salvo encontrado');
            }
            
            const savedShipping = localStorage.getItem(SHIPPING_STORAGE_KEY);
            if (savedShipping) {
                this.shipping = JSON.parse(savedShipping);
            }
        } catch (e) {
            console.error('❌ Erro ao carregar carrinho:', e);
            this.items = [];
        }
    }
    
    saveToStorage() {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
            if (this.shipping) {
                localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(this.shipping));
            }
        } catch (e) {
            console.error('Erro ao salvar carrinho:', e);
        }
    }
    
    // ==========================================
    // CART OPERATIONS
    // ==========================================
    
    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += product.quantity || 1;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
                image: product.image,
                variant: product.variant || null,
                quantity: product.quantity || 1
            });
        }
        
        this.saveToStorage();
        this.updateUI();
        this.showAddedAnimation(product);
        
        return true;
    }
    
    removeItem(productId) {
        const itemElement = document.querySelector(`[data-item-id="${productId}"]`);
        
        if (itemElement) {
            itemElement.classList.add('removing');
            setTimeout(() => {
                this.items = this.items.filter(item => item.id !== productId);
                this.saveToStorage();
                this.updateUI();
            }, 400);
        } else {
            this.items = this.items.filter(item => item.id !== productId);
            this.saveToStorage();
            this.updateUI();
        }
        
        this.showToast('Produto removido', 'Item removido do carrinho', 'info');
    }
    
    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        
        if (item) {
            if (newQuantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = Math.min(newQuantity, 99);
                this.saveToStorage();
                this.updateUI();
            }
        }
    }
    
    clearCart() {
        if (confirm('Tem certeza que deseja limpar o carrinho?')) {
            this.items = [];
            this.coupon = null;
            this.shipping = null;
            localStorage.removeItem(CART_STORAGE_KEY);
            localStorage.removeItem(SHIPPING_STORAGE_KEY);
            this.updateUI();
            this.showToast('Carrinho limpo', 'Todos os itens foram removidos', 'info');
        }
    }
    
    // ==========================================
    // CALCULATIONS
    // ==========================================
    
    getSubtotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    getDiscount() {
        if (!this.coupon) return 0;
        
        const subtotal = this.getSubtotal();
        
        if (this.coupon.type === 'percentage') {
            return subtotal * (this.coupon.value / 100);
        } else {
            return Math.min(this.coupon.value, subtotal);
        }
    }
    
    getShippingCost() {
        if (!this.shipping) return null;
        
        const subtotal = this.getSubtotal();
        
        // Free shipping above threshold
        if (subtotal >= this.freeShippingThreshold) {
            return 0;
        }
        
        return this.shipping.price;
    }
    
    getTotal() {
        const subtotal = this.getSubtotal();
        const discount = this.getDiscount();
        const shipping = this.getShippingCost() || 0;
        
        return subtotal - discount + shipping;
    }
    
    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }
    
    // ==========================================
    // COUPON
    // ==========================================
    
    applyCoupon(code) {
        const coupons = {
            'PETLOVER10': { type: 'percentage', value: 10, description: '10% de desconto' },
            'FRETE20': { type: 'fixed', value: 20, description: 'R$ 20 de desconto' },
            'PRIMEIRA15': { type: 'percentage', value: 15, description: '15% de desconto' },
            'CICLOPET': { type: 'percentage', value: 5, description: '5% de desconto' }
        };
        
        const coupon = coupons[code.toUpperCase()];
        
        if (coupon) {
            this.coupon = { code: code.toUpperCase(), ...coupon };
            this.updateUI();
            return { success: true, message: `Cupom aplicado: ${coupon.description}` };
        } else {
            return { success: false, message: 'Cupom inválido ou expirado' };
        }
    }
    
    removeCoupon() {
        this.coupon = null;
        this.updateUI();
    }
    
    // ==========================================
    // SHIPPING
    // ==========================================
    
    validateCep(cep) {
        // Remove non-digits
        const cleanCep = cep.replace(/\D/g, '');
        
        // Check if it has exactly 8 digits
        if (cleanCep.length !== 8) {
            return { valid: false, message: 'CEP inválido. Use o formato 00000-000' };
        }
        
        // Check if all digits (basic validation)
        if (!/^\d{8}$/.test(cleanCep)) {
            return { valid: false, message: 'CEP deve conter apenas números' };
        }
        
        return { valid: true, cleanCep };
    }
    
    calculateShippingPrice(cep) {
        // Get first digit of CEP to determine region
        const firstDigit = parseInt(cep.charAt(0));
        
        let shippingPrice;
        let shippingName;
        let deliveryTime;
        
        // Pricing based on CEP region
        if (firstDigit >= 0 && firstDigit <= 3) {
            // São Paulo, Rio de Janeiro and nearby regions
            shippingPrice = 9.90;
            shippingName = 'PAC - Região Sudeste';
            deliveryTime = '3-5 dias úteis';
        } else if (firstDigit >= 4 && firstDigit <= 9) {
            // Other regions (further from main hubs)
            shippingPrice = 16.90;
            shippingName = 'PAC - Demais Regiões';
            deliveryTime = '7-12 dias úteis';
        } else {
            // Default fallback
            shippingPrice = 12.90;
            shippingName = 'PAC - Padrão';
            deliveryTime = '5-8 dias úteis';
        }
        
        // Check for free shipping above threshold
        const subtotal = this.getSubtotal();
        if (subtotal >= this.freeShippingThreshold) {
            shippingPrice = 0;
        }
        
        return {
            id: 'calculated',
            name: shippingName,
            time: deliveryTime,
            price: shippingPrice,
            free: shippingPrice === 0,
            cep: cep
        };
    }
    
    calculateShipping(cep) {
        // Validate CEP format
        const validation = this.validateCep(cep);
        
        if (!validation.valid) {
            return Promise.resolve({ success: false, message: validation.message });
        }
        
        const cleanCep = validation.cleanCep;
        
        // Simulate API delay
        return new Promise((resolve) => {
            setTimeout(() => {
                // Calculate shipping based on CEP
                const shippingOption = this.calculateShippingPrice(cleanCep);
                
                // Auto-select this shipping option
                this.shipping = shippingOption;
                this.saveToStorage();
                this.updateUI();
                
                resolve({ 
                    success: true, 
                    shipping: shippingOption,
                    cep: cleanCep,
                    message: shippingOption.free ? 
                        'Frete grátis para sua região!' : 
                        `Frete calculado: R$ ${shippingOption.price.toFixed(2).replace('.', ',')}`
                });
            }, 800);
        });
    }
    
    selectShipping(option) {
        this.shipping = option;
        this.saveToStorage();
        this.updateUI();
    }
    
    // ==========================================
    // UI UPDATES
    // ==========================================
    
    updateUI() {
        this.updateBadge();
        this.updateCartPage();
        this.updateMiniCart();
    }
    
    updateBadge() {
        const badges = document.querySelectorAll('.cart-badge, #cartBadge');
        const count = this.getItemCount();
        
        badges.forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
            
            // Pulse animation
            badge.classList.remove('pulse');
            void badge.offsetWidth; // Trigger reflow
            badge.classList.add('pulse');
        });
        
        // Update items count text
        const itemsCount = document.getElementById('cartItemsCount');
        if (itemsCount) {
            itemsCount.textContent = `(${count} ${count === 1 ? 'item' : 'itens'})`;
        }
    }
    
    updateCartPage() {
        const cartEmpty = document.getElementById('cartEmpty');
        const cartItemsList = document.getElementById('cartItemsList');
        const cartActions = document.getElementById('cartActions');
        const cartSummary = document.getElementById('cartSummary');
        
        if (!cartItemsList) return;
        
        if (this.items.length === 0) {
            // Show empty state
            if (cartEmpty) cartEmpty.style.display = 'block';
            cartItemsList.style.display = 'none';
            if (cartActions) cartActions.style.display = 'none';
            if (cartSummary) cartSummary.classList.remove('visible');
        } else {
            // Show cart items
            if (cartEmpty) cartEmpty.style.display = 'none';
            cartItemsList.style.display = 'flex';
            if (cartActions) cartActions.style.display = 'flex';
            if (cartSummary) cartSummary.classList.add('visible');
            
            // Render items
            this.renderCartItems();
            this.updateSummary();
        }
    }
    
    renderCartItems() {
        const container = document.getElementById('cartItemsList');
        if (!container) return;
        
        // Default fallback image
        const fallbackImage = 'https://placehold.co/100x100/e0e0e0/666666?text=Pet';
        
        container.innerHTML = this.items.map(item => {
            // Ensure image URL is valid
            const imageUrl = item.image && item.image.trim() !== '' ? item.image : fallbackImage;
            
            return `
            <div class="cart-item" data-item-id="${item.id}">
                <div class="cart-item-image">
                    <a href="produto.html?id=${item.id}">
                        <img src="${imageUrl}" alt="${item.name}" onerror="this.src='${fallbackImage}'">
                    </a>
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <a href="produto.html?id=${item.id}" class="cart-item-name">${item.name}</a>
                        <button class="btn-remove-item" data-id="${item.id}" title="Remover">🗑️</button>
                    </div>
                    ${item.variant ? `<span class="cart-item-variant">${item.variant}</span>` : ''}
                    <div class="cart-item-footer">
                        <div class="quantity-selector">
                            <button class="qty-btn qty-minus" data-id="${item.id}" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
                            <input type="number" class="qty-input" value="${item.quantity}" min="1" max="99" data-id="${item.id}">
                            <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
                        </div>
                        <div class="cart-item-price">
                            ${item.originalPrice ? `<span class="price-original">R$ ${item.originalPrice.toFixed(2).replace('.', ',')}</span>` : ''}
                            <span class="price-current">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                        </div>
                    </div>
                </div>
            </div>
        `}).join('');
        
        // Bind quantity events
        this.bindQuantityEvents();
    }
    
    updateSummary() {
        const subtotal = this.getSubtotal();
        const discount = this.getDiscount();
        const shippingCost = this.getShippingCost();
        const total = this.getTotal();
        
        // Subtotal
        const subtotalEl = document.getElementById('subtotalValue');
        if (subtotalEl) {
            subtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        }
        
        // Discount
        const discountRow = document.getElementById('discountRow');
        const discountValue = document.getElementById('discountValue');
        if (discountRow && discountValue) {
            if (discount > 0) {
                discountRow.style.display = 'flex';
                discountValue.textContent = `- R$ ${discount.toFixed(2).replace('.', ',')}`;
            } else {
                discountRow.style.display = 'none';
            }
        }
        
        // Shipping
        const shippingValue = document.getElementById('shippingValue');
        if (shippingValue) {
            if (shippingCost === null) {
                shippingValue.textContent = 'Calcular';
                shippingValue.classList.remove('calculated');
            } else if (shippingCost === 0) {
                shippingValue.textContent = 'Grátis';
                shippingValue.classList.add('calculated');
                shippingValue.style.color = '#4caf50';
            } else {
                shippingValue.textContent = `R$ ${shippingCost.toFixed(2).replace('.', ',')}`;
                shippingValue.classList.add('calculated');
                shippingValue.style.color = '';
            }
        }
        
        // Total
        const totalEl = document.getElementById('totalValue');
        if (totalEl) {
            totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
        }
        
        // Installments
        const installmentEl = document.getElementById('installmentValue');
        if (installmentEl) {
            const installment = total / 12;
            installmentEl.textContent = `R$ ${installment.toFixed(2).replace('.', ',')}`;
        }
        
        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.disabled = this.items.length === 0;
        }
        
        // Free shipping message
        const remainingForFreeShipping = this.freeShippingThreshold - subtotal;
        if (remainingForFreeShipping > 0 && remainingForFreeShipping < this.freeShippingThreshold) {
            // Could show a progress bar or message here
        }
    }
    
    updateMiniCart() {
        const miniCartItems = document.getElementById('miniCartItems');
        const miniCartTotal = document.getElementById('miniCartTotal');
        
        if (!miniCartItems) return;
        
        if (this.items.length === 0) {
            miniCartItems.innerHTML = `
                <div class="mini-cart-empty">
                    <div class="mini-cart-empty-icon">🛒</div>
                    <p>Seu carrinho está vazio</p>
                </div>
            `;
        } else {
            miniCartItems.innerHTML = this.items.map(item => `
                <div class="mini-cart-item" data-item-id="${item.id}">
                    <div class="mini-cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="mini-cart-item-details">
                        <div class="mini-cart-item-name">${item.name}</div>
                        <div class="mini-cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                        <div class="mini-cart-item-qty">Qtd: ${item.quantity}</div>
                    </div>
                    <button class="mini-cart-item-remove" data-id="${item.id}">✕</button>
                </div>
            `).join('');
            
            // Bind mini cart remove events
            miniCartItems.querySelectorAll('.mini-cart-item-remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.removeItem(btn.dataset.id);
                });
            });
        }
        
        if (miniCartTotal) {
            miniCartTotal.textContent = `R$ ${this.getSubtotal().toFixed(2).replace('.', ',')}`;
        }
    }
    
    // ==========================================
    // EVENT BINDINGS
    // ==========================================
    
    bindEvents() {
        // Clear cart button
        const clearBtn = document.getElementById('clearCartBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCart());
        }
        
        // Coupon
        const applyCouponBtn = document.getElementById('applyCouponBtn');
        const couponInput = document.getElementById('couponInput');
        const couponMessage = document.getElementById('couponMessage');
        
        if (applyCouponBtn && couponInput) {
            applyCouponBtn.addEventListener('click', () => {
                const result = this.applyCoupon(couponInput.value);
                if (couponMessage) {
                    couponMessage.textContent = result.message;
                    couponMessage.className = `coupon-message ${result.success ? 'success' : 'error'}`;
                }
            });
            
            couponInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    applyCouponBtn.click();
                }
            });
        }
        
        // Shipping calculator
        const calculateShippingBtn = document.getElementById('calculateShippingBtn');
        const cepInput = document.getElementById('cepInput');
        const shippingOptions = document.getElementById('shippingOptions');
        
        if (calculateShippingBtn && cepInput) {
            // CEP mask (00000-000)
            cepInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 5) {
                    value = value.slice(0, 5) + '-' + value.slice(5, 8);
                }
                e.target.value = value;
                
                // Remove error styling on input
                cepInput.classList.remove('input-error');
                if (shippingOptions) {
                    const errorMsg = shippingOptions.querySelector('.shipping-error');
                    if (errorMsg) errorMsg.remove();
                }
            });
            
            // Calculate shipping on Enter key
            cepInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    calculateShippingBtn.click();
                }
            });
            
            calculateShippingBtn.addEventListener('click', async () => {
                const cep = cepInput.value;
                
                // Clear previous results/errors
                if (shippingOptions) {
                    shippingOptions.innerHTML = '';
                }
                cepInput.classList.remove('input-error');
                
                // Show loading state
                calculateShippingBtn.textContent = 'Calculando...';
                calculateShippingBtn.disabled = true;
                
                const result = await this.calculateShipping(cep);
                
                // Reset button
                calculateShippingBtn.textContent = 'Calcular';
                calculateShippingBtn.disabled = false;
                
                if (result.success) {
                    // Show success message with shipping info
                    if (shippingOptions) {
                        shippingOptions.innerHTML = `
                            <div class="shipping-result success">
                                <div class="shipping-option selected">
                                    <span class="shipping-name">${result.shipping.name}</span>
                                    <span class="shipping-time">${result.shipping.time}</span>
                                    <span class="shipping-price ${result.shipping.free ? 'free' : ''}">
                                        ${result.shipping.free ? 'Grátis' : 'R$ ' + result.shipping.price.toFixed(2).replace('.', ',')}
                                    </span>
                                </div>
                                ${result.shipping.free ? '<p class="free-shipping-msg">🎉 Parabéns! Você ganhou frete grátis!</p>' : ''}
                            </div>
                        `;
                    }
                    
                    this.showToast('Frete Calculado', result.message, 'success');
                } else {
                    // Show error
                    cepInput.classList.add('input-error');
                    
                    if (shippingOptions) {
                        shippingOptions.innerHTML = `
                            <div class="shipping-error">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="15" y1="9" x2="9" y2="15"></line>
                                    <line x1="9" y1="9" x2="15" y2="15"></line>
                                </svg>
                                <span>${result.message}</span>
                            </div>
                        `;
                    }
                    
                    this.showToast('Erro', result.message, 'error');
                }
            });
        }
        
        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (this.items.length === 0) {
                    this.showToast('Carrinho Vazio', 'Adicione produtos ao carrinho antes de finalizar', 'error');
                    return;
                }
                
                // Save cart data and shipping info for checkout page
                this.saveToStorage();
                
                // Save shipping selection if available
                if (this.shipping) {
                    localStorage.setItem('ciclopet_shipping', JSON.stringify(this.shipping));
                }
                
                this.showToast('Checkout', 'Redirecionando para pagamento...', 'success');
                
                // Redirect to checkout page
                setTimeout(() => {
                    window.location.href = 'checkout.html';
                }, 500);
            });
        }
        
        // Recommendation cards
        document.querySelectorAll('.btn-add-rec').forEach(btn => {
            btn.addEventListener('click', () => {
                const product = {
                    id: btn.dataset.id,
                    name: btn.dataset.name,
                    price: btn.dataset.price,
                    image: btn.dataset.image,
                    quantity: 1
                };
                this.addItem(product);
            });
        });
        
        // Mini cart toggle
        this.bindMiniCart();
    }
    
    bindQuantityEvents() {
        // Remove buttons
        document.querySelectorAll('.btn-remove-item').forEach(btn => {
            btn.addEventListener('click', () => {
                this.removeItem(btn.dataset.id);
            });
        });
        
        // Minus buttons
        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const item = this.items.find(i => i.id === id);
                if (item) {
                    this.updateQuantity(id, item.quantity - 1);
                }
            });
        });
        
        // Plus buttons
        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const item = this.items.find(i => i.id === id);
                if (item) {
                    this.updateQuantity(id, item.quantity + 1);
                }
            });
        });
        
        // Input change
        document.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', () => {
                const id = input.dataset.id;
                const newQty = parseInt(input.value) || 1;
                this.updateQuantity(id, newQty);
            });
        });
    }
    
    renderShippingOptions(options) {
        const container = document.getElementById('shippingOptions');
        if (!container) return;
        
        container.innerHTML = options.map((option, index) => `
            <label class="shipping-option ${index === 0 ? 'selected' : ''}" data-shipping-id="${option.id}">
                <input type="radio" name="shipping" value="${option.id}" ${index === 0 ? 'checked' : ''}>
                <span class="shipping-radio"></span>
                <div class="shipping-info">
                    <span class="shipping-name">${option.name}</span>
                    <span class="shipping-time">${option.time}</span>
                </div>
                <span class="shipping-price ${option.free ? 'free' : ''}">
                    ${option.free ? 'Grátis' : `R$ ${option.price.toFixed(2).replace('.', ',')}`}
                </span>
            </label>
        `).join('');
        
        // Select first option
        this.selectShipping(options[0]);
        
        // Bind option events
        container.querySelectorAll('.shipping-option').forEach(option => {
            option.addEventListener('click', () => {
                container.querySelectorAll('.shipping-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                
                const selectedId = option.dataset.shippingId;
                const selectedOption = options.find(o => o.id === selectedId);
                if (selectedOption) {
                    this.selectShipping(selectedOption);
                }
            });
        });
    }
    
    bindMiniCart() {
        const overlay = document.getElementById('miniCartOverlay');
        const miniCart = document.getElementById('miniCart');
        const closeBtn = document.getElementById('miniCartClose');
        const cartIcons = document.querySelectorAll('.cart-icon');
        
        const openMiniCart = () => {
            // Don't open mini cart on cart page
            if (window.location.pathname.includes('carrinho')) return;
            
            overlay?.classList.add('active');
            miniCart?.classList.add('active');
            document.body.classList.add('mini-cart-open');
        };
        
        const closeMiniCart = () => {
            overlay?.classList.remove('active');
            miniCart?.classList.remove('active');
            document.body.classList.remove('mini-cart-open');
        };
        
        // Don't add mini cart toggle on cart page
        if (!window.location.pathname.includes('carrinho')) {
            cartIcons.forEach(icon => {
                icon.addEventListener('click', (e) => {
                    e.preventDefault();
                    openMiniCart();
                });
            });
        }
        
        overlay?.addEventListener('click', closeMiniCart);
        closeBtn?.addEventListener('click', closeMiniCart);
        
        // ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeMiniCart();
            }
        });
    }
    
    // ==========================================
    // ANIMATIONS
    // ==========================================
    
    showAddedAnimation(product) {
        // Update badge with pulse
        const badge = document.querySelector('.cart-badge, #cartBadge');
        if (badge) {
            badge.classList.remove('pulse');
            void badge.offsetWidth;
            badge.classList.add('pulse');
        }
        
        // Show toast
        this.showToast(
            'Produto adicionado!',
            `${product.name} foi adicionado ao carrinho`,
            'success'
        );
        
        // Flying product animation (if product image is available)
        if (product.sourceElement) {
            this.flyToCart(product.sourceElement);
        }
    }
    
    flyToCart(sourceElement) {
        const cartIcon = document.querySelector('.cart-icon');
        if (!cartIcon || !sourceElement) return;
        
        const sourceRect = sourceElement.getBoundingClientRect();
        const targetRect = cartIcon.getBoundingClientRect();
        
        const flyingEl = document.createElement('div');
        flyingEl.className = 'flying-product';
        flyingEl.innerHTML = `<img src="${sourceElement.src}" alt="">`;
        flyingEl.style.left = `${sourceRect.left}px`;
        flyingEl.style.top = `${sourceRect.top}px`;
        
        document.body.appendChild(flyingEl);
        
        // Trigger animation
        requestAnimationFrame(() => {
            flyingEl.style.left = `${targetRect.left}px`;
            flyingEl.style.top = `${targetRect.top}px`;
            flyingEl.style.transform = 'scale(0.2)';
            flyingEl.style.opacity = '0';
        });
        
        setTimeout(() => {
            flyingEl.remove();
        }, 800);
    }
    
    // ==========================================
    // TOAST NOTIFICATIONS
    // ==========================================
    
    showToast(title, message, type = 'success') {
        const container = document.getElementById('toastContainer') || this.createToastContainer();
        
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">✕</button>
        `;
        
        container.appendChild(toast);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        // Auto remove
        setTimeout(() => {
            this.removeToast(toast);
        }, 4000);
    }
    
    removeToast(toast) {
        if (!toast || toast.classList.contains('removing')) return;
        
        toast.classList.add('removing');
        setTimeout(() => {
            toast.remove();
        }, 400);
    }
    
    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }
}

// ==========================================
// GLOBAL CART INSTANCE
// ==========================================

// Initialize cart
const cart = new ShoppingCart();

// Expose globally for other scripts
window.CicloPetCart = cart;

// Global function to add items (can be called from product pages)
window.addToCart = function(product) {
    return cart.addItem(product);
};

// Demo: Removed demo items - cart now loads real items only
document.addEventListener('DOMContentLoaded', () => {
    // Just update UI to show current cart state
    console.log('🛒 Carrinho inicializado. Itens:', cart.items.length);
    if (cart.items.length > 0) {
        console.log('📦 Itens no carrinho:', cart.items);
    }
});
