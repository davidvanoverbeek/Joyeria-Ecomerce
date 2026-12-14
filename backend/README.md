# Backend — Dayla Jewels API

API REST desarrollada con **Node.js** y **Express** para la gestión de joyería, autenticación, ubicación, carrito, pedidos y portada, con persistencia en archivos **JSON** y documentación interactiva mediante **Swagger**.

---

## Características principales

* **CRUD de entidades:** Gestión de piezas de joyería (`jewelry.json` por defecto) y otras tablas JSON mediante `/api/entities` y `/api/paginated-entities` con búsqueda y ordenación.
* **Autenticación y roles:** Rutas en `/api/auth` y protección de operaciones administrativas (`POST`, `PUT`, `DELETE`) mediante `verifyAdmin`.
* **Creación automática de administrador:** Al iniciar el servidor, `ensureMainExists()` verifica `db/users.json` y crea un usuario `ADMIN` principal si no existe ninguno.
* **Soporte para imágenes Base64 y archivos:** El cuerpo JSON acepta cargas de hasta `50mb` (`express.json({ limit: "50mb" })`) para guardar cadenas `data:image/...;base64,...` directamente en `imageUrl`, además de mantener soporte de subida de archivos (`multer`) y carpeta estática `/uploads`.
* **Documentación API:** Disponible en `/api-docs` (interfaz Swagger UI) y `/api-docs.json`.

---

## Estructura del proyecto (Backend)

```text
backend/
├── controllers/
│   └── entityController.js   # Lectura/escritura JSON y lógica CRUD/paginación
├── db/
│   ├── jewelry.json          # Catálogo de joyas persistido en JSON
│   ├── users.json            # Usuarios (creado/actualizado automáticamente)
│   └── home.json             # Contenido de portada (/api/home-content)
├── middleware/
│   ├── auth.js               # Verificación de sesión/rol (verifyAdmin)
│   └── uploadJewelImage.js   # Configuración de multer (WEBP, JPEG, JPG, AVIF, máx. 5 MB)
├── routes/
│   ├── api.js                # Rutas de entidades, paginación y portada
│   ├── auth.js               # Registro e inicio de sesión
│   ├── location.js           # Países, comunidades y provincias
│   ├── cart.js               # Carrito
│   └── orders.js             # Pedidos y checkout
├── uploads/                  # Archivos estáticos servidos en /uploads
├── server.js                 # Punto de entrada de Express y configuración Swagger
└── package.json