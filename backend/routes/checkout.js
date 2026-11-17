const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

router.post("/pay", (req, res) => {
    const { cardNumber, cardHolder, expiry, cvv, items, totalAmount } = req.body;

    if (!cardNumber || !cardHolder || !expiry || !cvv) {
        return res.status(400).json({
            succes: false,
            message: "Faltan datos de la tarjeta de credito."
        });
    }

    setTimeout(() => {
        if (cardNumber.endWith("0000")) {
            return res.status(400).json({
                succes: false,
                message: "pago rechazado por el banco simulado."
            });
        }

        const orderId = "DJ-" + Math.floor(100000 + Math.random() * 900000);

        const orderPath = path.join(__dirname, "../db/orders.json");
        let orders = [];
        try {
            if (fs.existsSync(orderPath)) {
                const content = fs.readFileSync(orderPath, "utf-8");
                orders = content.trim() ? JSON.parse(content) : [];
            }

            const newOrder = {
                orderId,
                cardHolder,
                items,
                totalAmount,
                createdAt: new Date().toISOString()
            };

            orders.push(newOrder);
            fs.writeFileSync(orderPath, JSON.stringify(orders, null, 2), "utf-8");
        } catch (error) {
            console.error('Error guardando pedido simulado:', error);
        }

        res.json({
            succes: true,
            message: "¡Pago preocesado con éxito!",
            orderId: orderId,
            reciptUrl: `/receipt/${orderId}`
        });
    }, 1000);
});

module.exports = router;