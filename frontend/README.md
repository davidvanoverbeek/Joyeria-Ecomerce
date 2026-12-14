# Frontend — Dayla Jewels (Angular)

Aplicación web desarrollada con **Angular** para la tienda y el panel de administración de joyería, incluyendo gestión de piezas desde `AdminJewelComponent`, validación de archivos y envío de imágenes en **Base64**.

---

## Características principales

* **Panel de administración (`AdminJewelComponent`):** Creación, edición, eliminación y listado de joyas (`Anillos`, `Collares`, `Pendientes`, `Pulseras`).
* **Subida de imágenes en Base64:**
  * Selector entre modo **URL** (`url`) y **archivo local** (`file`).
  * Validación de extensiones (`.webp`, `.jpeg`, `.jpg`, `.avif`), tipos MIME permitidos y tamaño máximo de **5 MB**.
  * Lectura mediante `FileReader.readAsDataURL` para obtener la cadena `data:image/...;base64,...` y enviarla dentro de `imageUrl` en peticiones JSON (`Content-Type: application/json`).
  * Vista previa en tiempo real antes de guardar (`activePreviewSrc`).
* **Experiencia de usuario:** Integración con `TranslationService` para textos y `ToastService` para notificaciones de éxito y error.

---

## Requisitos previos

* **Node.js** y **npm** instalados en el equipo.
* **Angular CLI** (opcional, si ejecutas `ng` directamente en lugar de scripts de `npm`).
* Backend de Dayla Jewels en ejecución (por defecto en `http://localhost:3000`).

---

## Instalación y puesta en marcha

1. **Instalar dependencias:**
   ```bash
   npm install