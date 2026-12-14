# Dayla Jewels — E-commerce y Panel de Administración

Proyecto full-stack compuesto por un **backend en Node.js / Express** (con persistencia en JSON y documentación Swagger) y un **frontend en Angular** con panel de administración y carga de imágenes de joyería en **Base64**.

---

## Arquitectura general

* **Backend (`backend/`):** Expone la API REST (por defecto en `http://localhost:3000`), gestiona autenticación y permisos de administrador, sirve recursos estáticos y guarda los datos en archivos JSON (como `db/jewelry.json`).
* **Frontend (proyecto Angular):** Interfaz web y panel de administración (`AdminJewelComponent`) que consume la API y permite crear o editar piezas con `imageUrl` mediante URL o archivo local convertido a Base64 (**WEBP, JPEG, JPG o AVIF**, hasta **5 MB**).

---

## Puesta en marcha en local

Abre dos terminales (una para cada servicio):

### 1. Backend
```bash
cd backend
npm install
node server.js