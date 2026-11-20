const { getUserCart, saveUserCart, mutateUserCart } = require('../storage/cart.storage');
const { auth } = require('../middleware/auth');
const express = require('express');
const router = express.Router();

const getAuthUserKey= (req) => {
    const rawName =
    req.user?.username ??
    req.user?.name ??
    req.user?.surname ??
    req.user?.email ??
    req.user?.id;
    
    return String(rawName ?? 'guest').trim().toLowerCase();
};

const getItemProductId = (item) =>
    String(
        item?.productId ?? 
        item?.id ?? 
        item?.product?.id ??
        item?.product?._id ??
        item?._id ??
        ''
    ).trim();

const buildProductPayload = ({ productId, product, name, price, imageUrl }) => {
    const resolvedId = String(
        product?.id ?? product?._id ?? ''
    ).trim();

    const resolvedImage =
        imageUrl ?? product?.imageUrl ?? product?.image ?? '';
    
    if (product && typeof product === 'object') {
        return {
            ...product,
            id: resolvedId,
            name: name ?? product.name,
            price: price !== undefined ? Number(price) : Number(product.price ?? 0),
            imageUrl: resolvedImage
        };
    }

    return {
        id: resolvedId,
        name,
        price: Number(price ?? 0),
        imageUrl: resolvedImage
    };
};

router.get('/', auth, async (req, res, next) => {
    try {
        const items = await getUserCart(getAuthUserKey(req));
        res.json({ items });
    } catch (error) {
        next(error);
    }
});

router.put('/', auth, async (req, res, next) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items)) {
            return res.status(400).json({ message: 'items debe ser un array' });
        }

        const normalizedItems = items.map((item) => {
            const prod = buildProductPayload({
                productId: item.productId,
                product: item.product,
                name: item.name,
                price: item.price,
                imageUrl: item.imageUrl
            });
            return {
                productId: prod.id,
                product: prod,
                quantity: Math.max(1, Number(item.quantity) || 1)
            };
        }).filter((item) => Boolean(item.productId));
        
        const saved = await savedUserCart(getAuthUserKey(req), items);
        res.json({ items: saved });
    } catch (error) {
        next(error);
    }
});

router.post('/items', auth, async (req, res, next) => {
    try {
        const { productId, product, name, price, imageUrl, quantity = 1 } = req.body;
        const qtyToAdd = Math.max(1, Number(quantity) || 1);
        const builtProduct = buildProductPayload({
            productId,
            product,
            name,
            price,
            imageUrl
        })
        const targedId = String(builtProduct.id || productId || '').trim();

        if (!targedId) {
            return res.status(400).json({ message: 'productId o product.id es obligatorio' });
        }

        const normalizedProduct = {
            ...builtProduct,
            id: targedId
        };

        const updatedItems = await mutateUserCart(getAuthUserKey(req), (items) => {
            const nextItems = [...items];
            const existingIndex = nextItems.findIndex(
                (item) => getItemProductId(item) === targedId
            );

            if (existingIndex >= 0) {
                const current = nextItems[existingIndex];
                nextItems[existingIndex] = {
                    productId: targedId,
                    product: current.product ?? normalizedProduct,
                    quantity: (Number(current.quantity) || 0) + qtyToAdd
                };
            } else {
                nextItems.push({
                    productId: targedId,
                    product: normalizedProduct,
                    quantity: qtyToAdd
                });
            }

            return nextItems;
        });

        res.status(201).json({ items: updatedItems });
    } catch (error) {
        next(error);
    }
});

router.patch('/items/:productId', auth, async (req, res, next) => {
    try {
        const targedId = String(req.params.productId).trim();
        const nextQty = Number(req.body.quantity);
        
        const updatedItems = await mutateUserCart(getAuthUserKey(req), (items) => {
            if (Number.isNaN(nextQty) || nextQty <= 0) {
                return items.filter((item) => getItemProductId(item) !== targedId);
            }

            return items.map((item) =>
                getItemProductId(item) === targedId ? { ...item, quantity: nextQty } : item
            );
        });
        res.json({ items: updatedItems });
    } catch (error) {
        next(error);
    }
});

router.delete('/items/:productId', auth, async (req, res, next) => {
    try {
        const targedId = String(req.params.productId).trim();
        
        const updatedItems = await mutateUserCart(getAuthUserKey(req), (items) =>
            items.filter((item) => getItemProductId(item) !== targedId)
        );

        res.json({ items: updatedItems });
    } catch (error) {
        next(error);
    }
});

router.delete('/', auth, async (req, res, next) => {
    try {
        const updatedItems = await mutateUserCart(getAuthUserKey(req), () => []);
        res.json({ items: updatedItems });
    } catch (error) {
        next(error);
    }
});

module.exports = router;