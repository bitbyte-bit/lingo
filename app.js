// PWA and App Functionality
class ElectroTechHub {
    constructor() {
        this.init();
        this.setupEventListeners();
        this.loadMovies();
    }

    init() {
        this.deferredPrompt = null;
        this.installPrompt = document.querySelector('.install-prompt');
        this.installBtn = document.getElementById('install-btn');
        this.navToggle = document.getElementById('nav-toggle');
        this.navMenu = document.getElementById('nav-menu');
        this.movieSearch = document.getElementById('movie-search');
        this.genreFilter = document.getElementById('genre-filter');
        this.movieGrid = document.getElementById('movie-grid');
        this.repairForm = document.getElementById('repair-form');

        // PWA Install Event - Capture the install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
            this.updateInstallButton();
        });

        // App Installed Event - Handle successful installation
        window.addEventListener('appinstalled', () => {
            this.deferredPrompt = null;
            this.hideInstallButton();
            this.showNotification('🎉 OrionHub installed successfully! You can now use it as a native app.', 'success');
        });

        // Check if app is already installed
        this.checkInstallationStatus();

        // Listen for display mode changes
        if (window.matchMedia) {
            window.matchMedia('(display-mode: standalone)').addEventListener('change', (e) => {
                if (e.matches) {
                    this.hideInstallButton();
                }
            });
        }
    }

    setupEventListeners() {
        // Mobile Navigation Toggle
        this.navToggle?.addEventListener('click', () => this.toggleNav());

        // Navigation Links Smooth Scroll
        document.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    this.navMenu.classList.remove('active');
                }
            });
        });

        // PWA Install Button
        this.installBtn?.addEventListener('click', () => this.installApp());

        // Movie Search and Filter
        this.movieSearch?.addEventListener('input', () => this.filterMovies());
        this.genreFilter?.addEventListener('change', () => this.filterMovies());

        // Form Submissions
        this.repairForm?.addEventListener('submit', (e) => this.handleRepairForm(e));
        document.querySelector('.contact-form')?.addEventListener('submit', (e) => this.handleContactForm(e));

        // Category View Buttons - Navigate to category pages
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const category = btn.getAttribute('data-category');
                this.navigateToCategory(category);
            });
        });

        // Service Card Buttons
        document.querySelectorAll('.service-card').forEach(card => {
            const bookBtn = card.querySelector('.btn');
            if (bookBtn) {
                bookBtn.addEventListener('click', () => {
                    const service = card.querySelector('h3').textContent;
                    this.showNotification(`Booking ${service} - Feature coming soon!`, 'success');
                });
            }
        });

        // Install prompt buttons
        document.querySelector('.install-prompt-btn')?.addEventListener('click', () => {
            this.installApp();
        });

        document.querySelector('.install-prompt-dismiss')?.addEventListener('click', () => {
            this.hideInstallPrompt();
        });

        // View all movies button
        document.getElementById('view-all-movies-btn')?.addEventListener('click', () => {
            this.showNotification('🎬 Movie database feature coming soon! Stay tuned for our complete movie collection.', 'success');
        });

        // Movie view buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('movie-view-btn')) {
                const movieId = e.target.getAttribute('data-movie-id');
                this.viewMovieDetails(movieId);
            }
        });

        // Header search functionality
        const headerSearch = document.getElementById('header-search');
        if (headerSearch) {
            headerSearch.addEventListener('input', (e) => {
                const searchTerm = e.target.value;
                if (searchTerm.length > 2) {
                    this.performGlobalSearch(searchTerm);
                }
            });

            headerSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const searchTerm = e.target.value;
                    if (searchTerm.trim()) {
                        this.performGlobalSearch(searchTerm);
                    }
                }
            });
        }
    }

    toggleNav() {
        this.navToggle.classList.toggle('active');
        this.navMenu.classList.toggle('active');
    }

    // PWA Install Functionality
    showInstallButton() {
        if (this.installBtn) {
            this.installBtn.style.display = 'block';
            this.installBtn.disabled = false;
        }
    }

    hideInstallButton() {
        if (this.installBtn) {
            this.installBtn.style.display = 'none';
        }
    }

    setInstallButtonLoading(loading) {
        if (this.installBtn) {
            if (loading) {
                this.installBtn.disabled = true;
                this.installBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Installing...';
            } else {
                this.installBtn.disabled = false;
                this.installBtn.innerHTML = '<i class="fas fa-download"></i> Install App';
            }
        }
    }

    updateInstallButton() {
        if (this.installBtn && this.deferredPrompt) {
            this.installBtn.innerHTML = '<i class="fas fa-download"></i> Install OrionHub';
            this.installBtn.title = 'Install OrionHub as a native app on your device';
        }
    }

    checkInstallationStatus() {
        // Check if running in standalone mode (installed PWA)
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
            this.hideInstallButton();
            return;
        }

        // Check if already installed by checking localStorage or other indicators
        if (localStorage.getItem('orionhub-installed') === 'true') {
            this.hideInstallButton();
            return;
        }

        // Show install button if install prompt is available
        if (this.deferredPrompt) {
            this.showInstallButton();
        }
    }

    showInstallPrompt() {
        if (this.installPrompt) {
            this.installPrompt.classList.add('show');
        }
    }

    hideInstallPrompt() {
        if (this.installPrompt) {
            this.installPrompt.classList.remove('show');
        }
    }

    async installApp() {
        if (!this.deferredPrompt) {
            this.showNotification('Installation not available on this device', 'error');
            return;
        }

        try {
            // Show loading state
            this.setInstallButtonLoading(true);
            
            // Trigger the install prompt
            this.deferredPrompt.prompt();
            
            // Wait for user choice
            const { outcome } = await this.deferredPrompt.userChoice;

            if (outcome === 'accepted') {
                this.deferredPrompt = null;
                this.setInstallButtonLoading(false);
                this.hideInstallButton();
                localStorage.setItem('orionhub-installed', 'true');
                this.showNotification('🎉 Installing OrionHub...', 'success');
            } else {
                this.setInstallButtonLoading(false);
                this.showNotification('Installation cancelled', 'error');
            }
        } catch (error) {
            this.setInstallButtonLoading(false);
            this.showNotification('Installation failed. Please try again.', 'error');
        }
    }

    // Movie Data and Filtering
    async loadMovies() {
        try {
            // Fetch movies from API
            const response = await fetch('/api/movies');
            const data = await response.json();
            
            if (data.success && data.data) {
                this.movies = data.data;
            } else {
                // Fallback to sample data if API fails
                this.movies = [
                    {
                        title: "The Digital Revolution",
                        genre: "sci-fi",
                        rating: "8.5",
                        overview: "A thrilling sci-fi adventure about AI and human connection in a digital world.",
                        poster: "https://via.placeholder.com/300x450/2196F3/FFFFFF?text=Digital+Revolution"
                    },
                    {
                        title: "Comedy Circuit",
                        genre: "comedy",
                        rating: "7.2",
                        overview: "A hilarious comedy about tech entrepreneurs and their wild startup journey.",
                        poster: "https://via.placeholder.com/300x450/FF9800/FFFFFF?text=Comedy+Circuit"
                    },
                    {
                        title: "Action Protocol",
                        genre: "action",
                        rating: "9.1",
                        overview: "High-octane action thriller featuring elite hackers and corporate espionage.",
                        poster: "https://via.placeholder.com/300x450/4CAF50/FFFFFF?text=Action+Protocol"
                    },
                    {
                        title: "The Silent Drama",
                        genre: "drama",
                        rating: "8.8",
                        overview: "A poignant drama exploring the impact of technology on human relationships.",
                        poster: "https://via.placeholder.com/300x450/9C27B0/FFFFFF?text=Silent+Drama"
                    },
                    {
                        title: "Horror Code",
                        genre: "horror",
                        rating: "7.9",
                        overview: "A terrifying horror story about a rogue AI that becomes self-aware.",
                        poster: "https://via.placeholder.com/300x450/F44336/FFFFFF?text=Horror+Code"
                    },
                    {
                        title: "Future Shock",
                        genre: "sci-fi",
                        rating: "8.3",
                        overview: "Exploring the consequences of rapid technological advancement on society.",
                        poster: "https://via.placeholder.com/300x450/607D8B/FFFFFF?text=Future+Shock"
                    }
                ];
            }
        } catch (error) {
            // Fallback to sample data if fetch fails
            console.error('Failed to load movies from API:', error);
            this.movies = [
                {
                    title: "The Digital Revolution",
                    genre: "sci-fi",
                    rating: "8.5",
                    overview: "A thrilling sci-fi adventure about AI and human connection in a digital world.",
                    poster: "https://via.placeholder.com/300x450/2196F3/FFFFFF?text=Digital+Revolution"
                },
                {
                    title: "Comedy Circuit",
                    genre: "comedy",
                    rating: "7.2",
                    overview: "A hilarious comedy about tech entrepreneurs and their wild startup journey.",
                    poster: "https://via.placeholder.com/300x450/FF9800/FFFFFF?text=Comedy+Circuit"
                },
                {
                    title: "Action Protocol",
                    genre: "action",
                    rating: "9.1",
                    overview: "High-octane action thriller featuring elite hackers and corporate espionage.",
                    poster: "https://via.placeholder.com/300x450/4CAF50/FFFFFF?text=Action+Protocol"
                },
                {
                    title: "The Silent Drama",
                    genre: "drama",
                    rating: "8.8",
                    overview: "A poignant drama exploring the impact of technology on human relationships.",
                    poster: "https://via.placeholder.com/300x450/9C27B0/FFFFFF?text=Silent+Drama"
                },
                {
                    title: "Horror Code",
                    genre: "horror",
                    rating: "7.9",
                    overview: "A terrifying horror story about a rogue AI that becomes self-aware.",
                    poster: "https://via.placeholder.com/300x450/F44336/FFFFFF?text=Horror+Code"
                },
                {
                    title: "Future Shock",
                    genre: "sci-fi",
                    rating: "8.3",
                    overview: "Exploring the consequences of rapid technological advancement on society.",
                    poster: "https://via.placeholder.com/300x450/607D8B/FFFFFF?text=Future+Shock"
                }
            ];
        }

        this.displayMovies(this.movies);
    }

    displayMovies(movies) {
        if (!this.movieGrid) return;

        this.movieGrid.innerHTML = movies.map(movie => `
            <div class="movie-card">
                <img src="${movie.poster_url || movie.poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
                <button class="movie-view-btn" data-movie-id="${movie.id}">
                    <i class="fas fa-eye"></i> View Details
                </button>
                <div class="movie-info">
                    <div class="movie-title">${movie.title}</div>
                    <div class="movie-genre">${movie.genre.toUpperCase()}</div>
                    <div class="movie-rating">⭐ ${movie.rating}</div>
                    <div class="movie-overview">${movie.overview}</div>
                </div>
            </div>
        `).join('');
    }

    filterMovies() {
        const searchTerm = this.movieSearch.value.toLowerCase();
        const selectedGenre = this.genreFilter.value;

        const filteredMovies = this.movies.filter(movie => {
            const matchesSearch = movie.title.toLowerCase().includes(searchTerm) ||
                                movie.overview.toLowerCase().includes(searchTerm);
            const matchesGenre = !selectedGenre || movie.genre === selectedGenre;
            
            return matchesSearch && matchesGenre;
        });

        this.displayMovies(filteredMovies);
    }

    // Form Handling
    handleRepairForm(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const repairData = Object.fromEntries(formData);
        
        // Show loading state
        const submitBtn = e.target.querySelector('.btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Booking...';
        submitBtn.disabled = true;

        // Send to backend
        this.submitToBackend('/api/repair-booking', repairData)
            .then(() => {
                this.showNotification('Repair booked successfully! We\'ll contact you soon.', 'success');
                e.target.reset();
            })
            .catch(() => {
                this.showNotification('Booking submitted offline. We\'ll process it when connection is restored.', 'success');
                this.saveForOfflineSync('repair-form-sync', repairData);
                e.target.reset();
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    }

    handleContactForm(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const contactData = Object.fromEntries(formData);
        
        // Show loading state
        const submitBtn = e.target.querySelector('.btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        // Send to backend
        this.submitToBackend('/api/contact', contactData)
            .then(() => {
                this.showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
                e.target.reset();
            })
            .catch(() => {
                this.showNotification('Message submitted offline. We\'ll process it when connection is restored.', 'success');
                this.saveForOfflineSync('contact-form-sync', contactData);
                e.target.reset();
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    }

    // Notification System
    showNotification(message, type = 'success') {
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    // Service Worker Registration
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/service-worker.js')
                    .catch(() => {
                        // Silent fail for service worker registration
                    });
            });
        }
    }

    viewMovieDetails(movieId) {
        const movie = this.movies.find(m => m.id == movieId);
        if (!movie) return;

        // Create movie details modal
        const modal = document.createElement('div');
        modal.className = 'movie-modal';
        const posterUrl = movie.poster_url || movie.poster;
        modal.innerHTML = `
            <div class="movie-modal-content">
                <div class="movie-modal-header">
                    <h2>${movie.title}</h2>
                    <button class="movie-modal-close">&times;</button>
                </div>
                <div class="movie-modal-body">
                    <div class="movie-modal-poster">
                        <img src="${posterUrl}" alt="${movie.title}">
                    </div>
                    <div class="movie-modal-info">
                        <div class="movie-modal-meta">
                            <span class="movie-genre-tag">${movie.genre.toUpperCase()}</span>
                            <span class="movie-rating-large">⭐ ${movie.rating}</span>
                        </div>
                        <p class="movie-overview-large">${movie.overview}</p>
                        <div class="movie-modal-actions">
                            <button class="btn movie-watch-btn">
                                <i class="fas fa-play"></i> Watch Trailer
                            </button>
                            <button class="btn movie-share-btn">
                                <i class="fas fa-share-alt"></i> Share Movie
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal styles
        this.addMovieModalStyles();

        document.body.appendChild(modal);

        // Close modal functionality
        modal.querySelector('.movie-modal-close').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Modal action buttons
        modal.querySelector('.movie-watch-btn').addEventListener('click', () => {
            this.showNotification(`🎬 Playing trailer for "${movie.title}" - Feature coming soon!`, 'success');
        });

        modal.querySelector('.movie-share-btn').addEventListener('click', () => {
            const shareText = `Check out "${movie.title}" - ${movie.overview} (Rating: ${movie.rating}⭐)`;
            if (navigator.share) {
                navigator.share({
                    title: movie.title,
                    text: shareText,
                    url: window.location.href
                });
            } else {
                // Fallback to clipboard
                navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
                this.showNotification('Movie details copied to clipboard!', 'success');
            }
            modal.remove();
        });
    }

    navigateToCategory(category) {
        // Show loading animation
        this.showLoading();

        // Map category names to page URLs
        const categoryPages = {
            'phone-accessories': 'phone-accessories.html',
            'wiring-solutions': 'wiring-solutions.html',
            'gadgets': 'gadgets.html',
            'sounds': 'sounds.html',
            'light-solutions': 'light-solutions.html'
        };

        const targetPage = categoryPages[category];

        if (targetPage) {
            // Navigate to category page after a short delay
            setTimeout(() => {
                window.location.href = targetPage;
            }, 800);
        } else {
            this.showNotification(`Category "${category}" not found!`, 'error');
        }
    }

    showLoading() {
        // Add loading overlay
        const loading = document.createElement('div');
        loading.className = 'page-loading-overlay';
        loading.innerHTML = `
            <div class="loading-spinner-container">
                <div class="loading-spinner"></div>
                <p>Loading products...</p>
            </div>
        `;

        // Add loading styles
        if (!document.querySelector('#page-loading-styles')) {
            const styles = document.createElement('style');
            styles.id = 'page-loading-styles';
            styles.textContent = `
                .page-loading-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(255, 255, 255, 0.95);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 9999;
                    backdrop-filter: blur(10px);
                }

                .loading-spinner-container {
                    text-align: center;
                    color: #2196F3;
                }

                .loading-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #2196F3;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 1rem;
                }

                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                .loading-spinner-container p {
                    font-size: 1.1rem;
                    font-weight: 600;
                    margin: 0;
                }
            `;
            document.head.appendChild(styles);
            }
    
            document.body.appendChild(loading);
        }
    
        performGlobalSearch(searchTerm) {
            // Simple search implementation - in a real app, this would search across all products
            const allProducts = [
                { name: 'Premium Leather Case', category: 'Phone Accessories', url: 'phone-accessories.html' },
                { name: 'Fast Wireless Charger', category: 'Phone Accessories', url: 'phone-accessories.html' },
                { name: 'USB-C to HDMI Cable', category: 'Wiring Solutions', url: 'wiring-solutions.html' },
                { name: 'Ethernet Cable Cat 8', category: 'Wiring Solutions', url: 'wiring-solutions.html' },
                { name: 'Smart Home Hub', category: 'Gadgets', url: 'gadgets.html' },
                { name: 'Mini Drone with Camera', category: 'Gadgets', url: 'gadgets.html' },
                { name: 'Bluetooth Speaker Waterproof', category: 'Audio Solutions', url: 'sounds.html' },
                { name: 'Gaming Headset RGB', category: 'Audio Solutions', url: 'sounds.html' },
                { name: 'Smart LED Strip Lights', category: 'Light Solutions', url: 'light-solutions.html' },
                { name: 'Motion Sensor Light', category: 'Light Solutions', url: 'light-solutions.html' }
            ];
    
            const results = allProducts.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.category.toLowerCase().includes(searchTerm.toLowerCase())
            );
    
            if (results.length > 0) {
                const result = results[0]; // Show first result
                this.showNotification(`Found: ${result.name} in ${result.category}`, 'success');
                setTimeout(() => {
                    window.location.href = result.url;
                }, 1500);
            } else {
                this.showNotification('No products found. Try a different search term.', 'error');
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

    addMovieModalStyles() {
        if (document.querySelector('#movie-modal-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'movie-modal-styles';
        styles.textContent = `
            .movie-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                backdrop-filter: blur(5px);
            }

            .movie-modal-content {
                background: white;
                border-radius: 20px;
                max-width: 800px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
                animation: modalSlideIn 0.3s ease-out;
            }

            @keyframes modalSlideIn {
                from {
                    transform: scale(0.9) translateY(20px);
                    opacity: 0;
                }
                to {
                    transform: scale(1) translateY(0);
                    opacity: 1;
                }
            }

            .movie-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem;
                border-bottom: 1px solid #e0e0e0;
                background: linear-gradient(135deg, #2196F3 0%, #21CBF3 100%);
                color: white;
                border-radius: 20px 20px 0 0;
            }

            .movie-modal-header h2 {
                margin: 0;
                font-size: 1.5rem;
            }

            .movie-modal-close {
                background: none;
                border: none;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: all 0.3s ease;
            }

            .movie-modal-close:hover {
                background: rgba(255, 255, 255, 0.2);
            }

            .movie-modal-body {
                display: grid;
                grid-template-columns: 300px 1fr;
                gap: 2rem;
                padding: 2rem;
            }

            .movie-modal-poster img {
                width: 100%;
                border-radius: 15px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
            }

            .movie-modal-info {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }

            .movie-modal-meta {
                display: flex;
                gap: 1rem;
                align-items: center;
            }

            .movie-genre-tag {
                background: linear-gradient(135deg, #2196F3, #21CBF3);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.9rem;
                font-weight: 600;
            }

            .movie-rating-large {
                font-size: 1.2rem;
                font-weight: 700;
                color: #FF9800;
            }

            .movie-overview-large {
                line-height: 1.6;
                color: #555;
                font-size: 1rem;
            }

            .movie-modal-actions {
                display: flex;
                gap: 1rem;
                margin-top: auto;
            }

            .movie-modal-actions .btn {
                flex: 1;
                padding: 1rem;
                font-size: 1rem;
            }

            .movie-watch-btn {
                background: linear-gradient(135deg, #FF9800, #F57C00);
            }

            .movie-share-btn {
                background: linear-gradient(135deg, #2196F3, #21CBF3);
            }

            @media (max-width: 768px) {
                .movie-modal-body {
                    grid-template-columns: 1fr;
                    gap: 1.5rem;
                    padding: 1.5rem;
                }

                .movie-modal-actions {
                    flex-direction: column;
                }
            }
        `;

        document.head.appendChild(styles);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new ElectroTechHub();
    app.registerServiceWorker();
});

// Add some utility functions for enhanced UX
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(33, 150, 243, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.background = 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)';
        header.style.backdropFilter = 'none';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.product-card, .service-card, .movie-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});