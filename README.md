# OrionHub - PWA

A Progressive Web App for electronics sales, repair services, and movie updates. Built with modern web technologies and designed to work seamlessly on both mobile and desktop devices.

## Features

### 🛒 Electronics Store
- Browse latest smartphones, laptops, and audio equipment
- Product catalog with pricing and descriptions
- Responsive product cards with hover effects

### 🔧 Repair Services
- Book repairs for smartphones, laptops, TVs, and gaming consoles
- Service pricing information
- Online booking form with validation

### 🎬 Movie Updates
- Latest movie information and reviews
- Search and filter movies by genre
- Responsive movie cards with ratings

### 📱 PWA Features
- **Installable**: Can be installed on mobile and desktop
- **Offline Support**: Works without internet connection
- **Responsive Design**: Optimized for all screen sizes
- **Modern UI**: Clean, modern design with smooth animations
- **Background Sync**: Form submissions work offline
- **Push Notifications**: Stay updated with latest offers

## Technology Stack

- **HTML5**: Semantic markup with modern standards
- **CSS3**: Responsive design with CSS Grid and Flexbox
- **Vanilla JavaScript**: Modern ES6+ features
- **Service Worker**: Offline functionality and caching
- **Web App Manifest**: PWA installation capabilities

## Installation

### For Development
1. Clone or download the project files
2. Serve the files using a local server:
   ```basha
   npx serve . -p 8000
   ```
3. Open `http://localhost:8000` in your browser

### PWA Installation
1. Open the app in a supported browser (Chrome, Edge, Firefox, Safari)
2. Look for the install prompt or click the "Install App" button
3. Follow the browser's installation instructions
4. The app will be installed on your device and can be launched from the home screen

## File Structure

```
/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── app.js              # JavaScript functionality
├── service-worker.js   # Service worker for PWA features
├── manifest.json       # Web app manifest
├── icon-*.png          # App icons in various sizes
└── README.md           # This file
```

## PWA Capabilities

### Installability
- Meets PWA installation criteria
- Provides native app-like experience
- Can be installed on home screen
- Works in standalone mode

### Offline Functionality
- Service worker caches essential files
- App works without internet connection
- Background sync for form submissions
- Graceful offline fallbacks

### Responsive Design
- Mobile-first approach
- Optimized for touch interactions
- Adaptive layouts for all screen sizes
- Dark mode support

## Browser Support

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Features in Detail

### Electronics Section
- Product showcase with images and descriptions
- Pricing information
- Interactive product cards
- Responsive grid layout

### Repair Services
- Service type selection
- Online booking form
- Contact information
- Business hours display

### Movie Updates
- Movie database with sample data
- Search functionality
- Genre filtering
- Movie ratings and descriptions

### Contact & Support
- Contact form with validation
- Business information
- Location and hours
- Social links

## Development Notes

### Service Worker
- Caches static assets for offline use
- Implements cache-first strategy for static files
- Network-first strategy for dynamic content
- Background sync for form submissions

### Performance Optimizations
- Lazy loading for images
- Efficient caching strategies
- Minimal JavaScript bundle
- Optimized CSS with modern features

### Accessibility
- Semantic HTML structure
- Keyboard navigation support
- Screen reader friendly
- High contrast ratios

## Future Enhancements

- Real API integration for movies
- User authentication system
- Shopping cart functionality
- Payment processing
- Real-time chat support
- Advanced search and filtering
- User reviews and ratings

## License

This project is created for demonstration purposes. Feel free to use and modify as needed.

## Support

For questions or issues, please refer to the contact section in the app or create an issue in the project repository.