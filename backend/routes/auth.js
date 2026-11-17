const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const authController = require("../controllers/authController");

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     description: Create a new user account
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - isoCode
 *               - communityId
 *               - provinceId
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *               password:
 *                 type: string
 *                 format: password
 *                 description: User's password
 *               name:
 *                 type: string
 *                 description: User's name (optional)
 *               isoCode:
 *                 type: string
 *                 description: ISO country code
 *               communityId:
 *                 type: string
 *                 description: ID of the autonomous community
 *               provinceId:
 *                 type: string
 *                 description: ID of the province
 *             example:
 *               email: "user@example.com"
 *               password: "password123"
 *               name: "John Doe"
 *               isoCode: "ES"
 *               communityId: "08"
 *               provinceId: "28"
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     isoCode:
 *                       type: string
 *                     communityId:
 *                       type: string
 *                     provinceId:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 token:
 *                   type: string
 *       400:
 *         description: Invalid input or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/signup", authController.signup);

/**
 * @swagger
 * /auth/signin:
 *   post:
 *     summary: User login
 *     description: Authenticate a user and get JWT token
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *               password:
 *                 type: string
 *                 format: password
 *                 description: User's password
 *             example:
 *               email: "user@example.com"
 *               password: "password123"
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 token:
 *                   type: string
 *       400:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/signin", authController.signin);

/**
 *  @Swagger
 *   /auth/users:
 *     get:
 *        sumary: Get all users
 *        description: Retrieve a list of all registered users (excluding passwords)
 *        tags:
 *          - Users
 *        responses:
 *          200:
 *            description: List of users retrieved succesfully
 *            content:
 *              application/json:
 *                schema:
 *                  type: array
 *                  items:
 *                    type: object
 *                    properties:
 *                      id:
 *                        type: string
 *                      name: 
 *                        type: string
 *                      email:
 *                        type: string
 *                        format: email
 *                      role:
 *                        type: string
 *                      countryId:
 *                        type: string
 *                      communityId:
 *                        type: string
 *                      provinceId:
 *                        type: string
 *                      createdAt:
 *                        type: string
 *                        format: data-time
 *          500:
 *            description: Server error
 *            content:
 *              application/json:
 *                schema:
 *                  $ref: '#/components/schemas/Error'
 */
router.get("/users", (req, res) => {
    const userPath = path.join(__dirname, "../db/users.json");
    try {
        if (!fs.existsSync(userPath)) {
            return res.json([]);
        }

        const fileContent = fs.readFileSync(userPath, "utf-8");
        const data = fileContent.trim() ? JSON.parse(fileContent) : { users: [] };
        const safeUsers = data.users.map(({ password, ...userWithoutPassword }) => userWithoutPassword);
        res.json(safeUsers);
    } catch (error) {
        console.error("Error al leer los usuarios:", error);
        res.status(500).json({ message: "Error interno al obtener los usuarios" });
    }
});

/**
 *  @Swagger
 *    /auth/users/{id}:
 *      delete:
 *        summary: Delete a user
 *        description: Remove a registeres user from the database by their ID
 *        tags:
 *          - Users
 *        parameters:
 *          - in: path
 *            name: id
 *            required: true
 *            schema:
 *              type: string
 *            description: The unique ID of the user to delete
 *          responses:
 *            200:
 *              description: User deleted succesfully
 *              content:
 *                application/json:
 *                  schema:
 *                    type: object
 *                    properties:
 *                      message:
 *                        type: string
 *                        example: "Usuario eliminado correctamente"
 *            404:
 *              description: User not found
 *              content:
 *                application/json:
 *                  schema:
 *                    $ref: '#/components/schemas/Error'
 */
router.delete("/users/:id", (req, res) => {
    const userPath = path.join(__dirname, "../db/users.json");
    const { id } = req.params;
    try {
        if (!fs.existsSync(userPath)) {
            return res.status(404).json({ message: "BAse de datos de usuarios no encontrada" });
        }

        const fileContent = fs.readFileSync(userPath, "utf-8");
        const data = JSON.parse(fileContent);

        const initialLength = data.users.length;
        data.users = data.users.filter((u) => u.id !== id);

        if (data.users.length === initialLength) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        fs.writeFileSync(userPath, JSON.stringify(data, null, 2), "utf-8");
        res.json({ message: "Usuario eliminado correctamente" });
    } catch (error) {
        console.error("Error al eliminar el usuario:", err);
        res.status(500).json({ message: "Error interno al eliminar el usuario" });
    }
});

/**
 * @Swagger
 *  /auth/users/{id}/role:
 */
router.put("/users/:id/role", (req, res) => {
    const userPath = path.join(__dirname, "../db/users.json");
    const { id } = req.params;
    const { role } = req.body;

    try {
        if (!fs.existsSync(userPath)) {
            return res.status(404).json({ message: "Base de datos de usuarios no encontrada" });
        }

        const fileContent = fs.readFileSync(userPath, "utf-8");
        let data = fileContent.trim() ? JSON.parse(fileContent) : { users: [] };

        let usersArray = Array.isArray(data) ? data : (data.users || []);

        const user = usersArray.find((u) => String(u.id || u._id) === String(id));
        if (!user) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        const MASTER_ADMIN_EMAIL = 'admin@daylajewels.com';

        if (user.email === MASTER_ADMIN_EMAIL) {
            return res.status(403).json({
                message: 'Accion prohibida: No se puede modificar el rol del administrador principal del sistema.'
            });
        }

        user.role = role;
        
        if (Array.isArray(data)) {
            fs.writeFileSync(userPath, JSON.stringify(data, null, 2), "utf-8");
        } else {
            data.users = usersArray;
            fs.writeFileSync(userPath, JSON.stringify(data, null, 2), "utf-8");
        }

        const { password, ...safeUser } = user;
        res.json({ message: "Rol actualizado correctamente", user: safeUser });
    } catch (error) {
        console.error("Error al actualizar el rol:", error);
        res.status(500).json({ message: "Error interno al actualizar el rol" });
    }
});

module.exports = router;
