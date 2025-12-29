// Application State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let userBalance = parseFloat(localStorage.getItem('userBalance')) || 0;
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Product Data
const products = [
    {
        id: 1,
        name: "UNBANNED WHATSAPP",
        price: 20,
        description: "Perkhidmatan unbanned WhatsApp",
        category: "service"
    },
    {
        id: 2,
        name: "NOMBOR WHATSAPP MALAYSIA",
        price: 15,
        description: "Nombor WhatsApp Malaysia aktif",
        category: "service"
    }
];

// Premium Packages
const premiumPackages = [
    { id: 1, name: "BASIC", price: 20, duration: "30 hari", features: ["Basic Support", "Standard Speed"] },
    { id: 2, name: "STANDARD", price: 35, duration: "30 hari", features: ["Priority Support", "Faster Speed", "No Ads"] },
    { id: 3, name: "ADVANCED", price: 45, duration: "30 hari", features: ["24/7 Support", "Highest Speed", "All Features"] },
    { id: 4, name: "ULTIMATE", price: 60, duration: "30 hari", features: ["VIP Support", "Ultra Speed", "All Features + Bonus"] }
];

// Auto Payment Function
function processAutoPayment(productId, amount) {
    return new Promise((resolve, reject) => {
        // Simulate TnG API call
        setTimeout(() => {
            const isSuccess = Math.random() > 0.1; // 90% success rate
            
            if (isSuccess) {
                // Create transaction record
                const transaction = {
                    id: Date.now(),
                    productId: productId,
                    amount: amount,
                    date: new Date().toISOString(),
                    status: 'completed',
                    paymentMethod: 'Touch \'n Go AutoPay'
                };
                
                transactions.push(transaction);
                localStorage.setItem('transactions', JSON.stringify(transactions));
                
                // Notify admin via simulated Telegram
                notifyAdmin(transaction);
                
                resolve({
                    success: true,
                    message: 'Payment successful! Check Telegram @boyjutawan for your item.',
                    transactionId: transaction.id
                });
            } else {
                reject({
                    success: false,
                    message: 'Payment failed. Please try again.'
                });
            }
        }, 2000);
    });
}

// Notify Admin
function notifyAdmin(transaction) {
    const userEmail = localStorage.getItem('userEmail');
    const product = products.find(p => p.id === transaction.productId);
    
    const message = `🛒 NEW ORDER
    👤 User: ${userEmail}
    📦 Product: ${product.name}
    💰 Amount: RM${transaction.amount}
    🆔 Transaction ID: ${transaction.id}
    📅 Date: ${new Date(transaction.date).toLocaleString()}
    
    Message: @boyjutawan untuk terima barang`;
    
    console.log('📤 Sending to Telegram @boyjutawan:', message);
    // In real implementation, this would be an API call to Telegram bot
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const cartItem = cart.find(item => item.productId === productId);
    
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({
            productId: productId,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Added to cart!', 'success');
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Removed from cart!', 'info');
}

// Update Cart Count
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        el.textContent = count;
    });
}

// Show Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Top Up Balance
function topUpBalance(amount) {
    userBalance += amount;
    localStorage.setItem('userBalance', userBalance.toString());
    
    // Record transaction
    transactions.push({
        id: Date.now(),
        type: 'topup',
        amount: amount,
        date: new Date().toISOString(),
        status: 'completed'
    });
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    showNotification(`Successfully topped up RM${amount}!`, 'success');
    return userBalance;
}

// Purchase Product
async function purchaseProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        showNotification('Product not found!', 'error');
        return;
    }
    
    if (userBalance < product.price) {
        showNotification('Insufficient balance! Please top up first.', 'error');
        return;
    }
    
    try {
        showNotification('Processing payment via Touch \'n Go AutoPay...', 'info');
        
        const result = await processAutoPayment(productId, product.price);
        
        if (result.success) {
            // Deduct from balance
            userBalance -= product.price;
            localStorage.setItem('userBalance', userBalance.toString());
            
            showNotification(result.message, 'success');
            
            // Remove from cart if exists
            removeFromCart(productId);
            
            // Redirect to transactions page
            setTimeout(() => {
                window.location.href = 'transactions.html';
            }, 2000);
        }
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Purchase Premium
async function purchasePremium(packageId) {
    const premiumPackage = premiumPackages.find(p => p.id === packageId);
    if (!premiumPackage) return;
    
    if (userBalance < premiumPackage.price) {
        showNotification('Insufficient balance! Please top up first.', 'error');
        return;
    }
    
    try {
        showNotification('Processing premium subscription...', 'info');
        
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        userBalance -= premiumPackage.price;
        localStorage.setItem('userBalance', userBalance.toString());
        localStorage.setItem('userPremium', 'true');
        localStorage.setItem('userPremiumLevel', premiumPackage.name);
        localStorage.setItem('userPremiumExpiry', 
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        );
        
        showNotification(`Successfully subscribed to ${premiumPackage.name} Premium!`, 'success');
        
        // Record transaction
        transactions.push({
            id: Date.now(),
            type: 'premium',
            package: premiumPackage.name,
            amount: premiumPackage.price,
            date: new Date().toISOString(),
            status: 'completed'
        });
        localStorage.setItem('transactions', JSON.stringify(transactions));
        
    } catch (error) {
        showNotification('Payment failed! Please try again.', 'error');
    }
}

// Login Check
function checkLogin() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Auto Logout Prevention
function preventAutoLogout() {
    // Keep session alive
    setInterval(() => {
        localStorage.setItem('loginTime', new Date().getTime());
    }, 30 * 60 * 1000); // Every 30 minutes
    
    // Warn before leaving
    window.addEventListener('beforeunload', (e) => {
        if (localStorage.getItem('preventLogout') === 'true') {
            e.preventDefault();
            e.returnValue = '';
        }
    });
}

// Initialize
function initApp() {
    if (checkLogin()) {
        updateCartCount();
        preventAutoLogout();
        
        // Update user info in UI
        const userEmail = localStorage.getItem('userEmail');
        const userBalance = localStorage.getItem('userBalance') || '0';
        const userPremium = localStorage.getItem('userPremium');
        
        const userEmailElements = document.querySelectorAll('.user-email');
        const userBalanceElements = document.querySelectorAll('.user-balance');
        const premiumBadgeElements = document.querySelectorAll('.premium-badge');
        
        userEmailElements.forEach(el => {
            if (el) el.textContent = userEmail;
        });
        
        userBalanceElements.forEach(el => {
            if (el) el.textContent = `RM${parseFloat(userBalance).toFixed(2)}`;
        });
        
        if (userPremium === 'true') {
            premiumBadgeElements.forEach(el => {
                if (el) el.style.display = 'inline-block';
            });
        }
    }
}

// Export functions for use in HTML
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.purchaseProduct = purchaseProduct;
window.purchasePremium = purchasePremium;
window.topUpBalance = topUpBalance;
window.initApp = initApp;
window.checkLogin = checkLogin;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);