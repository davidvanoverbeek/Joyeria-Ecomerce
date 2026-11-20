const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const { auth } = require("../middleware/auth");
const { getUserCart, saveUserCart } = require("../storage/cart.storage");

router.post("/pay", auth, async (req, res) => {
    const { cardNumber, cardHolder, expiry, cvv, items, totalAmount, shippingAddress } = req.body;

    if (!cardNumber || !cardHolder || !expiry || !cvv) {
        return res.status(400).json({
            succes: false,
            message: "Faltan datos de la tarjeta de credito."
        });
    }

    const normalizedCard = String(cardNumber).replace(/|s+/g, '');

    try{
        await delay(1000);

        if (normalizedCard.endWith("0000")) {
            return res.status(400).json({
                succes: false,
                message: "pago rechazado por el banco simulado."
            });
        }

        const userId = String(req.user.id);
        const orderId = "DJ-" + Math.floor(100000 + Math.random() * 900000);
        const dbDir = path.join(__dirname, "../db");
        const orderPath = path.join(__dirname, "../db/orders.json");

        fs.mkdirSync(dbDir, { recursive: true });
            
        let orders = [];
        if (fs.existsSync(orderPath)) {
            const content = fs.readFileSync(orderPath, "utf-8");
            orders = content.trim() ? JSON.parse(content) : [];
        }

        const orderItems = Array.isArray(items) && items.length > 0 
            ? items 
            : await getUserCart(userId);

        const newOrder = {
            orderId,
            userId,
            cardHolder,
            shippingAddress: shippingAddress ?? null,
            items: orderItems,
            totalAmount,
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        fs.writeFileSync(orderPath, JSON.stringify(orders, null, 2), "utf-8");

        await saveUserCart(userId, []);

        return res.json({
            success: true,
            message: "!Pago procesado con exito!",
            orderId,
            receiptUrl: `/receipt/${orderId}`
        })
    } catch (error) {
        console.error('Error guardando pedido simulado:', error);
        return res.status(500).json({
            success: false,
            message: "Error al intentar procesar el pedido"
        });
    }
}, 1000);


module.exports = router;