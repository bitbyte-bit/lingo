u// Global Search System
class GlobalSearch {
    constructor() {
        this.searchOverlay = null;
        this.searchInput = null;
        this.searchResults = null;
        this.isOpen = false;
        this.searchTerm = '';
        this.allProducts = [];
        this.searchHistory = JSON.parse(localStorage.getItem('orionhub-search-history') || '[]');

        this.init();
    }

    init() {
        this.createSearchOverlay();
        this.setupKeyboardShortcuts();
        this.loadAllProducts();
        this.setupEventListeners();
    }

    createSearchOverlay() {
        // Create search overlay
        this.searchOverlay = document.createElement('div');
        this.searchOverlay.className = 'global-search-overlay';
        this.searchOverlay.innerHTML = `
            <div class="search-container">
                <div class="search-header">
                    <div class="search-input-wrapper">
                        <i class="fas fa-search search-icon"></i>
                        <input type="text" placeholder="Search products across all categories..." class="global-search-input" autocomplete="off">
                        <button class="search-close-btn">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="search-body">
                    <div class="search-suggestions">
                        <div class="search-history">
                            <h4>Recent Searches</h4>
                            <div class="history-items"></div>
                        </div>
                        <div class="search-results">
                            <h4>Products</h4>
                            <div class="results-items"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add styles
        this.addSearchStyles();

        document.body.appendChild(this.searchOverlay);

        // Get references
        this.searchInput = this.searchOverlay.querySelector('.global-search-input');
        this.searchResults = this.searchOverlay.querySelector('.results-items');
        this.historyContainer = this.searchOverlay.querySelector('.history-items');
    }

    addSearchStyles() {
        if (document.querySelector('#global-search-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'global-search-styles';
        styles.textContent = `
            .global-search-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 10000;
                display: none;
                opacity: 0;
                transition: opacity 0.3s ease;
                backdrop-filter: blur(5px);
            }

            .global-search-overlay.show {
                display: flex;
                align-items: flex-start;
                justify-content: center;
                opacity: 1;
                padding-top: 10vh;
            }

            .search-container {
                background: white;
                border-radius: 15px;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                width: 90%;
                max-width: 600px;
                max-height: 80vh;
                overflow: hidden;
                animation: slideDown 0.3s ease-out;
            }

            @keyframes slideDown {
                from {
                    transform: translateY(-50px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }

            .search-header {
                padding: 1.5rem;
                border-bottom: 1px solid #e0e0e0;
            }

            .search-input-wrapper {
                display: flex;
                align-items: center;
                background: #f8f9fa;
                border-radius: 50px;
                padding: 0.5rem;
                border: 2px solid transparent;
                transition: all 0.3s ease;
            }

            .search-input-wrapper:focus-within {
                border-color: #2196F3;
                background: white;
                box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
            }

            .search-icon {
                color: #666;
                margin-left: 1rem;
                font-size: 1.1rem;
            }

            .global-search-input {
                flex: 1;
                border: none;
                background: transparent;
                padding: 0.8rem 1rem;
                font-size: 1.1rem;
                outline: none;
                color: #333;
            }

            .search-close-btn {
                background: none;
                border: none;
                color: #666;
                font-size: 1.2rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: all 0.3s ease;
                margin-right: 0.5rem;
            }

            .search-close-btn:hover {
                background: #e0e0e0;
                color: #333;
            }

            .search-body {
                max-height: 60vh;
                overflow-y: auto;
            }

            .search-suggestions {
                padding: 1rem;
            }

            .search-history h4,
            .search-results h4 {
                margin: 0 0 1rem 0;
                color: #666;
                font-size: 0.9rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .history-items,
            .results-items {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }

            .search-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 0.8rem;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                text-decoration: none;
                color: inherit;
            }

            .search-item:hover {
                background: #f8f9fa;
            }

            .search-item-image {
                width: 50px;
                height: 50px;
                border-radius: 8px;
                object-fit: cover;
                flex-shrink: 0;
            }

            .search-item-info {
                flex: 1;
            }

            .search-item-name {
                font-weight: 600;
                color: #333;
                font-size: 0.95rem;
                margin-bottom: 0.2rem;
            }

            .search-item-category {
                color: #666;
                font-size: 0.8rem;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .search-item-price {
                font-weight: 700;
                color: #2196F3;
                font-size: 0.9rem;
            }

            .no-results {
                text-align: center;
                color: #666;
                padding: 2rem;
                font-style: italic;
            }

            .search-shortcuts {
                border-top: 1px solid #e0e0e0;
                padding: 1rem;
                background: #f8f9fa;
            }

            .search-shortcuts kbd {
                background: white;
                padding: 0.2rem 0.5rem;
                border-radius: 4px;
                border: 1px solid #ddd;
                font-size: 0.8rem;
                margin: 0 0.2rem;
            }
        `;

        document.head.appendChild(styles);
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+K or Cmd+K to open search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.openSearch();
            }

            // Escape to close search
            if (e.key === 'Escape' && this.isOpen) {
                this.closeSearch();
            }

            // Enter to perform search
            if (e.key === 'Enter' && this.isOpen && this.searchInput === document.activeElement) {
                this.performSearch(this.searchInput.value);
            }
        });
    }

    setupEventListeners() {
        // Close button
        this.searchOverlay.querySelector('.search-close-btn').addEventListener('click', () => {
            this.closeSearch();
        });

        // Search input
        this.searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value;
            this.performSearch(this.searchTerm);
        });

        // Click outside to close
        this.searchOverlay.addEventListener('click', (e) => {
            if (e.target === this.searchOverlay) {
                this.closeSearch();
            }
        });

        // Search history items
        this.searchOverlay.addEventListener('click', (e) => {
            if (e.target.classList.contains('history-item')) {
                const searchTerm = e.target.textContent;
                this.searchInput.value = searchTerm;
                this.performSearch(searchTerm);
            }
        });
    }

    loadAllProducts() {
        // Load all products from all categories
        this.allProducts = [];

        // Sample products for all categories (in a real app, this would be loaded from API)
        const allProductsData = {
            'phone-accessories': [
                { id: 1, name: 'Premium Leather Case', category: 'Phone Accessories', price: 49.99, image: 'https://via.placeholder.com/50x50/4CAF50/FFFFFF?text=Case' },
                { id: 2, name: 'Fast Wireless Charger', category: 'Phone Accessories', price: 29.99, image: 'https://via.placeholder.com/50x50/2196F3/FFFFFF?text=Charger' },
                { id: 3, name: 'Tempered Glass Screen Protector', category: 'Phone Accessories', price: 19.99, image: 'https://via.placeholder.com/50x50/FF9800/FFFFFF?text=Screen' },
                { id: 4, name: 'Bluetooth Earbuds', category: 'Phone Accessories', price: 89.99, image: 'https://via.placeholder.com/50x50/9C27B0/FFFFFF?text=Earbuds' }
            ],
            'wiring-solutions': [
                { id: 5, name: 'USB-C to HDMI Cable', category: 'Wiring Solutions', price: 24.99, image: 'https://via.placeholder.com/50x50/4CAF50/FFFFFF?text=HDMI' },
                { id: 6, name: 'Ethernet Cable Cat 8', category: 'Wiring Solutions', price: 19.99, image: 'https://via.placeholder.com/50x50/2196F3/FFFFFF?text=Ethernet' }
            ],
            'gadgets': [
                { id: 7, name: 'Smart Home Hub', category: 'Gadgets', price: 129.99, image: 'https://via.placeholder.com/50x50/4CAF50/FFFFFF?text=Hub' },
                { id: 8, name: 'Mini Drone with Camera', category: 'Gadgets', price: 199.99, image: 'https://via.placeholder.com/50x50/2196F3/FFFFFF?text=Drone' }
            ],
            'sounds': [
                { id: 9, name: 'Bluetooth Speaker Waterproof', category: 'Audio Solutions', price: 79.99, image: 'https://via.placeholder.com/50x50/4CAF50/FFFFFF?text=Speaker' },
                { id: 10, name: 'Gaming Headset RGB', category: 'Audio Solutions', price: 119.99, image: 'https://via.placeholder.com/50x50/2196F3/FFFFFF?text=Headset' }
            ],
            'light-solutions': [
                { id: 11, name: 'Smart LED Strip Lights', category: 'Light Solutions', price: 39.99, image: 'https://via.placeholder.com/50x50/4CAF50/FFFFFF?text=LED' },
                { id: 12, name: 'Motion Sensor Light', category: 'Light Solutions', price: 24.99, image: 'https://via.placeholder.com/50x50/2196F3/FFFFFF?text=Motion' }
            ]
        };

        Object.keys(allProductsData).forEach(category => {
            this.allProducts.push(...allProductsData[category]);
        });
    }

    openSearch() {
        this.isOpen = true;
        this.searchOverlay.classList.add('show');
        this.displaySearchHistory();
        setTimeout(() => {
            this.searchInput.focus();
        }, 100);
    }

    closeSearch() {
        this.isOpen = false;
        this.searchOverlay.classList.remove('show');
        this.searchInput.value = '';
        this.searchResults.innerHTML = '';
    }

    performSearch(term) {
        if (!term.trim()) {
            this.displaySearchHistory();
            return;
        }

        // Add to search history
        this.addToSearchHistory(term);

        // Filter products
        const results = this.allProducts.filter(product =>
            product.name.toLowerCase().includes(term.toLowerCase()) ||
            product.category.toLowerCase().includes(term.toLowerCase())
        );

        this.displaySearchResults(results, term);
    }

    displaySearchHistory() {
        if (this.searchHistory.length === 0) {
            this.searchResults.innerHTML = '<div class="no-results">Start typing to search products...</div>';
            return;
        }

        const historyHTML = this.searchHistory.map(term => `
            <div class="search-item history-item">
                <i class="fas fa-history"></i>
                <span>${term}</span>
            </div>
        `).join('');

        this.searchResults.innerHTML = `
            <div class="search-history">
                <h4>Recent Searches</h4>
                <div class="history-items">${historyHTML}</div>
            </div>
        `;
    }

    displaySearchResults(results, term) {
        if (results.length === 0) {
            this.searchResults.innerHTML = `<div class="no-results">No products found for "${term}"</div>`;
            return;
        }

        const resultsHTML = results.map(product => `
            <a href="${this.getCategoryUrl(product.category)}" class="search-item">
                <img src="${product.image}" alt="${product.name}" class="search-item-image">
                <div class="search-item-info">
                    <div class="search-item-name">${product.name}</div>
                    <div class="search-item-category">${product.category}</div>
                </div>
                <div class="search-item-price">$${product.price}</div>
            </a>
        `).join('');

        this.searchResults.innerHTML = resultsHTML;
    }

    getCategoryUrl(category) {
        const categoryMap = {
            'Phone Accessories': 'phone-accessories.html',
            'Wiring Solutions': 'wiring-solutions.html',
            'Gadgets': 'gadgets.html',
            'Audio Solutions': 'sounds.html',
            'Light Solutions': 'light-solutions.html'
        };
        return categoryMap[category] || 'index.html';
    }

    addToSearchHistory(term) {
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(t => t !== term);

        // Add to beginning
        this.searchHistory.unshift(term);

        // Keep only last 10 searches
        this.searchHistory = this.searchHistory.slice(0, 10);

        // Save to localStorage
        localStorage.setItem('orionhub-search-history', JSON.stringify(this.searchHistory));
    }
}

// Categories and Products Management
class CategoriesManager {
    constructor() {
        this.currentCategory = this.getCurrentCategory();
        this.products = {};
        this.filteredProducts = [];
        this.globalSearch = new GlobalSearch();

        if (this.currentCategory) {
            this.init();
        }
    }

    getCurrentCategory() {
        const path = window.location.pathname;
        const categoryMatch = path.match(/\/([^\/]+)\.html$/);
        return categoryMatch ? categoryMatch[1] : null;
    }

    init() {
        this.loadProducts();
        this.setupEventListeners();
        this.setupNavigation();
    }

    setupNavigation() {
        // Handle category button clicks from main page
        document.querySelectorAll('.category-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const category = button.getAttribute('data-category');
                this.navigateToCategory(category);
            });
        });
    }

    navigateToCategory(category) {
        // Show loading animation
        this.showLoading();

        // Navigate to category page after a short delay
        setTimeout(() => {
            window.location.href = `${category}.html`;
        }, 500);
    }

    showLoading() {
        // Add loading overlay
        const loading = document.createElement('div');
        loading.className = 'loading-overlay';
        loading.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading products...</p>
            </div>
        `;

        // Add loading styles
        if (!document.querySelector('#loading-styles')) {
            const styles = document.createElement('style');
            styles.id = 'loading-styles';
            styles.textContent = `
                .loading-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(255, 255, 255, 0.9);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 9999;
                    backdrop-filter: blur(5px);
                }
                .loading-spinner {
                    text-align: center;
                    color: #2196F3;
                }
                .loading-spinner i {
                    font-size: 3rem;
                    margin-bottom: 1rem;
                }
                .loading-spinner p {
                    font-size: 1.2rem;
                    font-weight: 600;
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(loading);
    }

    loadProducts() {
        // Sample products data - in a real app, this would come from an API
        this.products = {
            'phone-accessories': [
                {
                    id: 1,
                    name: 'Premium Leather Case',
                    description: 'Genuine leather phone case with card slots and wireless charging support',
                    price: 49.99,
                    rating: 4.8,
                    image: 'https://via.placeholder.com/300x300/4CAF50/FFFFFF?text=Leather+Case',
                    featured: true,
                    category: 'Cases & Protection'
                },
                {
                    id: 2,
                    name: 'Fast Wireless Charger',
                    description: '15W fast wireless charging stand with cooling fan and LED indicator',
                    price: 29.99,
                    rating: 4.6,
                    image: 'https://via.placeholder.com/300x300/2196F3/FFFFFF?text=Wireless+Charger',
                    featured: true,
                    category: 'Charging'
                },
                {
                    id: 3,
                    name: 'Tempered Glass Screen Protector',
                    description: '9H hardness tempered glass with oleophobic coating (2-pack)',
                    price: 19.99,
                    rating: 4.7,
                    image: 'https://via.placeholder.com/300x300/FF9800/FFFFFF?text=Screen+Protector',
                    featured: false,
                    category: 'Screen Protection'
                },
                {
                    id: 4,
                    name: 'Bluetooth Earbuds',
                    description: 'True wireless earbuds with noise cancellation and 24-hour battery life',
                    price: 89.99,
                    rating: 4.5,
                    image: 'https://via.placeholder.com/300x300/9C27B0/FFFFFF?text=Bluetooth+Earbuds',
                    featured: true,
                    category: 'Audio'
                },
                {
                    id: 5,
                    name: 'Car Phone Mount',
                    description: 'Universal car phone holder with wireless charging and auto-clamping',
                    price: 39.99,
                    rating: 4.4,
                    image: 'https://via.placeholder.com/300x300/F44336/FFFFFF?text=Car+Mount',
                    featured: false,
                    category: 'Mounts & Holders'
                },
                {
                    id: 6,
                    name: 'Portable Power Bank',
                    description: '20000mAh power bank with fast charging and multiple USB ports',
                    price: 59.99,
                    rating: 4.6,
                    image: 'https://via.placeholder.com/300x300/607D8B/FFFFFF?text=Power+Bank',
                    featured: true,
                    category: 'Power & Charging'
                }
            ],
            'wiring-solutions': [
                {
                    id: 7,
                    name: 'USB-C to HDMI Cable',
                    description: '4K HDMI cable with USB-C connector for high-resolution display output',
                    price: 24.99,
                    rating: 4.7,
                    image: 'https://via.placeholder.com/300x300/4CAF50/FFFFFF?text=USB-C+HDMI',
                    featured: true,
                    category: 'Video Cables'
                },
                {
                    id: 8,
                    name: 'Ethernet Cable Cat 8',
                    description: '40Gbps high-speed ethernet cable with gold-plated connectors',
                    price: 19.99,
                    rating: 4.8,
                    image: 'https://via.placeholder.com/300x300/2196F3/FFFFFF?text=Ethernet+Cable',
                    featured: true,
                    category: 'Network Cables'
                },
                {
                    id: 9,
                    name: 'Power Strip with USB',
                    description: '6-outlet power strip with 4 USB charging ports and surge protection',
                    price: 34.99,
                    rating: 4.5,
                    image: 'https://via.placeholder.com/300x300/FF9800/FFFFFF?text=Power+Strip',
                    featured: false,
                    category: 'Power Distribution'
                },
                {
                    id: 10,
                    name: 'Audio Adapter Kit',
                    description: 'Complete audio adapter set with 3.5mm, RCA, and optical connectors',
                    price: 29.99,
                    rating: 4.4,
                    image: 'https://via.placeholder.com/300x300/9C27B0/FFFFFF?text=Audio+Adapter',
                    featured: false,
                    category: 'Audio Cables'
                }
            ],
            'gadgets': [
                {
                    id: 11,
                    name: 'Smart Home Hub',
                    description: 'Central hub for all your smart home devices with voice control',
                    price: 129.99,
                    rating: 4.6,
                    image: 'https://via.placeholder.com/300x300/4CAF50/FFFFFF?text=Smart+Hub',
                    featured: true,
                    category: 'Smart Home'
                },
                {
                    id: 12,
                    name: 'Mini Drone with Camera',
                    description: 'Pocket-sized drone with 1080p camera and 15-minute flight time',
                    price: 199.99,
                    rating: 4.3,
                    image: 'https://via.placeholder.com/300x300/2196F3/FFFFFF?text=Mini+Drone',
                    featured: true,
                    category: 'Drones'
                },
                {
                    id: 13,
                    name: 'Fitness Tracker Pro',
                    description: 'Advanced fitness tracker with heart rate monitor and GPS',
                    price: 149.99,
                    rating: 4.7,
                    image: 'https://via.placeholder.com/300x300/FF9800/FFFFFF?text=Fitness+Tracker',
                    featured: true,
                    category: 'Wearables'
                }
            ],
            'sounds': [
                {
                    id: 14,
                    name: 'Bluetooth Speaker Waterproof',
                    description: 'Portable Bluetooth speaker with 360-degree sound and IPX7 waterproof rating',
                    price: 79.99,
                    rating: 4.6,
                    image: 'https://via.placeholder.com/300x300/4CAF50/FFFFFF?text=Bluetooth+Speaker',
                    featured: true,
                    category: 'Portable Speakers'
                },
                {
                    id: 15,
                    name: 'Gaming Headset RGB',
                    description: 'Professional gaming headset with RGB lighting and 7.1 surround sound',
                    price: 119.99,
                    rating: 4.8,
                    image: 'https://via.placeholder.com/300x300/2196F3/FFFFFF?text=Gaming+Headset',
                    featured: true,
                    category: 'Gaming Audio'
                },
                {
                    id: 16,
                    name: 'Studio Microphone',
                    description: 'Professional condenser microphone with shock mount and pop filter',
                    price: 89.99,
                    rating: 4.5,
                    image: 'https://via.placeholder.com/300x300/FF9800/FFFFFF?text=Studio+Mic',
                    featured: false,
                    category: 'Recording Equipment'
                }
            ],
            'light-solutions': [
                {
                    id: 17,
                    name: 'Smart LED Strip Lights',
                    description: 'RGB LED strip lights with app control and music synchronization',
                    price: 39.99,
                    rating: 4.7,
                    image: 'https://via.placeholder.com/300x300/4CAF50/FFFFFF?text=LED+Strip',
                    featured: true,
                    category: 'Smart Lighting'
                },
                {
                    id: 18,
                    name: 'Motion Sensor Light',
                    description: 'Battery-powered motion sensor light with adjustable sensitivity',
                    price: 24.99,
                    rating: 4.4,
                    image: 'https://via.placeholder.com/300x300/2196F3/FFFFFF?text=Motion+Light',
                    featured: false,
                    category: 'Security Lighting'
                },
                {
                    id: 19,
                    name: 'Desk Lamp with Wireless Charging',
                    description: 'Modern desk lamp with integrated wireless phone charger and USB ports',
                    price: 69.99,
                    rating: 4.6,
                    image: 'https://via.placeholder.com/300x300/FF9800/FFFFFF?text=Desk+Lamp',
                    featured: true,
                    category: 'Desk Lighting'
                }
            ]
        };

        if (this.currentCategory && this.products[this.currentCategory]) {
            this.filteredProducts = [...this.products[this.currentCategory]];
            this.displayProducts(this.filteredProducts);
        }
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('product-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterProducts(e.target.value);
            });
        }

        // Sort functionality
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortProducts(e.target.value);
            });
        }

        // Search toggle button
        document.addEventListener('click', (e) => {
            if (e.target.closest('#search-toggle')) {
                e.preventDefault();
                this.globalSearch.openSearch();
            }
        });

        // Product button interactions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-add-cart')) {
                const productId = e.target.getAttribute('data-product-id');
                this.addToCart(productId);
            } else if (e.target.classList.contains('btn-wishlist')) {
                const productId = e.target.getAttribute('data-product-id');
                this.toggleWishlist(productId);
            } else if (e.target.classList.contains('btn-share')) {
                const productId = e.target.getAttribute('data-product-id');
                this.shareProduct(productId);
            } else if (e.target.classList.contains('btn-buy')) {
                const productId = e.target.getAttribute('data-product-id');
                this.buyProduct(productId);
            }
        });
    }

    displayProducts(products) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        productsGrid.innerHTML = products.map(product => `
            <div class="product-item">
                <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-rating">⭐ ${product.rating}</div>
                    <div class="product-description">${product.description}</div>
                    <div class="product-price">$${product.price}</div>
                    <div class="product-actions">
                        <button class="btn-add-cart" data-product-id="${product.id}">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="btn-wishlist" data-product-id="${product.id}">
                            <i class="far fa-heart"></i>
                        </button>
                        <button class="btn-share" data-product-id="${product.id}" title="Share this product">
                            <i class="fas fa-share-alt"></i>
                        </button>
                        <button class="btn-buy" data-product-id="${product.id}" title="Buy this product">
                            <i class="fab fa-whatsapp"></i> Buy Now
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    filterProducts(searchTerm) {
        if (!searchTerm) {
            this.filteredProducts = [...this.products[this.currentCategory]];
        } else {
            const term = searchTerm.toLowerCase();
            this.filteredProducts = this.products[this.currentCategory].filter(product =>
                product.name.toLowerCase().includes(term) ||
                product.description.toLowerCase().includes(term) ||
                product.category.toLowerCase().includes(term)
            );
        }
        this.displayProducts(this.filteredProducts);
    }

    sortProducts(sortBy) {
        const products = [...this.filteredProducts];

        switch (sortBy) {
            case 'price-low':
                products.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                products.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                products.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                products.sort((a, b) => b.id - a.id);
                break;
            default:
                // Featured items first, then by ID
                products.sort((a, b) => {
                    if (a.featured && !b.featured) return -1;
                    if (!a.featured && b.featured) return 1;
                    return a.id - b.id;
                });
        }

        this.displayProducts(products);
    }

    addToCart(productId) {
        // Get product details
        const product = this.products[this.currentCategory].find(p => p.id == productId);
        if (!product) return;

        // Get existing cart
        let cart = JSON.parse(localStorage.getItem('orionhub-cart') || '[]');

        // Add product to cart
        cart.push({
            ...product,
            quantity: 1,
            addedAt: new Date().toISOString()
        });

        // Save cart
        localStorage.setItem('orionhub-cart', JSON.stringify(cart));

        // Show notification
        this.showNotification(`✅ ${product.name} added to cart!`, 'success');

        // Update cart count in header (if implemented)
        this.updateCartCount();
    }

    toggleWishlist(productId) {
        const product = this.products[this.currentCategory].find(p => p.id == productId);
        if (!product) return;

        // Get existing wishlist
        let wishlist = JSON.parse(localStorage.getItem('orionhub-wishlist') || '[]');
        const existingIndex = wishlist.findIndex(item => item.id == productId);

        if (existingIndex >= 0) {
            // Remove from wishlist
            wishlist.splice(existingIndex, 1);
            this.showNotification(`💔 ${product.name} removed from wishlist`, 'error');
        } else {
            // Add to wishlist
            wishlist.push(product);
            this.showNotification(`❤️ ${product.name} added to wishlist`, 'success');
        }

        // Save wishlist
        localStorage.setItem('orionhub-wishlist', JSON.stringify(wishlist));

        // Update heart icon
        this.updateWishlistIcon(productId, existingIndex < 0);
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('orionhub-cart') || '[]');
        const count = cart.reduce((total, item) => total + item.quantity, 0);

        // Update cart count display (if implemented)
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = count;
            cartCountElement.style.display = count > 0 ? 'block' : 'none';
        }
    }

    // Backend Communication Methods
    async submitToBackend(endpoint, data) {
        try {
            const response = await fetch(`https://bitbytelabs.com${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    ...data,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                    url: window.location.href
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    saveForOfflineSync(syncTag, data) {
        const offlineData = JSON.parse(localStorage.getItem('orionhub-offline-sync') || '[]');
        offlineData.push({
            id: Date.now() + Math.random(),
            tag: syncTag,
            data: data,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('orionhub-offline-sync', JSON.stringify(offlineData));

        // Register for background sync if supported
        if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
            navigator.serviceWorker.ready.then(registration => {
                return registration.sync.register(syncTag);
            });
        }
    }

    buyProduct(productId) {
        const product = this.products[this.currentCategory]?.find(p => p.id == productId);
        if (!product) return;

        // WhatsApp phone number
        const phoneNumber = '+256744759181';

        // Create the message with product details
        const message = `Hello OrionHub! I want to buy ${product.name}.

Product Details:
- Name: ${product.name}
- Description: ${product.description}
- Price: $${product.price}
- Category: ${product.category}
- Product ID: ${product.id}

Please contact me to complete this purchase. Thank you!`;

        // Encode the message for URL
        const encodedMessage = encodeURIComponent(message);

        // Create WhatsApp URL
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        // Open WhatsApp
        window.open(whatsappUrl, '_blank');

        // Show confirmation notification
        this.showNotification(`📱 Opening WhatsApp to purchase ${product.name}...`, 'success');
    }

    updateWishlistIcon(productId, isWishlisted) {
        const button = document.querySelector(`[data-product-id="${productId}"].btn-wishlist`);
        if (button) {
            const icon = button.querySelector('i');
            if (isWishlisted) {
                icon.className = 'fas fa-heart';
                button.style.color = '#E91E63';
            } else {
                icon.className = 'far fa-heart';
                button.style.color = '#666';
            }
        }
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('orionhub-cart') || '[]');
        const count = cart.reduce((total, item) => total + item.quantity, 0);

        // Update cart count display (if implemented)
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = count;
            cartCountElement.style.display = count > 0 ? 'block' : 'none';
        }
    }

    shareProduct(productId) {
        const product = this.products[this.currentCategory]?.find(p => p.id == productId);
        if (!product) return;

        const url = `${window.location.origin}${window.location.pathname}?product=${productId}`;
        const title = `Check out ${product.name} - OrionHub`;
        const text = `Great deal on ${product.name}: ${product.description} - Only $${product.price}!`;

        // Check if Web Share API is available
        if (navigator.share) {
            navigator.share({
                title: title,
                text: text,
                url: url
            }).then(() => {
                this.showNotification('Product shared successfully!', 'success');
            }).catch((error) => {
                this.fallbackShare(url, title, text);
            });
        } else {
            this.fallbackShare(url, title, text);
        }
    }

    fallbackShare(url, title, text) {
        // Create share modal with social media options
        const shareModal = document.createElement('div');
        shareModal.className = 'share-modal';
        shareModal.innerHTML = `
            <div class="share-content">
                <div class="share-header">
                    <h3>Share this product</h3>
                    <button class="share-close">&times;</button>
                </div>
                <div class="share-options">
                    <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}" target="_blank" class="share-option twitter">
                        <i class="fab fa-twitter"></i>
                        <span>Twitter</span>
                    </a>
                    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" class="share-option facebook">
                        <i class="fab fa-facebook-f"></i>
                        <span>Facebook</span>
                    </a>
                    <a href="https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}" target="_blank" class="share-option whatsapp">
                        <i class="fab fa-whatsapp"></i>
                        <span>WhatsApp</span>
                    </a>
                    <a href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${url}`)}" class="share-option email">
                        <i class="fas fa-envelope"></i>
                        <span>Email</span>
                    </a>
                    <button class="share-option copy-link" onclick="copyToClipboard('${url}')">
                        <i class="fas fa-link"></i>
                        <span>Copy Link</span>
                    </button>
                </div>
            </div>
        `;

        // Add share modal styles
        this.addShareModalStyles();

        document.body.appendChild(shareModal);

        // Close modal functionality
        shareModal.querySelector('.share-close').addEventListener('click', () => {
            shareModal.remove();
        });

        shareModal.addEventListener('click', (e) => {
            if (e.target === shareModal) {
                shareModal.remove();
            }
        });
    }

    addShareModalStyles() {
        if (document.querySelector('#share-modal-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'share-modal-styles';
        styles.textContent = `
            .share-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                backdrop-filter: blur(5px);
            }

            .share-content {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                max-width: 400px;
                width: 90%;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            }

            .share-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
            }

            .share-header h3 {
                margin: 0;
                color: #333;
            }

            .share-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                color: #666;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: all 0.3s ease;
            }

            .share-close:hover {
                background: #f0f0f0;
                color: #333;
            }

            .share-options {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 1rem;
            }

            .share-option {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 1rem;
                border-radius: 10px;
                text-decoration: none;
                color: white;
                font-weight: 500;
                transition: all 0.3s ease;
                border: none;
                cursor: pointer;
                font-size: 0.9rem;
            }

            .share-option:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            }

            .share-option i {
                font-size: 1.5rem;
                margin-bottom: 0.5rem;
            }

            .share-option.twitter { background: #1DA1F2; }
            .share-option.facebook { background: #1877F2; }
            .share-option.whatsapp { background: #25D366; }
            .share-option.email { background: #666; }
            .share-option.copy-link { background: #2196F3; }

            @media (max-width: 480px) {
                .share-options {
                    grid-template-columns: 1fr;
                }
            }
        `;

        document.head.appendChild(styles);
    }

    showNotification(message, type = 'success') {
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            ${message}
        `;

        // Add notification styles if not exists
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #4CAF50;
                    color: white;
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    z-index: 1000;
                    transform: translateX(100%);
                    transition: transform 0.3s ease;
                    font-weight: 500;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                }
                .notification.success {
                    background: #4CAF50;
                }
                .notification.error {
                    background: #f44336;
                }
                .notification.show {
                    transform: translateX(0);
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);

        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 100);

        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('orionhub-cart') || '[]');
        const count = cart.reduce((total, item) => total + item.quantity, 0);

        // Update cart count display (if implemented)
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = count;
            cartCountElement.style.display = count > 0 ? 'block' : 'none';
        }
    }
}

// Global utility functions
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Link copied to clipboard!', 'success');
        }).catch(() => {
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showNotification('Link copied to clipboard!', 'success');
        } else {
            showNotification('Failed to copy link', 'error');
        }
    } catch (err) {
        showNotification('Failed to copy link', 'error');
    }

    document.body.removeChild(textArea);
}

function showNotification(message, type = 'success') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        ${message}
    `;

    // Add notification styles if not exists
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: #4CAF50;
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                z-index: 1000;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                font-weight: 500;
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            }
            .notification.success {
                background: #4CAF50;
            }
            .notification.error {
                background: #f44336;
            }
            .notification.show {
                transform: translateX(0);
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 100);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Initialize categories manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CategoriesManager();
});