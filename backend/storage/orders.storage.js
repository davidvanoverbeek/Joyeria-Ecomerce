const { write, read } = require("fs");
const fs = require("fs/promises");
const path = require("path");

const ORDERS_DB_PATH = path.join(__dirname, '..', 'db/orders.json');

let writeQueue = Promise.resolve();

const enqueueWrite = (task) => {
    const next = writeQueue.then(task, task);
    writeQueue = next.catch(() => {});
    return next;
};

const ensureOrdersDbFile = async () => {
    await fs.mkdir(path.dirname(ORDERS_DB_PATH), { recursive: true });
    try {
        await fs.access(ORDERS_DB_PATH);
    } catch {
        await fs.writeFile(ORDERS_DB_PATH, '{}\n', 'utf-8');
    }
};

const readOrdersDb = async () => { 
    await ensureOrdersDbFile();
    const raw = await fs.readFile(ORDERS_DB_PATH, 'utf-8');
    if (!raw.trim()) return {};

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {};
};

const writeOrdersDbAtomic = async (dbData) => {
    await ensureOrdersDbFile();
    const tmpPath = `${ORDERS_DB_PATH}.${process.pid}.${Date.now()}.temp`;
    await fs.writeFile(tmpPath, `${JSON.stringify(dbData, null, 2)}\n`, 'utf-8');
    await fs.rename(tmpPath, ORDERS_DB_PATH);
};

const normalizeKey = (userKey) => String(userKey ?? 'guest').trim().toLowerCase();

const getUserOrders = async (userKey) => {
    const db = await readOrdersDb();
    const key = normalizeKey(userKey);
    const list = db[key];
    return Array.isArray(list) ? list : [];
};

const addUserOrder = (userKey, newOrder) =>
    enqueueWrite(async () => {
        const db = await readOrdersDb();
        const key = normalizeKey(userKey);
        const current = Array.isArray(db[key]) ? db[key] : [];
        const updated = [newOrder, ...current];
        db[key] = updated;
        await writeOrdersDbAtomic(db);
        return newOrder;
    });

const deleteUSerOrder = (userKey, orderId) =>
    enqueueWrite(async () => {
        const db = await readOrdersDb();
        const key = normalizeKey(userKey);
        const current = Array.isArray(db[key]) ? db[key] : [];
        const targetId = String(orderId ?? '').trim();

        const filtered = current.filter((order) => String(order.id) !== targetId);
        const deleted = filtered.length !== current.length;

        if (deleted) {
            db[key] = filtered;
            await writeOrdersDbAtomic(db);
        }

        return deleted;
    })

module.exports = {
    getUserOrders,
    addUserOrder,
    deleteUSerOrder
};