// OrionHub Server with SQLite Database - TypeScript Version
import express, { Express, Request, Response, NextFunction } from 'express';
import initSqlJs, { Database } from 'sql.js';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import fs from 'fs';

const app: Express = express();
const PORT: number = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const DB_PATH: string = path.join(__dirname, '..', 'orionhub.db');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..')));

// Database variable
let db: Database | null = null;

// Types
interface User {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    password: string | null;
    created_at: string;
    updated_at: string;
}

interface RepairBooking {
    id: number;
    user_id: number | null;
    name: string;
    email: string;
    phone: string;
    device_type: string;
    issue_description: string | null;
    status: string;
    created_at: string;
    updated_at: string;
}

interface ContactMessage {
    id: number;
    user_id: number | null;
    name: string;
    email: string;
    phone: string | null;
    message: string;
    status: string;
    created_at: string;
}

interface Product {
    id: number;
    name: string;
    category: string;
    description: string | null;
    price: number;
    image_url: string | null;
    in_stock: number;
    created_at: string;
    updated_at: string;
}

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    product_count: number;
    created_at: string;
}

interface Movie {
    id: number;
    title: string;
    genre: string;
    rating: number;
    overview: string | null;
    poster_url: string | null;
    created_at: string;
    updated_at: string;
}

interface QueryResult {
    columns: string[];
    values: any[][];
}

// Initialize SQLite Database
async function initializeDatabase(): Promise<void> {
    const SQL = await initSqlJs();
    
    // Load existing database or create new one
    if (fs.existsSync(DB_PATH)) {
        const fileBuffer: Buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }

    // Create Database Tables
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            password TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS repair_bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            device_type TEXT NOT NULL,
            issue_description TEXT,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'unread',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT,
            price REAL DEFAULT 0,
            image_url TEXT,
            in_stock INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            slug TEXT NOT NULL UNIQUE,
            description TEXT,
            icon TEXT,
            product_count INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS movies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            genre TEXT NOT NULL,
            rating REAL DEFAULT 0,
            overview TEXT,
            poster_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Initialize default data
    initializeDefaultData();
    
    // Save database to file
    saveDatabase();
    
    console.log('Database initialized successfully');
}

// Save database to file
function saveDatabase(): void {
    if (!db) return;
    const data: Uint8Array = db.export();
    const buffer: Buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
}

// Initialize default data
function initializeDefaultData(): void {
    if (!db) return;

    // Check if categories exist
    const categoryCount = db.exec('SELECT COUNT(*) as count FROM categories');
    
    if (categoryCount.length === 0 || categoryCount[0].values[0][0] === 0) {
        const categories: string[][] = [
            ['Phone Accessories', 'phone-accessories', 'Cases, chargers, screen protectors & more', 'fa-mobile-alt', '50'],
            ['Wiring Solutions', 'wiring-solutions', 'Cables, adapters, connectors & electrical', 'fa-plug', '80'],
            ['Gadgets', 'gadgets', 'Smart devices, IoT gadgets & innovations', 'fa-microchip', '120'],
            ['Audio Solutions', 'sounds', 'Headphones, speakers, microphones & audio', 'fa-headphones', '90'],
            ['Light Solutions', 'light-solutions', 'LED lights, smart bulbs & lighting systems', 'fa-lightbulb', '60']
        ];
        
        categories.forEach(cat => {
            db!.run('INSERT INTO categories (name, slug, description, icon, product_count) VALUES (?, ?, ?, ?, ?)', cat);
        });
    }

    // Check if movies exist
    const movieCount = db.exec('SELECT COUNT(*) as count FROM movies');
    
    if (movieCount.length === 0 || movieCount[0].values[0][0] === 0) {
        const movies: (string | number)[][] = [
            ['The Digital Revolution', 'sci-fi', 8.5, 'A thrilling sci-fi adventure about AI and human connection in a digital world.', 'https://via.placeholder.com/300x450/2196F3/FFFFFF?text=Digital+Revolution'],
            ['Comedy Circuit', 'comedy', 7.2, 'A hilarious comedy about tech entrepreneurs and their wild startup journey.', 'https://via.placeholder.com/300x450/FF9800/FFFFFF?text=Comedy+Circuit'],
            ['Action Protocol', 'action', 9.1, 'High-octane action thriller featuring elite hackers and corporate espionage.', 'https://via.placeholder.com/300x450/4CAF50/FFFFFF?text=Action+Protocol'],
            ['The Silent Drama', 'drama', 8.8, 'A poignant drama exploring the impact of technology on human relationships.', 'https://via.placeholder.com/300x450/9C27B0/FFFFFF?text=Silent+Drama'],
            ['Horror Code', 'horror', 7.9, 'A terrifying horror story about a rogue AI that becomes self-aware.', 'https://via.placeholder.com/300x450/F44336/FFFFFF?text=Horror+Code'],
            ['Future Shock', 'sci-fi', 8.3, 'Exploring the consequences of rapid technological advancement on society.', 'https://via.placeholder.com/300x450/607D8B/FFFFFF?text=Future+Shock']
        ];
        
        movies.forEach(movie => {
            db!.run('INSERT INTO movies (title, genre, rating, overview, poster_url) VALUES (?, ?, ?, ?, ?)', movie);
        });
    }
}

// Helper function to convert sql.js results to array of objects
function queryToObjects(result: QueryResult[]): any[] {
    if (!result || result.length === 0) return [];
    const columns: string[] = result[0].columns;
    const values: any[][] = result[0].values;
    return values.map(row => {
        const obj: any = {};
        columns.forEach((col: string, i: number) => {
            obj[col] = row[i];
        });
        return obj;
    });
}

// ==================== API ROUTES ====================

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', message: 'OrionHub API is running', timestamp: new Date().toISOString() });
});

// ==================== USERS API ====================

// Get all users
app.get('/api/users', (_req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const result = db.exec('SELECT id, name, email, phone, created_at FROM users ORDER BY created_at DESC');
        const users = queryToObjects(result);
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Get user by ID
app.get('/api/users/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const result = db.exec('SELECT id, name, email, phone, created_at FROM users WHERE id = ?', [id]);
        const users = queryToObjects(result);
        if (users.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, data: users[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create user
app.post('/api/users', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { name, email, phone, password } = req.body;
        
        if (!name || !email) {
            return res.status(400).json({ success: false, error: 'Name and email are required' });
        }

        db.run('INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)', [name, email, phone || null, password || null]);
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            data: { id, name, email, phone } 
        });
    } catch (error) {
        if ((error as Error).message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ success: false, error: 'Email already exists' });
        }
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update user
app.put('/api/users/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { name, email, phone, password } = req.body;
        
        db.run(`
            UPDATE users 
            SET name = COALESCE(?, name), 
                email = COALESCE(?, email), 
                phone = COALESCE(?, phone),
                password = COALESCE(?, password),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [name, email, phone, password, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        res.json({ success: true, message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete user
app.delete('/api/users/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        db.run('DELETE FROM users WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// ==================== REPAIR BOOKINGS API ====================

// Get all repair bookings
app.get('/api/repair-bookings', (_req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const result = db.exec(`
            SELECT rb.*, u.name as user_name, u.email as user_email 
            FROM repair_bookings rb 
            LEFT JOIN users u ON rb.user_id = u.id
            ORDER BY rb.created_at DESC
        `);
        const bookings = queryToObjects(result);
        res.json({ success: true, data: bookings });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Get repair booking by ID
app.get('/api/repair-bookings/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const result = db.exec(`
            SELECT rb.*, u.name as user_name, u.email as user_email 
            FROM repair_bookings rb 
            LEFT JOIN users u ON rb.user_id = u.id
            WHERE rb.id = ?
        `, [id]);
        
        const bookings = queryToObjects(result);
        if (bookings.length === 0) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }
        res.json({ success: true, data: bookings[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create repair booking (from frontend form)
app.post('/api/repair-booking', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { name, email, phone, device_type, issue_description, user_id } = req.body;
        
        if (!name || !email || !phone || !device_type) {
            return res.status(400).json({ success: false, error: 'Name, email, phone, and device type are required' });
        }

        db.run(`
            INSERT INTO repair_bookings (user_id, name, email, phone, device_type, issue_description)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [user_id || null, name, email, phone, device_type, issue_description || null]);
        
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            message: 'Repair booking created successfully',
            data: { id } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update repair booking status
app.put('/api/repair-bookings/:id/status', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({ success: false, error: 'Status is required' });
        }

        db.run(`
            UPDATE repair_bookings 
            SET status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [status, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }
        
        res.json({ success: true, message: 'Booking status updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete repair booking
app.delete('/api/repair-bookings/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        db.run('DELETE FROM repair_bookings WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Booking not found' });
        }
        
        res.json({ success: true, message: 'Booking deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// ==================== CONTACT MESSAGES API ====================

// Get all contact messages
app.get('/api/contact-messages', (_req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const result = db.exec(`
            SELECT cm.*, u.name as user_name, u.email as user_email 
            FROM contact_messages cm 
            LEFT JOIN users u ON cm.user_id = u.id
            ORDER BY cm.created_at DESC
        `);
        const messages = queryToObjects(result);
        res.json({ success: true, data: messages });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create contact message (from frontend form)
app.post('/api/contact', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { name, email, phone, message, user_id } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, error: 'Name, email, and message are required' });
        }

        db.run(`
            INSERT INTO contact_messages (user_id, name, email, phone, message)
            VALUES (?, ?, ?, ?, ?)
        `, [user_id || null, name, email, phone || null, message]);
        
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            message: 'Message sent successfully',
            data: { id } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update contact message status
app.put('/api/contact-messages/:id/status', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { status } = req.body;
        
        db.run(`
            UPDATE contact_messages 
            SET status = ?
            WHERE id = ?
        `, [status, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Message not found' });
        }
        
        res.json({ success: true, message: 'Message status updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete contact message
app.delete('/api/contact-messages/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        db.run('DELETE FROM contact_messages WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Message not found' });
        }
        
        res.json({ success: true, message: 'Message deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// ==================== PRODUCTS API ====================

// Get all products
app.get('/api/products', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { category, search, limit, offset } = req.query;
        
        let query: string = 'SELECT * FROM products WHERE 1=1';
        const params: any[] = [];
        
        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }
        
        if (search) {
            query += ' AND (name LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY created_at DESC';
        
        if (limit) {
            query += ' LIMIT ?';
            params.push(parseInt(limit as string));
            
            if (offset) {
                query += ' OFFSET ?';
                params.push(parseInt(offset as string));
            }
        }
        
        const result = db.exec(query, params);
        const products = queryToObjects(result);
        res.json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Get product by ID
app.get('/api/products/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const result = db.exec('SELECT * FROM products WHERE id = ?', [id]);
        const products = queryToObjects(result);
        
        if (products.length === 0) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }
        res.json({ success: true, data: products[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create product
app.post('/api/products', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { name, category, description, price, image_url, in_stock } = req.body;
        
        if (!name || !category) {
            return res.status(400).json({ success: false, error: 'Name and category are required' });
        }

        db.run(`
            INSERT INTO products (name, category, description, price, image_url, in_stock)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [name, category, description || null, price || 0, image_url || null, in_stock !== undefined ? in_stock : 1]);
        
        saveDatabase();
        
        // Update category product count
        db.run('UPDATE categories SET product_count = product_count + 1 WHERE slug = ?', [category]);
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            data: { id } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update product
app.put('/api/products/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { name, category, description, price, image_url, in_stock } = req.body;
        
        db.run(`
            UPDATE products 
            SET name = COALESCE(?, name),
                category = COALESCE(?, category),
                description = COALESCE(?, description),
                price = COALESCE(?, price),
                image_url = COALESCE(?, image_url),
                in_stock = COALESCE(?, in_stock),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [name, category, description, price, image_url, in_stock, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }
        
        res.json({ success: true, message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete product
app.delete('/api/products/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        const result = db.exec('SELECT category FROM products WHERE id = ?', [id]);
        const products = queryToObjects(result);
        
        if (products.length === 0) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }
        
        db.run('DELETE FROM products WHERE id = ?', [id]);
        
        // Update category product count
        db.run('UPDATE categories SET product_count = product_count - 1 WHERE slug = ?', [products[0].category]);
        
        saveDatabase();
        
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// ==================== CATEGORIES API ====================

// Get all categories
app.get('/api/categories', (_req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const result = db.exec('SELECT * FROM categories ORDER BY name');
        const categories = queryToObjects(result);
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create category
app.post('/api/categories', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { name, slug, description, icon } = req.body;
        
        if (!name || !slug) {
            return res.status(400).json({ success: false, error: 'Name and slug are required' });
        }

        db.run(`
            INSERT INTO categories (name, slug, description, icon)
            VALUES (?, ?, ?, ?)
        `, [name, slug, description || null, icon || null]);
        
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            data: { id } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Get category by slug
app.get('/api/categories/:slug', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const slug: string = req.params.slug;
        const result = db.exec('SELECT * FROM categories WHERE slug = ?', [slug]);
        const categories = queryToObjects(result);
        
        if (categories.length === 0) {
            return res.status(404).json({ success: false, error: 'Category not found' });
        }
        res.json({ success: true, data: categories[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update category
app.put('/api/categories/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { name, slug, description, icon } = req.body;
        
        db.run(`
            UPDATE categories 
            SET name = COALESCE(?, name),
                slug = COALESCE(?, slug),
                description = COALESCE(?, description),
                icon = COALESCE(?, icon)
            WHERE id = ?
        `, [name, slug, description, icon, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Category not found' });
        }
        
        res.json({ success: true, message: 'Category updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete category
app.delete('/api/categories/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        db.run('DELETE FROM categories WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Category not found' });
        }
        
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// ==================== MOVIES API ====================

// Get all movies
app.get('/api/movies', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { genre, search } = req.query;
        
        let query: string = 'SELECT * FROM movies WHERE 1=1';
        const params: any[] = [];
        
        if (genre) {
            query += ' AND genre = ?';
            params.push(genre);
        }
        
        if (search) {
            query += ' AND (title LIKE ? OR overview LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const result = db.exec(query, params);
        const movies = queryToObjects(result);
        res.json({ success: true, data: movies });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Get movie by ID
app.get('/api/movies/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const result = db.exec('SELECT * FROM movies WHERE id = ?', [id]);
        const movies = queryToObjects(result);
        
        if (movies.length === 0) {
            return res.status(404).json({ success: false, error: 'Movie not found' });
        }
        res.json({ success: true, data: movies[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Create movie
app.post('/api/movies', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const { title, genre, rating, overview, poster_url } = req.body;
        
        if (!title || !genre) {
            return res.status(400).json({ success: false, error: 'Title and genre are required' });
        }

        db.run(`
            INSERT INTO movies (title, genre, rating, overview, poster_url)
            VALUES (?, ?, ?, ?, ?)
        `, [title, genre, rating || 0, overview || null, poster_url || null]);
        
        saveDatabase();
        
        const result = db.exec('SELECT last_insert_rowid() as id');
        const id: number = result[0].values[0][0] as number;
        
        res.status(201).json({ 
            success: true, 
            data: { id } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Update movie
app.put('/api/movies/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        const { title, genre, rating, overview, poster_url } = req.body;
        
        db.run(`
            UPDATE movies 
            SET title = COALESCE(?, title),
                genre = COALESCE(?, genre),
                rating = COALESCE(?, rating),
                overview = COALESCE(?, overview),
                poster_url = COALESCE(?, poster_url),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [title, genre, rating, overview, poster_url, id]);
        
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Movie not found' });
        }
        
        res.json({ success: true, message: 'Movie updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Delete movie
app.delete('/api/movies/:id', (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ success: false, error: 'Database not initialized' });
        const id: number = parseInt(req.params.id);
        
        db.run('DELETE FROM movies WHERE id = ?', [id]);
        saveDatabase();
        
        const result = db.exec('SELECT changes() as changes');
        if (result[0].values[0][0] === 0) {
            return res.status(404).json({ success: false, error: 'Movie not found' });
        }
        
        res.json({ success: true, message: 'Movie deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: (error as Error).message });
    }
});

// Serve static files (HTML pages)
app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// Initialize database and start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`OrionHub server running on http://localhost:${PORT}`);
        console.log('API Endpoints:');
        console.log('  - GET  /api/health');
        console.log('  - GET/POST /api/users');
        console.log('  - GET/PUT/DELETE /api/users/:id');
        console.log('  - GET/POST /api/repair-bookings');
        console.log('  - POST /api/repair-booking');
        console.log('  - GET/POST /api/contact-messages');
        console.log('  - POST /api/contact');
        console.log('  - GET/POST /api/products');
        console.log('  - GET/PUT/DELETE /api/products/:id');
        console.log('  - GET/POST /api/categories');
        console.log('  - GET/PUT/DELETE /api/categories/:id');
        console.log('  - GET /api/movies');
        console.log('  - POST/PUT/DELETE /api/movies/:id');
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});

export default app;
