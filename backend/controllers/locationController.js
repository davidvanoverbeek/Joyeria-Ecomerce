const fs = require("fs");
const path = require("path");

// Rutas a los nuevos archivos de datos corregidos
const countriesPath = path.join(__dirname, "../db/countries.json");
const comunitiesPath = path.join(__dirname, "../db/comunities.json"); // Cambiado a comunities.json
const provincesPath = path.join(__dirname, "../db/provinces.json");

const readJsonFile = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return null;
  }
};

// GET /api/location/countries
exports.getCountries = (req, res) => {
  try {
    const data = readJsonFile(countriesPath);
    if (!data) return res.status(500).json({ message: "Error reading countries data" });
    res.json(data.countries);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/location/comunities
exports.getCommunities = (req, res) => {
  try {
    const data = readJsonFile(comunitiesPath);
    if (!data) return res.status(500).json({ message: "Error reading comunities data" });
    res.json(data.comunities); // Cambiado a data.comunities
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/location/provinces/:comunityId
exports.getProvincesByCommunity = (req, res) => {
  try {
    const { comunityId } = req.params; // Captura el parámetro unificado de Angular

    if (!comunityId) {
      return res.status(400).json({ message: "Comunity ID is required" });
    }

    const data = readJsonFile(provincesPath);
    if (!data) return res.status(500).json({ message: "Error reading provinces data" });

    // Filtramos usando la propiedad unificada comunityId
    const filteredProvinces = data.provinces.filter(
      (province) => province.comunityId === comunityId
    );

    res.json(filteredProvinces);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
