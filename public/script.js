document.addEventListener('DOMContentLoaded', () => {
    // ... (semua variabel DOM dan state tetap sama) ...
    const productContainer = document.getElementById('product-container');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const customerSelect = document.getElementById('customer-select');
    const notificationModal = document.getElementById('notification-modal');
    const notificationMessage = document.getElementById('notification-message');
    const closeBtn = document.querySelector('.close-btn');

    let cart = [];
    let products = [];
    let customers = [];

    // --- Fungsi Fetch Data dari Backend (URL DIUBAH) ---
    const fetchProducts = async () => {
        try {
            // URL diubah ke endpoint PHP
            const response = await fetch('../api/products.php'); 
            if (!response.ok) throw new Error('Gagal memuat produk.');
            products = await response.json();
            renderProducts();
        } catch (error) {
            showNotification(error.message);
        }
    };

    const fetchCustomers = async () => {
        try {
            // URL diubah ke endpoint PHP
            const response = await fetch('../api/customers.php');
            if (!response.ok) throw new Error('Gagal memuat pelanggan.');
            customers = await response.json();
            renderCustomers();
        } catch (error) {
            showNotification(error.message);
        }
    };

    // ... (semua fungsi render, handler interaksi, dan event listener tetap sama) ...
    const renderProducts = () => { /* ... */ };
    const renderCustomers = () => { /* ... */ };
    const renderCart = () => { /* ... */ };
    const updateCartTotal = () => { /* ... */ };
    const addToCart = (productId) => { /* ... */ };
    const updateCart = (productId, change) => { /* ... */ };
    const removeFromCart = (productId) => { /* ... */ };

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
            // URL diubah ke endpoint PHP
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
                fetchProducts();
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
    
    const showNotification = (message) => { /* ... */ };
    
    // Event Listeners
    productContainer.addEventListener('click', (e) => { /* ... */ });
    cartItemsContainer.addEventListener('click', (e) => { /* ... */ });
    checkoutBtn.addEventListener('click', handleCheckout);
    closeBtn.onclick = () => notificationModal.style.display = 'none';
    window.onclick = (event) => { /* ... */ };

    // --- Inisialisasi ---
    fetchProducts();
    fetchCustomers();
});
