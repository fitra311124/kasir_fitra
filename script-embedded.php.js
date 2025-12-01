// public/script-embedded.php.js

document.addEventListener('DOMContentLoaded', () => {
    // Elemen DOM
    const productContainer = document.getElementById('product-container');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const customerSelect = document.getElementById('customer-select');
    const notificationModal = document.getElementById('notification-modal');
    const notificationMessage = document.getElementById('notification-message');
    const closeBtn = document.querySelector('.close-btn');

    // State Aplikasi
    let cart = [];

    // Fungsi Render Keranjang (Tidak ada fungsi fetchProducts/fetchCustomers lagi)
    const renderCart = () => {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-message">Keranjang kosong.</p>';
            checkoutBtn.disabled = true;
        } else {
            cartItemsContainer.innerHTML = '';
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">Rp ${item.price.toLocaleString('id-ID')} x ${item.quantity}</div>
                    </div>
                    <div class="cart-item-controls">
                        <button class="decrement-btn" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="increment-btn" data-id="${item.id}">+</button>
                        <button class="remove-btn" data-id="${item.id}">&times;</button>
                    </div>
                `;
                cartItemsContainer.appendChild(cartItem);
            });
            checkoutBtn.disabled = false;
        }
        updateCartTotal();
    };

    const updateCartTotal = () => {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalElement.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    };
    
    // --- Fungsi Handler Interaksi ---
    const addToCart = (productId) => {
        const button = document.querySelector(`.product-card button[data-id="${productId}"]`);
        const product = {
            id: parseInt(button.dataset.id),
            name: button.dataset.name,
            price: parseFloat(button.dataset.price),
            stock: parseInt(button.dataset.stock)
        };

        if (!product || product.stock === 0) return;

        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            if (existingItem.quantity < product.stock) {
                existingItem.quantity++;
            } else {
                showNotification('Stok tidak cukup untuk menambah lebih banyak.');
                return;
            }
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        renderCart();
    };

    const updateCart = (productId, change) => {
        const itemIndex = cart.findIndex(item => item.id === parseInt(productId));
        if (itemIndex === -1) return;

        const item = cart[itemIndex];
        const button = document.querySelector(`.product-card button[data-id="${productId}"]`);
        const maxStock = parseInt(button.dataset.stock);
        
        item.quantity += change;

        if (item.quantity <= 0) {
            cart.splice(itemIndex, 1);
        } else if (item.quantity > maxStock) {
            showNotification('Stok tidak cukup.');
            item.quantity = maxStock;
        }
        renderCart();
    };

    const removeFromCart = (productId) => {
        cart = cart.filter(item => item.id !== parseInt(productId));
        renderCart();
    };

    const handleCheckout = async () => {
        const customerId = customerSelect.value;
        if (!customerId) {
            showNotification('Silakan pilih pelanggan terlebih dahulu.');
            return;
        }

        checkoutBtn.disabled = true;
        checkoutBtn.textContent = 'Memproses...';

        const payload = { cart, customerId };

        try {
            // URL checkout tetap menggunakan API
            const response = await fetch('../api/checkout.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok) {
                showNotification(result.message);
                cart = [];
                renderCart();
                // Refresh halaman untuk melihat stok terbaru
                window.location.reload(); 
            } else {
                showNotification(`Error: ${result.message}`);
            }
        } catch (error) {
            showNotification('Terjadi kesalahan saat memproses pembayaran.');
        } finally {
            checkoutBtn.disabled = false;
            checkoutBtn.textContent = 'Bayar';
        }
    };
    
    const showNotification = (message) => {
        notificationMessage.textContent = message;
        notificationModal.style.display = 'block';
    };

    // --- Event Listeners ---
    productContainer.addEventListener('click', (e) => {
        if (e.target.matches('.product-card button:not(:disabled)')) {
            addToCart(e.target.dataset.id);
        }
    });

    cartItemsContainer.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;

        if (e.target.matches('.increment-btn')) updateCart(id, 1);
        if (e.target.matches('.decrement-btn')) updateCart(id, -1);
        if (e.target.matches('.remove-btn')) removeFromCart(id);
    });

    checkoutBtn.addEventListener('click', handleCheckout);
    
    closeBtn.onclick = () => notificationModal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == notificationModal) {
            notificationModal.style.display = 'none';
        }
    };
});
// Kirim data cart & pelanggan ketika checkout
function updateCheckoutHiddenInputs() {
    document.getElementById("cart-data-input").value = JSON.stringify(cart);
    document.getElementById("customer-id-input").value = document.getElementById("customer-select").value;
}

// Panggil tiap kali keranjang diperbarui
function updateCart() {
    renderCart();
    calculateTotal();
    updateCheckoutHiddenInputs(); // ★ tambah fungsi ini
}

