const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const dbPath = path.join(__dirname, "../db");

// Helper seguro para leer los JSON de la base de datos
const readData = (table) => {
  const dataPath = path.join(dbPath, `${table}.json`);
  try {
    if (!fs.existsSync(dataPath)) {
      fs.writeFileSync(dataPath, JSON.stringify({ entities: [] }, null, 2), "utf8");
      return { entities: [] };
    }
    const data = fs.readFileSync(dataPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error leyendo la tabla ${table}:`, error);
    return { entities: [] };
  }
};

// Helper seguro para escribir en los JSON
const writeData = (data, table) => {
  const dataPath = path.join(dbPath, `${table}.json`);
  try {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error(`Error escribiendo en la tabla ${table}:`, error);
    return false;
  }
};

// GET /api/entities/:id -> Devuelve una joya específica para la Vista de Detalles
exports.getEntityById = (req, res) => {
  const { id } = req.params;
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewelry.json
  const data = readData(table);

  const entity = data.entities.find((e) => e.id === id);

  if (!entity) {
    return res.status(404).json({ message: "Pieza de joyería no encontrada en el inventario." });
  }

  res.json(entity);
};

// GET /api/paginated-entities -> Catálogo Paginado adaptado a Angular
exports.getPaginatedEntities = (req, res) => {
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewerly.json
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6;
  const sortField = req.query.sortField || "id";
  const sortOrder = req.query.sortOrder || "desc";
  const searchTerm = req.query.search || "";

  const data = readData(table);

  // Verificación de seguridad si no hay registros cargados fisicamente
  if (!data.entities ||data.entities.length === 0) {
    return res.json({ data: [], total: 0, page, limit });
  }

  let filteredEntities = [...data.entities];

  // Filtro de búsqueda de texto integrado
  if (searchTerm) {
    filteredEntities = filteredEntities.filter((entity) => {
      return Object.values(entity).some((value) => 
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }

  // Ordenación dinámica
  filteredEntities.sort((a, b) => {
    const valueA = a[sortField] !== undefined ? a[sortField] : "";
    const valueB = b[sortField] !== undefined ? b[sortField] : "";
    return sortOrder.toLowerCase() === "asc"
      ? String(valueA).localeCompare(String(valueB))
      : String(valueB).localeCompare(String(valueA));
  });

  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedEntities = filteredEntities.slice(startIndex, endIndex);

  // Sincronización Estricta con PaginatedResponse<T> del Frontend
  res.json({
    data: paginatedEntities,
    entities: paginatedEntities,
    total: filteredEntities.length,
    page,
    limit
  });
};

// Métodos CRUD globales (Para uso del panel de administración protegido)
exports.getAllEntities = (req, res) => {
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewerly.json
  const data = readData(table);
  res.json(data.entities);
};

exports.createEntity = (req, res) => {
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewerly.json
  const data = readData(table);
  const newEntity = {
    id: uuidv4(),
    ...req.body,
    createdAt: new Date().toISOString()
  };

  data.entities.push(newEntity);

  if (writeData(data, table)) {
    res.status(201).json(newEntity);
  } else {
    res.status(500).json({ message: "Fallo al crear la entidad." });
  }
};

exports.updateEntity = (req, res) => {
  const { id } = req.params;
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewerly.json
  const data = readData(table);
  const index = data.entities.findIndex((e) => e.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Entidad no encontrada." });
  }

  const updatedEntity = {
    ...data.entities[index],
    ...req.body,
    id,
    updatedAt: new Date().toISOString()
  };

  data.entities[index] = updatedEntity;

  if (writeData(data, table)) {
    res.json(updatedEntity);
  } else {
    res.status(500).json({ message: "Fallo al actualizar la entidad." });
  }
};

exports.deleteEntity = (req, res) => {
  const { id } = req.params;
  const table = req.query.table || "jewelry"; // Por defecto apunta a -> jewerly.json
  const data = readData(table);
  const index = data.entities.findIndex((e) => e.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Entidad no encontrada." });
  }

  data.entities.splice(index, 1);

  if (writeData(data, table)) {
    res.json({ message: "Entidad eliminada con éxito." });
  } else {
    res.status(500).json({ message: "Fallo al eliminar la entidad." });
  }
};
