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

async function getUserCart(userId) {
    const db = await readCartsDb();
    return Array.isArray(db[userId]) ? db[userId] : [];
}

async function saveUserCart(userId, items) {
    const db = await readCartsDb();
    db[userId] = items;
    await writeCartDb(db);
    return db[userId];
}

async function mutateUserCart(userId, mutator) {
    return enqueueOperation(async () => {
        const db = await readCartsDb();
        const currentItems = Array.isArray(db[userId]) ? db[userId] : [];
        const updatedItems = await mutator(currentItems);
        db[userId] = updatedItems;
        await writeCartDbAtomic(db);
        return updatedItems;
    });
}

module.exports = {
    getUserCart,
    saveUserCart,
    mutateUserCart
};