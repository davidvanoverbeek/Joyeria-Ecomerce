const fs = require("fs");
const path = require("path");

// Path to the countries data file
const countriesDataPath = path.join(__dirname, "../db/countries.json");

// Helper function to read countries data
const readCountriesData = () => {
  try {
    const data = fs.readFileSync(countriesDataPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading countries data:", error);
    return { countries: [] };
  }
};

// Get all countries
exports.getAllCountries = (req, res) => {
  const data = readCountriesData();
  res.json(data.countries);
};

// Get country by ID
exports.getCountryById = (req, res) => {
  const { id } = req.params;
  const data = readCountriesData();

  const country = data.countries.find((c) => c.id === id);

  if (!country) {
    return res.status(404).json({ message: "Country not found" });
  }

  res.json(country);
};

// Get countries by ISO code
exports.getCountryByIso = (req, res) => {
  const { isoCode } = req.params;
  const data = readCountriesData();

  const country = data.countries.find(
    (c) => c.isoCode.toLowerCase() === isoCode.toLowerCase()
  );

  if (!country) {
    return res.status(404).json({ message: "Country not found" });
  }

  res.json(country);
};

// Search countries
exports.searchCountries = (req, res) => {
  const { query } = req.query;
  const data = readCountriesData();

  if (!query) {
    return res.json(data.countries);
  }

  const lowercaseQuery = query.toLowerCase();
  const filteredCountries = data.countries.filter(
    (country) =>
      country.name.toLowerCase().includes(lowercaseQuery) ||
      country.isoCode.toLowerCase().includes(lowercaseQuery)
  );

  res.json(filteredCountries);
};
