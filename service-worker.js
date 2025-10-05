// Service Worker for OrionHub PWA
const CACHE_NAME = 'electrotech-hub-v1';
const STATIC_CACHE = 'electrotech-static-v1';
const DYNAMIC_CACHE = 'electrotech-dynamic-v1';

// Files to cache for offline functionality
const STATIC_FILES = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// API endpoints that should be cached
const API_CACHE_PATTERNS = [
    /https:\/\/api\.themoviesdb\.org\/*/,
    /https:\/\/via\.placeholder\.com\/*/
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => cache.addAll(STATIC_FILES))
            .then(() => self.skipWaiting())
            .catch(() => {
                // Silent fail for cache operations
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch event - handle requests with caching strategies
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Handle different types of requests
    if (isStaticAsset(request)) {
        event.respondWith(cacheFirstStrategy(request));
    } else if (isAPIRequest(request)) {
        event.respondWith(networkFirstStrategy(request));
    } else if (isHTMLRequest(request)) {
        event.respondWith(networkFirstWithOfflineFallback(request));
    } else {
        event.respondWith(networkFirstStrategy(request));
    }
});

// Background sync for form submissions
self.addEventListener('sync', (event) => {
    if (event.tag === 'repair-form-sync') {
        event.waitUntil(syncRepairForms());
    } else if (event.tag === 'contact-form-sync') {
        event.waitUntil(syncContactForms());
    }
});

// Push notifications
self.addEventListener('push', (event) => {
    const options = {
        body: event.data ? event.data.text() : 'New update from OrionHub!',
        icon: '/icon-192x192.png',
        badge: '/icon-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'View Details',
                icon: '/icon-96x96.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/icon-96x96.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('OrionHub', options)
    );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Caching Strategies

// Cache-first strategy for static assets
async function cacheFirstStrategy(request) {
    try {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        return new Response('Offline - Content not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Network-first strategy for dynamic content
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline fallback for specific request types
        if (request.destination === 'document') {
            return caches.match('/index.html');
        }
        
        return new Response('Offline - Content not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Network-first with offline fallback for HTML pages
async function networkFirstWithOfflineFallback(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return cached index.html as fallback
        return caches.match('/index.html');
    }
}

// Helper functions
function isStaticAsset(request) {
    return request.url.includes('.css') ||
           request.url.includes('.js') ||
           request.url.includes('.png') ||
           request.url.includes('.jpg') ||
           request.url.includes('.jpeg') ||
           request.url.includes('.svg') ||
           request.url.includes('.ico') ||
           request.url.includes('.woff') ||
           request.url.includes('.woff2');
}

function isAPIRequest(request) {
    return API_CACHE_PATTERNS.some(pattern => pattern.test(request.url));
}

function isHTMLRequest(request) {
    return request.destination === 'document' ||
           request.headers.get('accept')?.includes('text/html');
}

// Background sync functions
async function syncRepairForms() {
    try {
        // Get pending repair forms from IndexedDB or localStorage
        const pendingForms = getPendingRepairForms();
        
        for (const form of pendingForms) {
            try {
                // Attempt to submit to server
                const response = await fetch('https://bitbytelabs.com/api/repair-booking', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(form.data)
                });
                
                if (response.ok) {
                    // Remove from pending forms
                    removePendingRepairForm(form.id);
                    
                    // Notify user
                    showNotification('Repair booking submitted successfully!', 'success');
                }
            } catch (error) {
                // Silent fail for individual form sync
            }
        }
    } catch (error) {
        // Silent fail for background sync
    }
}

async function syncContactForms() {
    try {
        // Get pending contact forms from IndexedDB or localStorage
        const pendingForms = getPendingContactForms();
        
        for (const form of pendingForms) {
            try {
                // Attempt to submit to server
                const response = await fetch('https://bitbytelabs.com/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(form.data)
                });
                
                if (response.ok) {
                    // Remove from pending forms
                    removePendingContactForm(form.id);
                    
                    // Notify user
                    showNotification('Contact form submitted successfully!', 'success');
                }
            } catch (error) {
                // Silent fail for individual form sync
            }
        }
    } catch (error) {
        // Silent fail for background sync
    }
}

// Storage helper functions (using localStorage for simplicity)
function getPendingRepairForms() {
    const forms = localStorage.getItem('pendingRepairForms');
    return forms ? JSON.parse(forms) : [];
}

function removePendingRepairForm(id) {
    const forms = getPendingRepairForms();
    const updatedForms = forms.filter(form => form.id !== id);
    localStorage.setItem('pendingRepairForms', JSON.stringify(updatedForms));
}

function getPendingContactForms() {
    const forms = localStorage.getItem('pendingContactForms');
    return forms ? JSON.parse(forms) : [];
}

function removePendingContactForm(id) {
    const forms = getPendingContactForms();
    const updatedForms = forms.filter(form => form.id !== id);
    localStorage.setItem('pendingContactForms', JSON.stringify(updatedForms));
}

// Notification helper
function showNotification(title, message, type = 'info') {
    const notification = {
        title: title,
        body: message,
        icon: '/icon-192x192.png',
        tag: 'orionhub-notification'
    };
    
    self.registration.showNotification(notification.title, {
        body: notification.body,
        icon: notification.icon,
        tag: notification.tag
    });
}