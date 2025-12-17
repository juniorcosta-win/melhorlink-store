/**
 * CicloPet - Checkout Page JavaScript
 * Handles form validation, payment methods, shipping, and order summary
 */

class CheckoutPage {
    constructor() {
        this.form = document.getElementById('checkoutForm');
        this.cart = this.loadCart();
        this.shippingPrice = 8.00; // Default: Standard
        this.paymentMethod = 'credit';
        this.pixDiscount = 0.05; // 5% discount
        
        this.init();
    }

    init() {
        this.loadCartItems();
        this.setupFormValidation();
        this.setupMasks();
        this.setupCepSearch();
        this.setupShippingOptions();
        this.setupPaymentOptions();
        this.setupCardPreview();
        this.setupPixCopy();
        this.setupFormSubmit();
        this.updateOrderSummary();
        this.updateCartBadge();
    }

    // Load cart from localStorage
    loadCart() {
        try {
            const cart = localStorage.getItem('ciclopet_cart');
            return cart ? JSON.parse(cart) : [];
        } catch (e) {
            console.error('Error loading cart:', e);
            return [];
        }
    }

    // Load cart items into summary
    loadCartItems() {
        const summaryProducts = document.getElementById('summaryProducts');
        if (!summaryProducts) return;

        if (this.cart.length === 0) {
            // Show empty cart message
            const checkoutLayout = document.querySelector('.checkout-layout');
            if (checkoutLayout) {
                checkoutLayout.innerHTML = `
                    <div class="empty-cart-checkout">
                        <div class="empty-icon">🛒</div>
                        <h2>Seu carrinho está vazio</h2>
                        <p>Adicione produtos ao carrinho antes de finalizar a compra.</p>
                        <a href="../index.html" class="btn-back-home">
                            ← Voltar às compras
                        </a>
                    </div>
                `;
            }
            return;
        }

        summaryProducts.innerHTML = this.cart.map(item => `
            <div class="summary-product">
                <div class="product-image">
                    <img src="${item.image || 'https://placehold.co/60x60/e0e0e0/666666?text=Pet'}" alt="${item.name}">
                </div>
                <div class="product-info">
                    <span class="product-name">${item.name}</span>
                    <span class="product-qty">Qtd: ${item.quantity}</span>
                </div>
                <span class="product-price">${this.formatCurrency(item.price * item.quantity)}</span>
            </div>
        `).join('');
    }

    // Update cart badge
    updateCartBadge() {
        const badge = document.getElementById('cartBadge');
        if (badge) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    // Setup form validation
    setupFormValidation() {
        const inputs = this.form.querySelectorAll('.form-input[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    this.validateField(input);
                }
            });
        });
    }

    // Validate individual field
    validateField(input) {
        const errorElement = document.getElementById(`${input.id}Error`);
        let isValid = true;
        let errorMessage = '';

        // Remove previous states
        input.classList.remove('error', 'success');

        // Required check
        if (input.required && !input.value.trim()) {
            isValid = false;
            errorMessage = 'Este campo é obrigatório';
        }

        // Email validation
        if (input.type === 'email' && input.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                isValid = false;
                errorMessage = 'Digite um e-mail válido';
            }
        }

        // Phone validation
        if (input.id === 'phone' && input.value) {
            const phoneClean = input.value.replace(/\D/g, '');
            if (phoneClean.length < 10 || phoneClean.length > 11) {
                isValid = false;
                errorMessage = 'Digite um telefone válido';
            }
        }

        // CEP validation
        if (input.id === 'cep' && input.value) {
            const cepClean = input.value.replace(/\D/g, '');
            if (cepClean.length !== 8) {
                isValid = false;
                errorMessage = 'Digite um CEP válido';
            }
        }

        // Card number validation
        if (input.id === 'cardNumber' && input.value && this.paymentMethod === 'credit') {
            const cardClean = input.value.replace(/\D/g, '');
            if (cardClean.length < 13 || cardClean.length > 19) {
                isValid = false;
                errorMessage = 'Número do cartão inválido';
            }
        }

        // Card expiry validation
        if (input.id === 'cardExpiry' && input.value && this.paymentMethod === 'credit') {
            const [month, year] = input.value.split('/');
            const now = new Date();
            const currentYear = now.getFullYear() % 100;
            const currentMonth = now.getMonth() + 1;
            
            if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
                isValid = false;
                errorMessage = 'Data inválida';
            } else if (parseInt(year) < currentYear || 
                       (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                isValid = false;
                errorMessage = 'Cartão expirado';
            }
        }

        // CVV validation
        if (input.id === 'cardCvv' && input.value && this.paymentMethod === 'credit') {
            const cvvClean = input.value.replace(/\D/g, '');
            if (cvvClean.length < 3 || cvvClean.length > 4) {
                isValid = false;
                errorMessage = 'CVV inválido';
            }
        }

        // Apply validation state
        if (isValid && input.value) {
            input.classList.add('success');
        } else if (!isValid) {
            input.classList.add('error');
        }

        if (errorElement) {
            errorElement.textContent = errorMessage;
        }

        return isValid;
    }

    // Setup input masks
    setupMasks() {
        // Phone mask
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 10) {
                    value = value.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
                } else {
                    value = value.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
                }
                e.target.value = value.trim();
            });
        }

        // CEP mask
        const cepInput = document.getElementById('cep');
        if (cepInput) {
            cepInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                value = value.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
                e.target.value = value;
            });
        }

        // Card number mask
        const cardNumberInput = document.getElementById('cardNumber');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
                e.target.value = value.trim();
                this.updateCardPreview();
            });
        }

        // Card expiry mask
        const cardExpiryInput = document.getElementById('cardExpiry');
        if (cardExpiryInput) {
            cardExpiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
                this.updateCardPreview();
            });
        }

        // CVV mask
        const cardCvvInput = document.getElementById('cardCvv');
        if (cardCvvInput) {
            cardCvvInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
            });
        }

        // Card holder
        const cardHolderInput = document.getElementById('cardHolder');
        if (cardHolderInput) {
            cardHolderInput.addEventListener('input', () => {
                this.updateCardPreview();
            });
        }
    }

    // Setup CEP search (ViaCEP API)
    setupCepSearch() {
        const searchBtn = document.getElementById('searchCepBtn');
        const cepInput = document.getElementById('cep');

        if (searchBtn && cepInput) {
            searchBtn.addEventListener('click', () => this.searchCep());
            cepInput.addEventListener('blur', () => {
                const cepClean = cepInput.value.replace(/\D/g, '');
                if (cepClean.length === 8) {
                    this.searchCep();
                }
            });
        }
    }

    async searchCep() {
        const cepInput = document.getElementById('cep');
        const cep = cepInput.value.replace(/\D/g, '');

        if (cep.length !== 8) {
            this.showToast('Digite um CEP válido', 'error');
            return;
        }

        const searchBtn = document.getElementById('searchCepBtn');
        const originalText = searchBtn.textContent;
        searchBtn.textContent = '...';
        searchBtn.disabled = true;

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();

            if (data.erro) {
                this.showToast('CEP não encontrado', 'error');
                return;
            }

            // Fill form fields
            document.getElementById('address').value = data.logradouro || '';
            document.getElementById('neighborhood').value = data.bairro || '';
            document.getElementById('city').value = data.localidade || '';
            document.getElementById('state').value = data.uf || '';

            // Focus on number field
            document.getElementById('addressNumber').focus();
            
            this.showToast('Endereço preenchido automaticamente!', 'success');
        } catch (error) {
            console.error('Error fetching CEP:', error);
            this.showToast('Erro ao buscar CEP. Tente novamente.', 'error');
        } finally {
            searchBtn.textContent = originalText;
            searchBtn.disabled = false;
        }
    }

    // Setup shipping options
    setupShippingOptions() {
        const shippingInputs = document.querySelectorAll('input[name="shipping"]');
        
        shippingInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.shippingPrice = parseFloat(e.target.dataset.price);
                const label = e.target.dataset.label;
                
                // Update shipping label in summary
                const shippingLabel = document.getElementById('shippingLabel');
                if (shippingLabel) {
                    shippingLabel.textContent = label;
                }
                
                this.updateOrderSummary();
            });
        });
    }

    // Setup payment options
    setupPaymentOptions() {
        const paymentInputs = document.querySelectorAll('input[name="payment"]');
        const creditCardForm = document.getElementById('creditCardForm');
        const pixForm = document.getElementById('pixForm');
        const boletoForm = document.getElementById('boletoForm');
        const discountRow = document.getElementById('discountRow');

        paymentInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.paymentMethod = e.target.value;
                
                // Hide all payment forms
                creditCardForm.classList.add('hidden');
                pixForm.classList.add('hidden');
                boletoForm.classList.add('hidden');
                discountRow.classList.add('hidden');

                // Show selected payment form
                switch (this.paymentMethod) {
                    case 'credit':
                        creditCardForm.classList.remove('hidden');
                        break;
                    case 'pix':
                        pixForm.classList.remove('hidden');
                        discountRow.classList.remove('hidden');
                        break;
                    case 'boleto':
                        boletoForm.classList.remove('hidden');
                        break;
                }

                this.updateOrderSummary();
            });
        });
    }

    // Setup card preview
    setupCardPreview() {
        this.updateCardPreview();
    }

    updateCardPreview() {
        const cardNumber = document.getElementById('cardNumber');
        const cardHolder = document.getElementById('cardHolder');
        const cardExpiry = document.getElementById('cardExpiry');

        const cardNumberPreview = document.getElementById('cardNumberPreview');
        const cardHolderPreview = document.getElementById('cardHolderPreview');
        const cardExpiryPreview = document.getElementById('cardExpiryPreview');
        const cardBrandPreview = document.getElementById('cardBrandPreview');

        if (cardNumberPreview && cardNumber) {
            const value = cardNumber.value || '';
            cardNumberPreview.textContent = value || '•••• •••• •••• ••••';
            
            // Detect card brand
            const brand = this.detectCardBrand(value.replace(/\s/g, ''));
            if (cardBrandPreview) {
                cardBrandPreview.textContent = brand;
            }
        }

        if (cardHolderPreview && cardHolder) {
            cardHolderPreview.textContent = cardHolder.value.toUpperCase() || 'NOME DO TITULAR';
        }

        if (cardExpiryPreview && cardExpiry) {
            cardExpiryPreview.textContent = cardExpiry.value || 'MM/AA';
        }
    }

    detectCardBrand(number) {
        const patterns = {
            visa: /^4/,
            mastercard: /^5[1-5]/,
            amex: /^3[47]/,
            elo: /^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|651|652|655|6516|6550)/,
        };

        for (const [brand, pattern] of Object.entries(patterns)) {
            if (pattern.test(number)) {
                switch (brand) {
                    case 'visa': return '💳 VISA';
                    case 'mastercard': return '💳 MC';
                    case 'amex': return '💳 AMEX';
                    case 'elo': return '💳 ELO';
                }
            }
        }
        return '';
    }

    // Setup PIX copy
    setupPixCopy() {
        const copyBtn = document.getElementById('copyPixBtn');
        const pixCode = document.getElementById('pixCode');

        if (copyBtn && pixCode) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(pixCode.value);
                    this.showToast('Código PIX copiado!', 'success');
                    copyBtn.innerHTML = `
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 6L9 17l-5-5"/>
                        </svg>
                        Copiado!
                    `;
                    setTimeout(() => {
                        copyBtn.innerHTML = `
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                            Copiar
                        `;
                    }, 2000);
                } catch (err) {
                    // Fallback for older browsers
                    pixCode.select();
                    document.execCommand('copy');
                    this.showToast('Código PIX copiado!', 'success');
                }
            });
        }
    }

    // Update order summary
    updateOrderSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = this.shippingPrice;
        let discount = 0;
        
        if (this.paymentMethod === 'pix') {
            discount = subtotal * this.pixDiscount;
        }
        
        const total = subtotal + shipping - discount;

        // Update summary elements
        document.getElementById('summarySubtotal').textContent = this.formatCurrency(subtotal);
        document.getElementById('summaryShipping').textContent = shipping === 0 ? 'Grátis' : this.formatCurrency(shipping);
        document.getElementById('summaryDiscount').textContent = `- ${this.formatCurrency(discount)}`;
        document.getElementById('summaryTotal').textContent = this.formatCurrency(total);

        // Update installments
        const installmentValue = total / 6;
        document.getElementById('installmentValue').textContent = this.formatCurrency(installmentValue);

        // Update PIX discount display
        const pixDiscountValue = document.getElementById('pixDiscountValue');
        if (pixDiscountValue) {
            pixDiscountValue.textContent = this.formatCurrency(subtotal * this.pixDiscount);
        }

        // Update installments select
        this.updateInstallmentsOptions(total);
    }

    updateInstallmentsOptions(total) {
        const select = document.getElementById('installments');
        if (!select) return;

        select.innerHTML = '';
        for (let i = 1; i <= 6; i++) {
            const value = total / i;
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `${i}x de ${this.formatCurrency(value)} sem juros`;
            select.appendChild(option);
        }
    }

    // Setup form submit
    setupFormSubmit() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async handleSubmit(e) {
        e.preventDefault();

        // Validate all required fields
        const requiredFields = this.form.querySelectorAll('.form-input[required]');
        let isFormValid = true;

        requiredFields.forEach(field => {
            // Skip credit card fields if not using credit payment
            if (this.paymentMethod !== 'credit' && 
                ['cardNumber', 'cardHolder', 'cardExpiry', 'cardCvv'].includes(field.id)) {
                return;
            }
            
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });

        // Validate credit card fields if using credit payment
        if (this.paymentMethod === 'credit') {
            const cardFields = ['cardNumber', 'cardHolder', 'cardExpiry', 'cardCvv'];
            cardFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                if (field && !this.validateField(field)) {
                    isFormValid = false;
                }
            });
        }

        if (!isFormValid) {
            this.showToast('Por favor, preencha todos os campos corretamente', 'error');
            // Scroll to first error
            const firstError = this.form.querySelector('.form-input.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
            return;
        }

        // Show loading state
        const submitBtn = document.getElementById('btnCheckout');
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Simulate order processing
        try {
            await this.simulateOrderProcessing();
            
            // Save order to localStorage
            this.saveOrder();
            
            // Clear cart
            localStorage.removeItem('ciclopet_cart');
            
            // Show success message
            this.showToast('Pedido realizado com sucesso! 🎉', 'success');
            
            // Redirect to confirmation page
            setTimeout(() => {
                window.location.href = 'confirmacao.html';
            }, 1500);
            
        } catch (error) {
            console.error('Error processing order:', error);
            this.showToast('Erro ao processar pedido. Tente novamente.', 'error');
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    simulateOrderProcessing() {
        return new Promise((resolve) => {
            setTimeout(resolve, 2000);
        });
    }

    saveOrder() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = this.paymentMethod === 'pix' ? subtotal * this.pixDiscount : 0;
        
        // Get selected shipping type
        const shippingInput = document.querySelector('input[name="shipping"]:checked');
        const shippingType = shippingInput ? shippingInput.value : 'standard';
        const shippingLabel = shippingInput ? shippingInput.dataset.label : 'Frete Padrão';
        
        // Get installments if credit card
        const installmentsSelect = document.getElementById('installments');
        const installments = installmentsSelect ? parseInt(installmentsSelect.value) : 1;
        
        const order = {
            id: this.generateOrderId(),
            date: new Date().toISOString(),
            items: this.cart,
            subtotal: subtotal,
            shipping: this.shippingPrice,
            shippingType: shippingType,
            shippingLabel: shippingLabel,
            discount: discount,
            total: subtotal + this.shippingPrice - discount,
            paymentMethod: this.paymentMethod,
            installments: installments,
            customer: {
                name: document.getElementById('fullName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
            },
            address: {
                cep: document.getElementById('cep').value,
                street: document.getElementById('address').value,
                number: document.getElementById('addressNumber').value,
                complement: document.getElementById('complement').value,
                neighborhood: document.getElementById('neighborhood').value,
                city: document.getElementById('city').value,
                state: document.getElementById('state').value,
            }
        };

        // Save to localStorage
        const orders = JSON.parse(localStorage.getItem('ciclopet_orders') || '[]');
        orders.push(order);
        localStorage.setItem('ciclopet_orders', JSON.stringify(orders));
        localStorage.setItem('ciclopet_last_order', JSON.stringify(order));
    }

    generateOrderId() {
        // Generate a more readable order number: PET-2025-XXXXXX
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 900000) + 100000; // 6 digit random number
        return `PET-${year}-${random}`;
    }

    showOrderConfirmation() {
        const order = JSON.parse(localStorage.getItem('ciclopet_last_order'));
        const checkoutLayout = document.querySelector('.checkout-layout');
        
        if (checkoutLayout && order) {
            // Update progress steps
            document.querySelectorAll('.progress-step').forEach((step, index) => {
                step.classList.remove('active');
                step.classList.add('completed');
            });
            document.querySelectorAll('.progress-line').forEach(line => {
                line.classList.add('completed');
            });

            checkoutLayout.innerHTML = `
                <div class="order-confirmation" style="grid-column: span 2; text-align: center; padding: 3rem; background: white; border-radius: 12px;">
                    <div class="confirmation-icon" style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
                    <h1 style="color: var(--color-primary); margin-bottom: 0.5rem;">Pedido Realizado com Sucesso!</h1>
                    <p style="color: #666; margin-bottom: 2rem;">Obrigado por comprar na CicloPet!</p>
                    
                    <div class="order-details" style="background: #f8f9fa; padding: 1.5rem; border-radius: 8px; max-width: 500px; margin: 0 auto 2rem; text-align: left;">
                        <p style="margin: 0 0 0.5rem;"><strong>Número do pedido:</strong> ${order.id}</p>
                        <p style="margin: 0 0 0.5rem;"><strong>E-mail de confirmação:</strong> ${order.customer.email}</p>
                        <p style="margin: 0 0 0.5rem;"><strong>Forma de pagamento:</strong> ${this.getPaymentLabel(order.paymentMethod)}</p>
                        <p style="margin: 0;"><strong>Total:</strong> ${this.formatCurrency(order.subtotal + order.shipping - order.discount)}</p>
                    </div>

                    ${order.paymentMethod === 'boleto' ? `
                        <div style="background: #fff3e0; padding: 1rem; border-radius: 8px; max-width: 500px; margin: 0 auto 2rem;">
                            <p style="margin: 0; color: #e65100;">📄 O boleto foi enviado para seu e-mail e tem vencimento em 3 dias úteis.</p>
                        </div>
                    ` : ''}

                    ${order.paymentMethod === 'pix' ? `
                        <div style="background: rgba(76, 175, 80, 0.1); padding: 1rem; border-radius: 8px; max-width: 500px; margin: 0 auto 2rem;">
                            <p style="margin: 0; color: var(--color-primary);">📱 Aguardando confirmação do pagamento PIX. Você receberá um e-mail assim que for confirmado.</p>
                        </div>
                    ` : ''}
                    
                    <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                        <a href="../index.html" class="btn-back-home" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 1rem 2rem; background: var(--color-primary); color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
                            Continuar Comprando
                        </a>
                        <a href="#" onclick="window.print()" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 1rem 2rem; background: white; color: #333; text-decoration: none; border-radius: 8px; font-weight: 600; border: 2px solid #e0e0e0;">
                            🖨️ Imprimir
                        </a>
                    </div>
                </div>
            `;
        }
    }

    getPaymentLabel(method) {
        const labels = {
            credit: 'Cartão de Crédito',
            pix: 'PIX',
            boleto: 'Boleto Bancário'
        };
        return labels[method] || method;
    }

    // Format currency
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
            <span class="toast-message">${message}</span>
        `;

        container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new CheckoutPage();
});
