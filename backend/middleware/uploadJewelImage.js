const path = require("path");
const fs = require("fs");
const multer = require("multer");

const uploadDir = path.join(__dirname, '..', 'uploads', 'jewels');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIMES = new Set([
    'image/webp',
    'image/jpeg',
    'image/avif'
]);

const ALLOWED_EXTS = new Set(['.webp', '.jpeg', '.jpg', '.avif']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (ALLOWED_EXTS.has(ext) && ALLOWED_MIMES.has(mime)) {
        cb (null, true);
    } else {
        cb(new Error('Solo se permiten imágenes en formato WEBP, JPEG, JPG o AVIF.'));
    }
};

const uploadJewelImage = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter
});

module.exports = uploadJewelImage;