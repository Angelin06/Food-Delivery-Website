const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json()); // ✅ Middleware to parse JSON

// ✅ Serve static files from 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// ✅ Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456', // Update with your actual MySQL password
    database: 'food_delivery'
});

// ✅ Check database connection
db.connect(err => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
    } else {
        console.log("✅ Connected to MySQL Database.");

        // ✅ Create 'order1' table if it doesn't exist
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS order1 (
                id INT AUTO_INCREMENT PRIMARY KEY,
                customer_name VARCHAR(100) NOT NULL,
                food_item VARCHAR(100) NOT NULL,
                quantity INT NOT NULL,
                total_price DECIMAL(10,2) NOT NULL
            )
        `;

        db.query(createTableQuery, (err, result) => {
            if (err) {
                console.error("❌ Error creating 'order1' table:", err.message);
            } else {
                console.log("✅ 'order1' table is ready.");
            }
        });
    }
});

// ✅ Serve home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

// ✅ Serve order page
app.get('/order', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'order.html'));
});

// ✅ Serve order history page
app.get('/history', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'history.html'));
});

// ✅ Serve help & support page
app.get('/help', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'help.html'));
});

// ✅ POST endpoint to place an order
app.post('/order', (req, res) => {
    const { customer_name, food_item, quantity, total_price } = req.body;

    // Debugging: Log received data
    console.log("📥 Order Data Received:", req.body);

    // ✅ Validate input fields
    if (!customer_name || !food_item || !quantity || !total_price) {
        console.log("❌ Missing required fields");
        return res.status(400).json({ message: "❌ Missing required fields" });
    }

    // ✅ Insert the order into the database
    const sql = 'INSERT INTO order1 (customer_name, food_item, quantity, total_price) VALUES (?, ?, ?, ?)';
    db.query(sql, [customer_name, food_item, quantity, total_price], (err, result) => {
        if (err) {
            console.error("❌ SQL Error:", err.message);
            return res.status(500).json({ message: "❌ Server error while placing order", error: err.message });
        }
        console.log("✅ Order placed successfully:", result);
        return res.json({ message: "✅ Order placed successfully" });
    });
});

// ✅ GET endpoint to fetch all orders from 'order1' table
app.get('/orders', (req, res) => {
    db.query('SELECT * FROM order1', (err, results) => {
        if (err) {
            console.error("❌ Error fetching orders:", err.message);
            return res.status(500).json({ message: "❌ Server error while fetching orders" });
        }
        res.json(results);
    });
});

// ✅ Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
