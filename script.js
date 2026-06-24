// ============ Products Data ============
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "electronics",
        price: 79.99,
        description: "Premium quality wireless headphones with noise cancellation",
        emoji: "🎧",
        rating: "⭐⭐⭐⭐⭐ (256 reviews)"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "electronics",
        price: 199.99,
        description: "Advanced fitness tracking and health monitoring",
        emoji: "⌚",
        rating: "⭐⭐⭐⭐⭐ (189 reviews)"
    },
    {
        id: 3,
        name: "Cotton T-Shirt",
        category: "fashion",
        price: 24.99,
        description: "Comfortable and durable 100% cotton t-shirt",
        emoji: "👕",
        rating: "⭐⭐⭐⭐ (452 reviews)"
    },
    {
        id: 4,
        name: "Running Shoes",
        category: "fashion",
        price: 89.99,
        description: "Lightweight and comfortable shoes for running",
        emoji: "👟",
        rating: "⭐⭐⭐⭐⭐ (378 reviews)"
    },
    {
        id: 5,
        name: "Desk Lamp",
        category: "home",
        price: 44.99,
        description: "LED desk lamp with adjustable brightness",
        emoji: "💡",
        rating: "⭐⭐⭐⭐ (234 reviews)"
    },
    {
        id: 6,
        name: "Bed Pillow",
        category: "home",
        price: 39.99,
        description: "Memory foam pillow for ultimate comfort",
        emoji: "🛏️",
        rating: "⭐⭐⭐⭐⭐ (567 reviews)"
    },
    {
        id: 7,
        name: "Coffee Maker",
        category: "home",
        price: 69.99,
        description: "Brew perfect coffee every morning",
        emoji: "☕",
        rating: "⭐⭐⭐⭐ (312 reviews)"
    },
    {
        id: 8,
        name: "Phone Case",
        category: "electronics",
        price: 19.99,
        description: "Durable protective phone case",
        emoji: "📱",
        rating: "⭐⭐⭐⭐⭐ (623 reviews)"
    }
];

// ============ Global Variables ============
let cart = [];
let currentFilter = 'all';

// ============ DOM Elements ============
const productsGrid = document.getElementById('productsGrid');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const successModal = document.getElementById('successModal');
const cartItems = document.getElementById('cartItems');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutForm = document.getElementById('checkoutFormElement');
const filterButtons = document.querySelectorAll('.filter-btn');

// ============ Initialize App ============
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    renderProducts(products);
    setupEventListeners();
});

// ============ Event Listeners ============
function setupEventListeners() {
    // Cart and Checkout
    cartBtn.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartModal);
    closeCheckout.addEventListener('click', closeCheckoutModal);
    checkoutBtn.addEventListener('click', openCheckout);
    checkoutForm.addEventListener('submit', submitCheckout);

    // Filters
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            const filtered = currentFilter === 'all' 
                ? products 
                : products.filter(p => p.category === currentFilter);
            renderProducts(filtered);
        });
    });

    // Modal close on outside click
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCartModal();
        if (e.target === checkoutModal) closeCheckoutModal();
        if (e.target === successModal) closeSuccessModal();
    });
}

// ============ Product Rendering ============
function renderProducts(productsToRender) {
    productsGrid.innerHTML = '';
    
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">${product.emoji}</div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-rating">${product.rating}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

// ============ Shopping Cart Functions ============
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
    showCartNotification();
}

function updateCart() {
    saveCart();
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

function renderCartItems() {
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        document.getElementById('cartSummary').style.display = 'none';
        checkoutBtn.style.display = 'none';
    } else {
        document.getElementById('cartSummary').style.display = 'block';
        checkoutBtn.style.display = 'block';

        cart.forEach(item => {
            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';
            cartItemEl.innerHTML = `
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <div style="font-weight: 600; width: 80px; text-align: right;">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            `;
            cartItems.appendChild(cartItemEl);
        });

        updateCartSummary();
    }
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 10;
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

// ============ Modal Functions ============
function openCart() {
    cartModal.style.display = 'block';
    renderCartItems();
}

function closeCartModal() {
    cartModal.style.display = 'none';
}

function openCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    cartModal.style.display = 'none';
    checkoutModal.style.display = 'block';
}

function closeCheckoutModal() {
    checkoutModal.style.display = 'none';
}

function closeSuccessModal() {
    successModal.style.display = 'none';
}

// ============ Checkout ============
function submitCheckout(e) {
    e.preventDefault();

    // Get form data
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const zipcode = document.getElementById('zipcode').value;
    const country = document.getElementById('country').value;
    const cardName = document.getElementById('cardName').value;
    const cardNumber = document.getElementById('cardNumber').value;
    const expiry = document.getElementById('expiry').value;
    const cvv = document.getElementById('cvv').value;

    // Validate form
    if (!fullName || !email || !address || !city || !zipcode || !country || 
        !cardName || !cardNumber || !expiry || !cvv) {
        alert('Please fill in all fields');
        return;
    }

    // Validate card details
    if (cardNumber.replace(/\s/g, '').length < 13) {
        alert('Please enter a valid card number');
        return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        alert('Please enter expiry in MM/YY format');
        return;
    }

    if (!/^\d{3}$/.test(cvv)) {
        alert('Please enter a valid CVV');
        return;
    }

    // Process order
    processOrder(fullName);
}

function processOrder(customerName) {
    // Generate order number
    const orderNumber = 'ORD-' + Date.now();

    // Close checkout modal
    closeCheckoutModal();

    // Reset form
    checkoutForm.reset();

    // Clear cart
    cart = [];
    updateCart();

    // Show success modal
    document.getElementById('orderNumber').textContent = `Order ${orderNumber}`;
    successModal.style.display = 'block';

    // Show success message
    console.log(`✓ Order placed successfully for ${customerName}`);
}

// ============ Local Storage ============
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartCount();
    }
}

// ============ Notification ============
function showCartNotification() {
    // Optional: Add a simple visual feedback
    cartBtn.style.transform = 'scale(1.1)';
    setTimeout(() => {
        cartBtn.style.transform = 'scale(1)';
    }, 200);
}

// ============ Format Currency ============
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// ============ Additional Features ============
// Auto-save cart every 30 seconds
setInterval(saveCart, 30000);

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});