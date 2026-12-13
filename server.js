
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Canteen menu and prices
const menu = {
    "Veg biryani": 120,
    "Masala dosa": 60,
    "Tea": 15
};

// Store orders in memory
let orders = [];
let orderCount = 1000;

// Generate bill API
app.post("/api/bill", (req, res) => {
    const { studentName, quantities } = req.body;

    // Validate input
    if (!studentName || !studentName.trim() || !quantities) {
        return res.status(400).json({
            error: "Student name and quantities are required"
        });
    }

    const items = [];

    // Calculate item amounts
    for (const item in menu) {
        const qty = Number(quantities[item] || 0);

        if (!Number.isInteger(qty) || qty < 0) {
            return res.status(400).json({
                error: "Quantity must be a non-negative integer"
            });
        }

        if (qty > 0) {
            items.push({
                name: item,
                price: menu[item],
                qty: qty,
                amount: menu[item] * qty
            });
        }
    }

    // Calculate subtotal
    const subtotal = items.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    // Calculate GST 5%
    const gst = Number((subtotal * 0.05).toFixed(2));

    // Calculate final total
    const total = Number((subtotal + gst).toFixed(2));

    // Create order
    const order = {
        orderId: `ORD-${orderCount++}`,
        studentName: studentName.trim(),
        items: items,
        subtotal: subtotal,
        gst: gst,
        total: total
    };

    // Save order
    orders.push(order);

    // Send response
    res.status(201).json({
        message: "Order saved successfully",
        order: order
    });
});

// Get all orders
app.get("/api/orders", (req, res) => {
    res.json(orders);
});

// Start server only once
app.listen(PORT, () => {
    console.log(`Canteen app running at http://localhost:${PORT}`);
});
