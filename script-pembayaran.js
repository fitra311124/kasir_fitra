// public/script-pembayaran.js
document.addEventListener('DOMContentLoaded', () => {
    // Variabel DOM
    const discountInput = document.getElementById('discount');
    const cashInput = document.getElementById('cash');
    const paymentTotal = document.getElementById('payment-total');
    const changeAmount = document.getElementById('change');
    const processPaymentBtn = document.getElementById('process-payment-btn');
    const printReceiptBtn = document.getElementById('print-receipt-btn');

    // Variabel untuk struk
    const receiptId = document.getElementById('receipt-id');
    const receiptDate = document.getElementById('receipt-date');
    const receiptCustomer = document.getElementById('receipt-customer');
    const receiptItems = document.getElementById('receipt-items');
    const receiptSubtotal = document.getElementById('receipt-subtotal');
    const receiptDiscount = document.getElementById('receipt-discount');
    const receiptTotal = document.getElementById('receipt-total');
    const receiptCash = document.getElementById('receipt-cash');
    const receiptChange = document.getElementById('receipt-change');

    let currentTransactionData = null;

    // Fungsi untuk menghitung total dan kembalian
    const calculateSummary = () => {
        const subtotal = cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = parseFloat(discountInput.value) || 0;
        const total = subtotal * (1 - discount / 100);
        const cash = parseFloat(cashInput.value) || 0;
        const change = cash - total;

        paymentTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
        changeAmount.textContent = `Rp ${change.toLocaleString('id-ID')}`;
    };

    // Fungsi untuk memproses pembayaran
    const processPayment = async () => {
        const total = parseFloat(paymentTotal.textContent.replace(/[^\d]/g, ''));
        
        if (isNaN(total) || total <= 0) {
            alert('Total pembayaran tidak valid.');
            return;
        }

        processPaymentBtn.disabled = true;
        processPaymentBtn.textContent = 'Memproses...';

        const payload = { cart: cartData, customerId: customerId };

        try {
            const response = await fetch('../api/checkout.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                currentTransactionData = {
                    ...result.transaction,
                    subtotal: document.getElementById('payment-subtotal').textContent,
                    total: paymentTotal.textContent,
                    cash: cashInput.value,
                    change: changeAmount.textContent,
                    customerName: document.querySelector('.payment-details p strong').nextSibling.textContent.trim()
                };
                
                printReceiptBtn.style.display = 'block';
                processPaymentBtn.style.display = 'none';
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            alert('Terjadi kesalahan saat memproses pembayaran.');
        } finally {
            if (!currentTransactionData) {
                 processPaymentBtn.disabled = false;
                 processPaymentBtn.textContent = 'Bayar';
            }
        }
    };
    
    // Fungsi untuk mencetak struk
    const printReceipt = () => {
        if (!currentTransactionData) return;

        receiptId.textContent = `#${currentTransactionData.id}`;
        receiptDate.textContent = new Date(currentTransactionData.date).toLocaleString('id-ID');
        receiptCustomer.textContent = currentTransactionData.customerName;
        
        receiptItems.innerHTML = '';
        currentTransactionData.items.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.innerHTML = `
                <div>${item.name} x ${item.quantity}</div>
                <div>Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</div>
            `;
            receiptItems.appendChild(itemDiv);
        });

        receiptSubtotal.textContent = currentTransactionData.subtotal;
        receiptDiscount.textContent = discountInput.value + '%';
        receiptTotal.textContent = currentTransactionData.total;
        receiptCash.textContent = `Rp ${parseInt(currentTransactionData.cash).toLocaleString('id-ID')}`;
        receiptChange.textContent = currentTransactionData.change;

        window.print();
    };

    // Event Listeners
    discountInput.addEventListener('input', calculateSummary);
    cashInput.addEventListener('input', calculateSummary);
    processPaymentBtn.addEventListener('click', processPayment);
    printReceiptBtn.addEventListener('click', printReceipt);
});