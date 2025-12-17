/**
 * CicloPet - Confirmation Page JavaScript
 * Handles order confirmation display, animations, and interactions
 */

class ConfirmationPage {
    constructor() {
        this.order = this.loadOrder();
        this.init();
    }

    init() {
        if (!this.order) {
            this.showNoOrderMessage();
            return;
        }

        this.displayOrderInfo();
        this.displayProducts();
        this.displayAddress();
        this.displayPaymentSummary();
        this.setupShareButtons();
        this.setupCopyLink();
        this.createConfetti();
        this.updateCartBadge();
    }

    // Load order from localStorage
    loadOrder() {
        try {
            const order = localStorage.getItem('ciclopet_last_order');
            return order ? JSON.parse(order) : null;
        } catch (e) {
            console.error('Error loading order:', e);
            return null;
        }
    }

    // Show message when no order is found
    showNoOrderMessage() {
        const main = document.querySelector('.confirmation-page .container');
        if (main) {
            main.innerHTML = `
                <div class="no-order-message" style="text-align: center; padding: 4rem 2rem; background: white; border-radius: 12px; margin-top: 2rem;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🛒</div>
                    <h1 style="color: #333; margin-bottom: 0.5rem;">Nenhum pedido encontrado</h1>
                    <p style="color: #666; margin-bottom: 2rem;">Parece que você ainda não fez nenhum pedido.</p>
                    <a href="../index.html" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 1rem 2rem; background: var(--color-primary, #4CAF50); color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
                        🛍️ Ir às Compras
                    </a>
                </div>
            `;
        }
    }

    // Display order information
    displayOrderInfo() {
        // Order number - show with # prefix
        const orderNumber = document.getElementById('orderNumber');
        if (orderNumber) {
            // The order ID already includes PET-YYYY-XXXXXX format
            orderNumber.textContent = `#${this.order.id}`;
        }

        // Order date
        const orderDate = document.getElementById('orderDate');
        if (orderDate && this.order.date) {
            const date = new Date(this.order.date);
            orderDate.textContent = this.formatDateTime(date);
        }

        // Email
        const orderEmail = document.getElementById('orderEmail');
        if (orderEmail && this.order.customer) {
            orderEmail.textContent = this.order.customer.email || 'cliente@email.com';
        }

        // Delivery date (estimate based on shipping method)
        const deliveryDate = document.getElementById('deliveryDate');
        if (deliveryDate) {
            const estimate = this.calculateDeliveryEstimate();
            deliveryDate.innerHTML = `
                <span class="delivery-icon">🚚</span>
                ${estimate}
            `;
        }
    }

    // Calculate delivery estimate
    calculateDeliveryEstimate() {
        const today = new Date();
        let minDays = 5;
        let maxDays = 7;

        // Check shipping type from order
        if (this.order.shippingType === 'express') {
            minDays = 2;
            maxDays = 3;
        } else if (this.order.shippingType === 'pickup') {
            return 'Disponível para retirada em 1 dia útil';
        }

        const minDate = new Date(today);
        minDate.setDate(minDate.getDate() + minDays);
        
        const maxDate = new Date(today);
        maxDate.setDate(maxDate.getDate() + maxDays);

        return `${this.formatDate(minDate)} - ${this.formatDate(maxDate)}`;
    }

    // Display products
    displayProducts() {
        const productsList = document.getElementById('productsList');
        if (!productsList || !this.order.items || this.order.items.length === 0) return;

        productsList.innerHTML = this.order.items.map((item, index) => `
            <div class="product-item" style="animation-delay: ${0.1 * index}s">
                <div class="product-image">
                    <img src="${item.image || 'https://placehold.co/80x80/e0e0e0/666666?text=Pet'}" alt="${item.name}">
                </div>
                <div class="product-details">
                    <h3 class="product-name">${item.name}</h3>
                    <p class="product-sku">SKU: ${item.sku || 'N/A'}</p>
                    <div class="product-price-qty">
                        <span class="product-price">${this.formatCurrency(item.price)}</span>
                        <span class="product-qty">Qtd: ${item.quantity}</span>
                    </div>
                </div>
                <div class="product-total">
                    ${this.formatCurrency(item.price * item.quantity)}
                </div>
            </div>
        `).join('');
    }

    // Display address
    displayAddress() {
        if (!this.order.address && !this.order.customer) return;

        const address = this.order.address || {};
        const customer = this.order.customer || {};

        const addressName = document.getElementById('addressName');
        const addressStreet = document.getElementById('addressStreet');
        const addressCity = document.getElementById('addressCity');
        const addressCep = document.getElementById('addressCep');
        const addressPhone = document.getElementById('addressPhone');

        if (addressName) {
            addressName.textContent = customer.name || 'Cliente';
        }

        if (addressStreet) {
            const street = address.street || 'Rua não informada';
            const number = address.number || '';
            const complement = address.complement ? ` - ${address.complement}` : '';
            addressStreet.textContent = `${street}, ${number}${complement}`;
        }

        if (addressCity) {
            const neighborhood = address.neighborhood || '';
            const city = address.city || '';
            const state = address.state || '';
            addressCity.textContent = `${neighborhood} - ${city}, ${state}`;
        }

        if (addressCep) {
            addressCep.textContent = `CEP: ${address.cep || '00000-000'}`;
        }

        if (addressPhone) {
            addressPhone.textContent = customer.phone || '(00) 00000-0000';
        }
    }

    // Display payment summary
    displayPaymentSummary() {
        const subtotal = this.order.subtotal || 0;
        const shipping = this.order.shipping || 0;
        const discount = this.order.discount || 0;
        const total = subtotal + shipping - discount;

        // Update summary values
        document.getElementById('summarySubtotal').textContent = this.formatCurrency(subtotal);
        document.getElementById('summaryShipping').textContent = shipping === 0 ? 'Grátis' : this.formatCurrency(shipping);
        
        const discountRow = document.getElementById('discountRow');
        if (discountRow) {
            if (discount > 0) {
                document.getElementById('summaryDiscount').textContent = `- ${this.formatCurrency(discount)}`;
                discountRow.style.display = 'flex';
            } else {
                discountRow.style.display = 'none';
            }
        }
        
        document.getElementById('summaryTotal').textContent = this.formatCurrency(total);

        // Payment method
        const paymentMethod = document.getElementById('paymentMethod');
        const paymentInstallments = document.getElementById('paymentInstallments');

        if (paymentMethod) {
            const method = this.order.paymentMethod || 'credit';
            let icon = '💳';
            let text = 'Cartão de Crédito';

            if (method === 'pix') {
                icon = '📱';
                text = 'PIX';
            } else if (method === 'boleto') {
                icon = '📄';
                text = 'Boleto Bancário';
            }

            paymentMethod.innerHTML = `
                <span class="payment-icon">${icon}</span>
                <span class="payment-text">${text}</span>
            `;
        }

        if (paymentInstallments) {
            if (this.order.paymentMethod === 'credit') {
                const installments = this.order.installments || 1;
                const installmentValue = total / installments;
                paymentInstallments.textContent = installments > 1 
                    ? `${installments}x de ${this.formatCurrency(installmentValue)} sem juros`
                    : 'Pagamento à vista';
                paymentInstallments.style.display = 'block';
            } else if (this.order.paymentMethod === 'pix') {
                paymentInstallments.textContent = '5% de desconto aplicado';
                paymentInstallments.style.display = 'block';
            } else {
                paymentInstallments.textContent = 'Vencimento em 3 dias úteis';
                paymentInstallments.style.display = 'block';
            }
        }
    }

    // Setup share buttons
    setupShareButtons() {
        const orderNumber = this.order.id || 'PET-2025-001234';
        const shareText = `🐾 Acabei de fazer uma compra na CicloPet! Pedido ${orderNumber}`;
        const shareUrl = window.location.href;

        // WhatsApp
        const whatsappBtn = document.querySelector('.share-btn.whatsapp');
        if (whatsappBtn) {
            whatsappBtn.addEventListener('click', () => {
                const url = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
                window.open(url, '_blank');
            });
        }

        // Facebook
        const facebookBtn = document.querySelector('.share-btn.facebook');
        if (facebookBtn) {
            facebookBtn.addEventListener('click', () => {
                const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                window.open(url, '_blank', 'width=600,height=400');
            });
        }

        // Twitter
        const twitterBtn = document.querySelector('.share-btn.twitter');
        if (twitterBtn) {
            twitterBtn.addEventListener('click', () => {
                const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
                window.open(url, '_blank', 'width=600,height=400');
            });
        }
    }

    // Setup copy link button
    setupCopyLink() {
        const copyBtn = document.getElementById('copyLinkBtn');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(window.location.href);
                    this.showToast('Link copiado!', 'success');
                } catch (err) {
                    // Fallback
                    const input = document.createElement('input');
                    input.value = window.location.href;
                    document.body.appendChild(input);
                    input.select();
                    document.execCommand('copy');
                    document.body.removeChild(input);
                    this.showToast('Link copiado!', 'success');
                }
            });
        }
    }

    // Create confetti animation
    createConfetti() {
        const container = document.getElementById('confettiContainer');
        if (!container) return;

        const colors = ['#4CAF50', '#FF9800', '#42A5F5', '#E91E63', '#9C27B0', '#FFEB3B'];
        const shapes = ['square', 'circle'];
        
        // Create confetti pieces
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
                confetti.style.animationDelay = Math.random() * 0.5 + 's';
                
                if (shapes[Math.floor(Math.random() * shapes.length)] === 'circle') {
                    confetti.style.borderRadius = '50%';
                }
                
                confetti.style.width = (Math.random() * 8 + 5) + 'px';
                confetti.style.height = (Math.random() * 8 + 5) + 'px';
                
                container.appendChild(confetti);

                // Remove after animation
                setTimeout(() => {
                    confetti.remove();
                }, 3500);
            }, i * 50);
        }
    }

    // Update cart badge (should be 0 after order)
    updateCartBadge() {
        const badge = document.getElementById('cartBadge');
        if (badge) {
            const cart = JSON.parse(localStorage.getItem('ciclopet_cart') || '[]');
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    // Format currency
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    // Format date
    formatDate(date) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(date);
    }

    // Format date and time
    formatDateTime(date) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date).replace(',', ' às');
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
    new ConfirmationPage();
});
