// ============================================
// Product Page JavaScript - CicloPet
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initZoom();
    initQuantitySelector();
    initTabs();
    initSizeSelector();
    initWishlist();
    initAddToCart();
});

// ============================================
// Product Gallery
// ============================================

function initGallery() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('mainImage');
    
    if (!thumbnails.length || !mainImage) return;
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', () => {
            // Update active state
            thumbnails.forEach(t => t.classList.remove('active'));
            thumbnail.classList.add('active');
            
            // Update main image with fade effect
            const newSrc = thumbnail.dataset.image;
            mainImage.style.opacity = '0';
            
            setTimeout(() => {
                mainImage.src = newSrc;
                mainImage.style.opacity = '1';
            }, 200);
        });
    });
}

// ============================================
// Image Zoom on Hover
// ============================================

function initZoom() {
    const container = document.getElementById('zoomContainer');
    const image = document.getElementById('mainImage');
    const lens = document.getElementById('zoomLens');
    const result = document.getElementById('zoomResult');
    
    if (!container || !image || !lens || !result) return;
    
    const zoomLevel = 2.5;
    
    container.addEventListener('mouseenter', () => {
        result.style.backgroundImage = `url('${image.src}')`;
        result.style.backgroundSize = `${image.width * zoomLevel}px ${image.height * zoomLevel}px`;
    });
    
    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        
        // Calculate cursor position
        let x = e.clientX - rect.left;
        let y = e.clientY - rect.top;
        
        // Lens dimensions
        const lensWidth = lens.offsetWidth;
        const lensHeight = lens.offsetHeight;
        
        // Keep lens inside container
        x = Math.max(lensWidth / 2, Math.min(x, rect.width - lensWidth / 2));
        y = Math.max(lensHeight / 2, Math.min(y, rect.height - lensHeight / 2));
        
        // Position lens
        lens.style.left = `${x - lensWidth / 2}px`;
        lens.style.top = `${y - lensHeight / 2}px`;
        
        // Calculate background position for zoom result
        const bgX = ((x - lensWidth / 2) / (rect.width - lensWidth)) * 100;
        const bgY = ((y - lensHeight / 2) / (rect.height - lensHeight)) * 100;
        
        result.style.backgroundPosition = `${bgX}% ${bgY}%`;
    });
}

// ============================================
// Quantity Selector
// ============================================

function initQuantitySelector() {
    const minusBtn = document.getElementById('qtyMinus');
    const plusBtn = document.getElementById('qtyPlus');
    const input = document.getElementById('qtyInput');
    
    if (!minusBtn || !plusBtn || !input) return;
    
    minusBtn.addEventListener('click', () => {
        const value = parseInt(input.value) || 1;
        if (value > 1) {
            input.value = value - 1;
            updateButtonStates();
        }
    });
    
    plusBtn.addEventListener('click', () => {
        const value = parseInt(input.value) || 1;
        const max = parseInt(input.max) || 10;
        if (value < max) {
            input.value = value + 1;
            updateButtonStates();
        }
    });
    
    input.addEventListener('change', () => {
        let value = parseInt(input.value) || 1;
        const min = parseInt(input.min) || 1;
        const max = parseInt(input.max) || 10;
        
        value = Math.max(min, Math.min(value, max));
        input.value = value;
        updateButtonStates();
    });
    
    function updateButtonStates() {
        const value = parseInt(input.value);
        const min = parseInt(input.min) || 1;
        const max = parseInt(input.max) || 10;
        
        minusBtn.disabled = value <= min;
        plusBtn.disabled = value >= max;
    }
    
    updateButtonStates();
}

// ============================================
// Content Tabs
// ============================================

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    if (!tabButtons.length || !tabPanes.length) return;
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.dataset.tab;
            
            // Update active button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Update active pane
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === tabId) {
                    pane.classList.add('active');
                }
            });
        });
    });
    
    // Handle anchor links to tabs
    if (window.location.hash === '#avaliacoes') {
        const reviewsTab = document.querySelector('[data-tab="avaliacoes"]');
        if (reviewsTab) reviewsTab.click();
    }
}

// ============================================
// Size Selector
// ============================================

function initSizeSelector() {
    const sizeButtons = document.querySelectorAll('.size-btn');
    
    sizeButtons.forEach(button => {
        button.addEventListener('click', () => {
            sizeButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
}

// ============================================
// Wishlist Button
// ============================================

function initWishlist() {
    const wishlistBtn = document.querySelector('.btn-wishlist');
    
    if (!wishlistBtn) return;
    
    wishlistBtn.addEventListener('click', () => {
        wishlistBtn.classList.toggle('active');
        
        if (wishlistBtn.classList.contains('active')) {
            showNotification('Produto adicionado aos favoritos!', 'success');
        } else {
            showNotification('Produto removido dos favoritos', 'info');
        }
    });
}

// ============================================
// Add to Cart - Integrated with localStorage
// ============================================

function initAddToCart() {
    const addToCartBtn = document.getElementById('addToCartBtn');
    const buyNowBtn = document.querySelector('.btn-buy-now');
    
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            // Capture product data from page
            const quantity = parseInt(document.getElementById('qtyInput')?.value) || 1;
            const size = document.querySelector('.size-btn.active')?.textContent || '';
            
            // Get product info from page elements
            const productName = document.querySelector('.product-title-main')?.textContent?.trim() || 'Produto';
            const productBrand = document.querySelector('.product-brand')?.textContent?.trim() || '';
            const priceElement = document.querySelector('.price-current-large .value strong');
            const priceDecimal = document.querySelector('.price-current-large .value sup');
            const priceOldElement = document.querySelector('.price-original .value');
            const productImage = document.getElementById('mainImage')?.src || '';
            
            // Parse price
            let price = 0;
            if (priceElement) {
                const priceMain = priceElement.textContent.replace(/\D/g, '');
                const priceCents = priceDecimal?.textContent?.replace(/\D/g, '') || '00';
                price = parseFloat(`${priceMain}.${priceCents}`);
            }
            
            // Parse original price
            let originalPrice = null;
            if (priceOldElement) {
                originalPrice = parseFloat(priceOldElement.textContent.replace('R$', '').replace('.', '').replace(',', '.').trim());
            }
            
            // Get product ID from URL or generate one
            const urlParams = new URLSearchParams(window.location.search);
            const productId = urlParams.get('id') || `prod_${Date.now()}`;
            
            // Create product object
            const product = {
                id: productId,
                name: productName,
                brand: productBrand,
                price: price,
                originalPrice: originalPrice,
                image: productImage,
                variant: size ? `Tamanho: ${size}` : null,
                quantity: quantity
            };
            
            // Add loading state
            addToCartBtn.disabled = true;
            const originalContent = addToCartBtn.innerHTML;
            addToCartBtn.innerHTML = '<span class="loading-spinner"></span> Adicionando...';
            
            setTimeout(() => {
                // Add to localStorage cart
                addToLocalStorageCart(product);
                
                // Update cart badge
                updateCartBadgeFromStorage();
                
                // Reset button with success state
                addToCartBtn.disabled = false;
                addToCartBtn.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Adicionado!
                `;
                addToCartBtn.style.background = '#2e7d32';
                
                // Show success notification
                showNotification(`${quantity}x ${productName}${size ? ` (${size})` : ''} adicionado ao carrinho!`, 'success');
                
                // Reset button after delay
                setTimeout(() => {
                    addToCartBtn.innerHTML = originalContent;
                    addToCartBtn.style.background = '';
                }, 2000);
            }, 600);
        });
    }
    
    if (buyNowBtn) {
        buyNowBtn.addEventListener('click', () => {
            // Trigger add to cart first
            if (addToCartBtn) {
                addToCartBtn.click();
            }
            
            // Then redirect to cart
            setTimeout(() => {
                showNotification('Redirecionando para o carrinho...', 'info');
                setTimeout(() => {
                    window.location.href = 'carrinho.html';
                }, 500);
            }, 700);
        });
    }
}

// ============================================
// LocalStorage Cart Functions
// ============================================

function addToLocalStorageCart(product) {
    const CART_KEY = 'ciclopet_cart';
    
    try {
        // Load existing cart
        let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
        
        // Check if product already exists
        const existingIndex = cart.findIndex(item => item.id === product.id && item.variant === product.variant);
        
        if (existingIndex > -1) {
            // Update quantity
            cart[existingIndex].quantity += product.quantity;
        } else {
            // Add new item
            cart.push({
                id: product.id,
                name: product.name,
                brand: product.brand || null,
                price: product.price,
                originalPrice: product.originalPrice || null,
                image: product.image,
                variant: product.variant || null,
                quantity: product.quantity
            });
        }
        
        // Save to localStorage
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        
        console.log('🛒 Produto adicionado ao carrinho:', product);
        return true;
    } catch (e) {
        console.error('Erro ao salvar no carrinho:', e);
        return false;
    }
}

function updateCartBadgeFromStorage() {
    const CART_KEY = 'ciclopet_cart';
    
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Update all cart badges on page
        const badges = document.querySelectorAll('.cart-badge');
        badges.forEach(badge => {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'flex' : 'none';
            
            // Pulse animation
            badge.style.transform = 'scale(1.4)';
            badge.style.transition = 'transform 0.2s ease';
            setTimeout(() => {
                badge.style.transform = 'scale(1)';
            }, 200);
        });
        
        return totalItems;
    } catch (e) {
        console.error('Erro ao atualizar badge:', e);
        return 0;
    }
}

// Update badge on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadgeFromStorage();
});

// ============================================
// Show Notification
// ============================================

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    const colors = {
        success: '#4CAF50',
        info: '#2196F3',
        error: '#F44336',
        warning: '#FF9800'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        background-color: ${colors[type] || colors.info};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        animation: slideInRight 0.3s ease;
        max-width: 350px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// CSS Animations (add if not present)
// ============================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .loading-spinner {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.6s linear infinite;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    
    .main-image {
        transition: opacity 0.2s ease;
    }
    
    .cart-badge {
        transition: transform 0.2s ease;
    }
`;
document.head.appendChild(style);

console.log('🐾 CicloPet - Product Page Loaded');
