// Lingo Chatbot System
class LingoChatbot {
    constructor() {
        this.isOpen = false;
        this.messageHistory = [];
        this.currentPage = this.getCurrentPage();
        this.waitingForResponse = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.hideBadgeAfterDelay();
    }

    setupEventListeners() {
        // Toggle chatbot
        document.getElementById('chatbot-toggle')?.addEventListener('click', () => {
            this.toggleChatbot();
        });

        // Close chatbot
        document.getElementById('chatbot-close')?.addEventListener('click', () => {
            this.closeChatbot();
        });

        // Send message
        document.getElementById('chatbot-send')?.addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key to send message
        document.getElementById('chatbot-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Suggestion buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-btn')) {
                const message = e.target.getAttribute('data-message');
                this.handleSuggestion(message);
            }
        });

        // Click outside to close
        document.addEventListener('click', (e) => {
            const chatbotWindow = document.getElementById('chatbot-window');
            if (this.isOpen && !chatbotWindow?.contains(e.target) && !e.target.closest('#chatbot-toggle')) {
                this.closeChatbot();
            }
        });
    }

    toggleChatbot() {
        const chatbotWindow = document.getElementById('chatbot-window');
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        this.isOpen = true;
        const chatbotWindow = document.getElementById('chatbot-window');
        chatbotWindow?.classList.add('show');

        // Hide badge when opened
        this.hideBadge();

        // Focus on input after animation
        setTimeout(() => {
            document.getElementById('chatbot-input')?.focus();
        }, 300);
    }

    closeChatbot() {
        this.isOpen = false;
        const chatbotWindow = document.getElementById('chatbot-window');
        chatbotWindow?.classList.remove('show');

        // Clear input
        const input = document.getElementById('chatbot-input');
        if (input) input.value = '';
    }

    sendMessage() {
        const input = document.getElementById('chatbot-input');
        const message = input?.value.trim();

        if (!message || this.waitingForResponse) return;

        // Add user message
        this.addMessage(message, 'user');
        this.messageHistory.push({ type: 'user', message });

        // Clear input
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Process message and get response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
            this.messageHistory.push({ type: 'bot', message: response });
        }, 1000 + Math.random() * 1500); // Random delay 1-2.5s
    }

    handleSuggestion(message) {
        this.addMessage(message, 'user');
        this.messageHistory.push({ type: 'user', message });

        // Show typing indicator
        this.showTypingIndicator();

        // Process suggestion and get response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
            this.messageHistory.push({ type: 'bot', message: response });
        }, 800 + Math.random() * 1000);
    }

    addMessage(message, sender) {
        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';

        if (sender === 'bot') {
            avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
        } else {
            avatarDiv.innerHTML = '<i class="fas fa-user"></i>';
        }

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        // Convert line breaks and URLs to clickable links
        const formattedMessage = this.formatMessage(message);
        contentDiv.innerHTML = `<p>${formattedMessage}</p>`;

        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    formatMessage(message) {
        // Convert URLs to clickable links
        return message.replace(
            /(https?:\/\/[^\s]+)/g,
            '<a href="$1" target="_blank" style="color: #2196F3; text-decoration: none;">$1</a>'
        ).replace(/\n/g, '<br>');
    }

    showTypingIndicator() {
        this.waitingForResponse = true;
        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-indicator';
        typingDiv.id = 'typing-indicator';

        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <p><i class="fas fa-circle"></i><i class="fas fa-circle"></i><i class="fas fa-circle"></i></p>
            </div>
        `;

        // Add typing animation styles
        if (!document.querySelector('#typing-styles')) {
            const styles = document.createElement('style');
            styles.id = 'typing-styles';
            styles.textContent = `
                .typing-indicator .message-content i {
                    animation: typing 1.5s infinite;
                    margin: 0 2px;
                }
                .typing-indicator .message-content i:nth-child(2) {
                    animation-delay: 0.2s;
                }
                .typing-indicator .message-content i:nth-child(3) {
                    animation-delay: 0.4s;
                }
                @keyframes typing {
                    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
                    30% { transform: translateY(-10px); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        this.waitingForResponse = false;
        const typingIndicator = document.getElementById('typing-indicator');
        typingIndicator?.remove();
    }

    generateResponse(userMessage) {
        const message = userMessage.toLowerCase();
        const pageContext = this.getPageContext();

        // Define response patterns and their corresponding replies
        const responses = {
            // Greetings
            'hello': this.getRandomResponse([
                `Hello! Welcome to ${pageContext}! I'm Lingo, your personal shopping assistant. How can I help you today?`,
                `Hi there! I'm excited to help you explore ${pageContext}. What would you like to know about our products?`,
                `Hey! Great to see you on ${pageContext}. I can guide you through our amazing selection of products!`
            ]),

            'hi': this.getRandomResponse([
                `Hi! I'm Lingo from OrionHub. ${pageContext} has some fantastic products. What interests you?`,
                `Hello! Ready to explore ${pageContext}? I can help you find exactly what you're looking for.`,
                `Hi there! I'm here to help you discover great products in ${pageContext}. Let's get started!`
            ]),

            // Product inquiries
            'products': this.getProductResponse(pageContext),
            'find products': this.getProductResponse(pageContext),
            'show products': this.getProductResponse(pageContext),
            'what products': this.getProductResponse(pageContext),

            // Purchase related
            'buy': this.getRandomResponse([
                'Great choice! You can click the "Buy Now" button on any product to purchase it directly through WhatsApp.',
                'To buy any product, simply click the green "Buy Now" button. It will open WhatsApp with a pre-filled message to our sales team.',
                'Ready to purchase? Click the "Buy Now" button on the product you want, and it will connect you with our sales team via WhatsApp!'
            ]),

            'how to buy': this.getRandomResponse([
                'Buying is easy! 1) Find a product you like, 2) Click "Buy Now", 3) Send the WhatsApp message to our sales team. They\'ll handle the rest!',
                'Our buying process is simple: Browse products → Click "Buy Now" → WhatsApp message is auto-generated → Send to purchase!',
                'To make a purchase: Select your desired product, click the green "Buy Now" button, and send the pre-filled WhatsApp message to our team!'
            ]),

            'purchase': this.getRandomResponse([
                'You can purchase any product by clicking the "Buy Now" button. It opens WhatsApp with all the product details ready for our sales team.',
                'Ready to buy? The "Buy Now" button creates a WhatsApp message with complete product information for easy purchasing.',
                'All purchases are handled through WhatsApp. Click "Buy Now" on any product to start the buying process!'
            ]),

            // Category specific responses
            'phone accessories': this.getRandomResponse([
                'Our Phone Accessories section includes premium cases, fast chargers, screen protectors, and Bluetooth earbuds. All designed to enhance your mobile experience!',
                'Looking for phone accessories? We have genuine leather cases, wireless chargers, tempered glass protectors, and high-quality Bluetooth earbuds.',
                'Phone Accessories is our most popular category! Find everything from protective cases to wireless charging solutions and premium audio accessories.'
            ]),

            'wiring solutions': this.getRandomResponse([
                'Our Wiring Solutions include HDMI cables, Ethernet cables, power strips with USB ports, and various audio adapters. Perfect for all your connectivity needs!',
                'Need cables or electrical solutions? We offer high-speed HDMI cables, Cat 8 Ethernet cables, USB power strips, and professional audio adapters.',
                'Wiring Solutions covers everything from 4K HDMI cables to multi-port power strips and professional audio connectivity solutions.'
            ]),

            'gadgets': this.getRandomResponse([
                'Our Gadgets collection features smart home hubs, mini drones with cameras, and advanced fitness trackers. Perfect for tech enthusiasts!',
                'Explore our Gadgets section for smart home devices, camera drones, and wearable technology that makes life more convenient and fun.',
                'Gadgets include IoT smart home hubs, compact camera drones, and feature-rich fitness trackers for the modern lifestyle.'
            ]),

            'audio': this.getRandomResponse([
                'Our Audio Solutions section offers waterproof Bluetooth speakers, RGB gaming headsets, and professional studio microphones.',
                'Looking for audio equipment? Discover our waterproof speakers, gaming headsets with surround sound, and studio-quality microphones.',
                'Audio Solutions features everything from portable Bluetooth speakers to professional gaming headsets and recording equipment.'
            ]),

            'light': this.getRandomResponse([
                'Light Solutions include smart LED strip lights, motion sensor lights, and desk lamps with wireless charging capabilities.',
                'Our lighting collection features energy-efficient LED strips, smart bulbs, motion sensors, and multifunctional desk lamps.',
                'Light Solutions offers modern LED lighting, smart home compatible bulbs, security motion lights, and innovative desk lamps.'
            ]),

            // Repair services
            'repair': this.getRandomResponse([
                'We offer professional repair services for smartphones, laptops, TVs, and gaming consoles. Our expert technicians provide quality repairs at competitive prices.',
                'Need repairs? We fix smartphones (screens, batteries), laptops (hardware/software), TVs (LCD/LED), and gaming consoles (PlayStation, Xbox, Nintendo).',
                'Our repair services cover screen replacements, battery issues, hardware fixes, and software problems for all major device brands.'
            ]),

            'fix': this.getRandomResponse([
                'We can fix smartphones, laptops, TVs, and gaming consoles. From cracked screens to battery replacements, our technicians handle it all.',
                'Our repair expertise includes screen repair, battery replacement, hardware fixes, and software troubleshooting for various devices.',
                'Whether it\'s a broken screen, faulty battery, or software issue, we provide professional repair services for all your devices.'
            ]),

            // Movie updates
            'movie': this.getRandomResponse([
                'Our Movie Updates section keeps you informed about the latest releases, ratings, and reviews. Stay updated with the newest films and trending movies!',
                'Discover new movies, check ratings, and read reviews in our Movie Updates section. We cover everything from blockbusters to indie films.',
                'Movie Updates provides information on latest releases, genres, ratings, and reviews to help you choose your next favorite film.'
            ]),

            'movies': this.getRandomResponse([
                'Stay updated with the latest movie releases, ratings, and reviews. We cover all genres from action and comedy to drama and sci-fi.',
                'Our Movie Updates section features current releases, trending films, and detailed reviews to help you discover great movies.',
                'Find information about new releases, movie ratings, and reviews across all genres in our comprehensive movie database.'
            ]),

            // Search and navigation
            'search': this.getRandomResponse([
                'You can use the search box in the top navigation (click the search icon or press Ctrl+K) to find products across all categories.',
                'To search for products, click the search icon in the navigation bar or use Ctrl+K (Cmd+K on Mac) to open the global search.',
                'Our global search lets you find products across all categories. Just click the search icon or use the keyboard shortcut Ctrl+K!'
            ]),

            'navigate': this.getRandomResponse([
                'You can navigate using the menu in the header, or scroll down to explore different sections. Each category has its own dedicated page with detailed products.',
                'Use the navigation menu at the top, or scroll to explore sections. Click "View Products" on any category to see detailed product listings.',
                'Navigation is easy! Use the top menu, scroll to explore, or click "View Products" on category cards to see detailed listings.'
            ]),

            // Cart and wishlist
            'cart': this.getRandomResponse([
                'You can add products to your cart by clicking the "Add to Cart" button. Your cart is saved locally and you can review items before purchasing.',
                'The "Add to Cart" button saves items for later. You can review your saved products and purchase them when ready.',
                'Add items to your cart to save them for later. The cart is stored locally on your device for easy access.'
            ]),

            'wishlist': this.getRandomResponse([
                'Use the heart button to add products to your wishlist. It\'s perfect for saving items you\'re interested in for later consideration.',
                'The wishlist (heart icon) helps you save products you\'re interested in. It\'s great for comparing options or buying later.',
                'Add products to your wishlist using the heart button. It\'s a convenient way to save items for future reference or purchase.'
            ]),

            // General help
            'help': this.getRandomResponse([
                'I\'m here to help! You can ask me about products, how to buy items, repair services, or anything else about OrionHub.',
                'I can help you with product recommendations, purchasing guidance, repair information, or general questions about the site.',
                'Feel free to ask me anything! I can guide you through products, explain how to make purchases, or provide information about our services.'
            ]),

            'thank': this.getRandomResponse([
                'You\'re very welcome! I\'m always here if you need more help. Happy shopping! 🛒',
                'My pleasure! Don\'t hesitate to ask if you need anything else. Enjoy exploring OrionHub! 😊',
                'Glad I could help! Feel free to ask more questions anytime. Have a great day! 🌟'
            ]),

            'thanks': this.getRandomResponse([
                'You\'re welcome! I\'m here whenever you need assistance. Happy browsing! 📱',
                'No problem at all! Let me know if you need help with anything else. 🛍️',
                'My pleasure! I\'m always ready to help you find great products. Thanks for using OrionHub! ✨'
            ])
        };

        // Check for keyword matches
        for (const [keyword, response] of Object.entries(responses)) {
            if (message.includes(keyword)) {
                return response;
            }
        }

        // Default response if no keywords match
        return this.getDefaultResponse();
    }

    getProductResponse(pageContext) {
        const responses = {
            'main page': 'We have 5 main categories: Phone Accessories, Wiring Solutions, Gadgets, Audio Solutions, and Light Solutions. Each category has its own page with detailed products. Click "View Products" on any category to explore!',
            'phone accessories': 'Our Phone Accessories include premium leather cases, fast wireless chargers, tempered glass screen protectors, Bluetooth earbuds, car mounts, and portable power banks. Perfect for enhancing your mobile experience!',
            'wiring solutions': 'Wiring Solutions offers USB-C to HDMI cables, Cat 8 Ethernet cables, power strips with USB ports, and audio adapter kits. Everything you need for connectivity and power distribution!',
            'gadgets': 'Our Gadgets collection features smart home hubs, mini drones with cameras, and advanced fitness trackers. Ideal for tech enthusiasts and modern living!',
            'audio solutions': 'Audio Solutions includes waterproof Bluetooth speakers, RGB gaming headsets, and professional studio microphones. Great for music lovers and gamers!',
            'light solutions': 'Light Solutions offers smart LED strip lights, motion sensor lights, and desk lamps with wireless charging. Energy-efficient and modern lighting for your home!'
        };

        return responses[pageContext.toLowerCase()] || responses['main page'];
    }

    getPageContext() {
        if (this.currentPage === 'index.html' || this.currentPage === '') {
            return 'the main page';
        }

        const pageMap = {
            'phone-accessories': 'Phone Accessories',
            'wiring-solutions': 'Wiring Solutions',
            'gadgets': 'Smart Gadgets',
            'sounds': 'Audio Solutions',
            'light-solutions': 'Light Solutions'
        };

        return pageMap[this.currentPage] || 'this page';
    }

    getCurrentPage() {
        const path = window.location.pathname;
        const pageMatch = path.match(/\/([^\/]+)\.html$/);
        return pageMatch ? pageMatch[1] : 'index';
    }

    getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }

    getDefaultResponse() {
        const responses = [
            'I\'m not sure I understand that question. Could you try asking about products, purchases, repairs, or how to use the site?',
            'I\'d be happy to help! Try asking about: "How do I find products?", "How do I buy items?", "Tell me about repairs", or "Show me movie updates".',
            'That\'s an interesting question! I can help you with information about products, purchasing, repairs, or site navigation. What would you like to know?',
            'I\'m still learning! For now, I can help you with questions about products, buying items, repair services, and movie updates.',
            'Great question! I can provide guidance on finding products, making purchases, repair services, and using the site features.'
        ];

        return this.getRandomResponse(responses);
    }

    hideBadge() {
        const badge = document.getElementById('chatbot-badge');
        if (badge) {
            badge.style.display = 'none';
        }
    }

    hideBadgeAfterDelay() {
        // Hide the badge after 5 seconds if user doesn't interact
        setTimeout(() => {
            if (!this.isOpen) {
                this.hideBadge();
            }
        }, 5000);
    }

    showBadge() {
        const badge = document.getElementById('chatbot-badge');
        if (badge) {
            badge.style.display = 'flex';
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're not in the categories.js context
    if (typeof CategoriesManager === 'undefined') {
        new LingoChatbot();
    }
});