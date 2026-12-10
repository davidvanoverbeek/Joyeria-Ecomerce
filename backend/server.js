const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const apiRoutes = require("./routes/api");
const authRoutes = require("./routes/auth");
const locationRoutes = require("./routes/location");
const cartRoutes = require("./routes/cart");
const ordesRoutes = require("./routes/orders");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Habilitar CORS para todas las rutas
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: false, limit: "50mb" }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Funcion para asegurar el Administrador Principal
async function ensureMainExists() {
  const userPath = path.join(__dirname, "db/users.json");

  try {
    let data = { users: [] };
    if (fs.existsSync(userPath)) {
      const fileContent = fs.readFileSync(userPath, "utf-8");
      if (fileContent.trim()) {
        data = JSON.parse(fileContent);
      }
    }

    const adminExists = data.users.some(u => u.role && u.role.toUpperCase() === 'ADMIN');

    if (!adminExists) {
      console.log("No se detectó ningun administrador. Creando admin principal...");

      const hashedPasword = await bcrypt.hash("Admin1234*", 10);
      const mainAdmin = {
        id: uuidv4(),
        name: "Administrador",
        surname: "Dayla",
        email: "admin@daylajewels.com",
        password: hashedPasword,
        countryId: "1",
        communityId: "01",
        provinceId: "28",
        role: "ADMIN",
        createdAt: new Date().toISOString()
      };

      data.users.push(mainAdmin);
      fs.writeFileSync(userPath, JSON.stringify(data, null, 2), "utf-8");
      console.log("Admin principal creado con exito: admin@daylajewels.com / Admin1234*");
    }
  } catch (error) {
    console.error("Error al verificar/crear el administrador princial", error);
  }
}

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", ordesRoutes);
app.use("/api/checkout", ordesRoutes);
app.use("/api", apiRoutes);

// Swagger JSON
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Basic route for testing
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Jewerly E-commerce API",
    documentation: "Check /api-docs for the API documentation",
    authentication: {
      signup: "POST /auth/signup",
      signin: "POST /auth/signin",
    },
    location: {
      getCountries: "GET /api/location/countries",
      getCommunities: "GET /api/location/comunities",
      getProvincesByCommunity: "GET /api/location/provinces/:comunityId",
    },
    endpoints: {
      getPaginatedEntities: "GET /api/paginated-entities",
      getAllEntities: "GET /api/entities",
      getEntityById: "GET /api/entities/:id",
      createEntity: "POST /api/entities",
      updateEntity: "PUT /api/entities/:id",
      deleteEntity: "DELETE /api/entities/:id",
    },
  });
});

// Start server
app.listen(PORT, async () => {
  await ensureMainExists();
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(
    `API Documentation available at http://localhost:${PORT}/api-docs`
  );
});
