const express = require("express");
const crypto = require("crypto");
const { auth } = require("../middleware/auth");
const { getUserCart, saveUserCart } = require("../storage/cart.storage");
const { getUserOrders, addUserOrder, deleteUSerOrder } = require("../storage/orders.storage");

const router = express.Router();

const getAuthUserKey = (req) => {
    const rawName =
        req.user?.username ??
        req.user?.name ??
        req.user?.surname ??
        req.user?.email ??
        req.user?.id;

        return String(rawName ?? 'guest').trim().toLowerCase();
};

const createOrderHandler = async (req, res, next) => {
    try {
        const userKey = getAuthUserKey(req);
        const cartItems = await getUserCart(userKey);

        if (!Array.isArray(cartItems) || cartItems.length === 0) {
            return res.status(400).json({ message: 'El carrito está vacio. '});
        }

        const {
            shippingAddress = {},
            customer = {},
            paymentMethod = 'card',
            notes = '',
        } = req.body ?? {};

        const normalizedItems = cartItems.map((item) => {
            const quantity = Math.max(1, Number(item.quantity) || 1);
            const unitPrice = Number(item.product?.price ?? item.price ?? 0);
            const productId = String(
                item.productId ?? item.product?.id ?? item.product?._id ?? item.id ?? ''
            ).trim();

            return {
                productId,
                product: {
                    id: productId,
                    name: item.product?.name ?? item.name ?? 'Producto',
                    price: unitPrice,
                    imageUrl: item.product?.imageUrl ?? item.imageUrl ?? '',
                    category: item.product?.category ?? ''
                },
                quantity,
                subtotal: Number((unitPrice * quantity).toFixed(2))
            };
        });

        const totalItems = normalizedItems.reduce((acc, item) => acc + item.quantity, 0);
        const totalAmount = Number(
            normalizedItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2)
        );

        const orderId = `ORD-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

        const newOrder = {
            id: orderId,
            userKey,
            createdAt: new Date().toISOString(),
            status: 'paid',
            paymentMethod,
            customer: {
                fullname: customer.fullName ?? shippingAddress.fullName ?? req.user?.name ?? userKey,
                email: customer.email ?? shippingAddress.email ?? req.user?.email ?? '',
                phone: customer.phone ?? shippingAddress.phone ?? '',
                address: shippingAddress.address ?? customer.address ?? '',
                city: shippingAddress.city ?? customer.city ?? '',
                postalCode: shippingAddress.postalCode ?? customer.postalCode ?? '',
                country: shippingAddress.country ?? customer.country ?? 'España'
            },
            notes: String(notes ?? '').trim(),
            items: normalizedItems,
            totalItems,
            totalAmount
        };

        await addUserOrder(userKey, newOrder);
        await saveUserCart(userKey, []);

        res.status(201).json({
            message: 'Compra realizada con éxito',
            order: newOrder,
            items: []
        });
    } catch (error) {
        next(error);
    }
};

router.post('/pay', auth, createOrderHandler);
router.post('/', auth, createOrderHandler);

router.get('/', auth, async (req, res, next) => {
    try {
        const orders = await getUserOrders(getAuthUserKey(req));
        res.json({ orders });
    } catch (error) {
        next(error);
    }
});

router.get('/:orderId', auth, async (req, res, next) => {
    try {
        const orders = await getUserOrders(getAuthUserKey(req));
        const targetId = String(req.params.orderId).trim();
        const order = orders.find((o) => String(o.id) === targetId);

        if (!order) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json({ order });
    } catch (error) {
        next(error);
    }
});

router.delete('/:orderId', auth, async (req, res,next) => {
    try {
        const userKey = getAuthUserKey(req);
        const targetId = String(req.params.orderId ?? '').trim();

        if (!targetId) {
            return res.status(400).json({ message: 'ID de pedido no valido.' });
        }

        const deleted = await deleteUSerOrder(userKey, targetId); 
        if (!deleted) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json({ message: 'Pedido eliminado correctamente', orderId: targetId });
    } catch (error) {
        next(error);
    }
})

module.exports = router;