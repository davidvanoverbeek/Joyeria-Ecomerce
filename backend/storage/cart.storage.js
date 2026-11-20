const fs = require('fs/promises');
const path = require('path');

const dbDir = path.join(__dirname, '..', 'db');
const cartFilePath = path.join(dbDir, 'cart.json');

let operationQueue = Promise.resolve();

function enqueueOperation(task) {
    const nextTask = operationQueue.then(() => task());
    operationQueue = nextTask.catch(() => {});
    return nextTask;
}

async function ensureCartFile() {
    await fs.mkdir(dbDir, { recursive: true });
    try {
        await fs.access(cartFilePath);
    } catch {
        await fs.writeFile(cartFilePath, JSON.stringify({}, null, 2), 'utf-8');
    }
}

async function readCartsDb() {
    await ensureCartFile();
    const content = await fs.readFile(cartFilePath, 'utf-8');
    try {
        const parsed = JSON.parse(content);
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

async function writeCartDb(data) {
    await ensureCartFile();
    await fs.writeFile(cartFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

async function getUserCart(userKey) {
    const key = String(userKey);
    const db = await readCartsDb();
    return Array.isArray(db[key]) ? db[key] : [];
}

async function saveUserCart(userKey, items) {
    const key = String(userKey);
    const normalized = Array.isArray(items) ? items : [];
    return mutateUserCart(key, () => normalized);
}

async function mutateUserCart(userKey, mutator) {
    const key = String(userKey);
    return enqueueOperation(async () => {
        const db = await readCartsDb();
        const currentItems = Array.isArray(db[key]) ? db[key] : [];
        const nextItems = await mutator(currentItems);
        db[key] = Array.isArray(nextItems) ? nextItems : [];
        await writeCartDb(db);
        return db[key];
    });
}

module.exports = {
    getUserCart,
    saveUserCart,
    mutateUserCart
};