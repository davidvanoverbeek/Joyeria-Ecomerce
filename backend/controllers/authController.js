const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

const usersPath = path.join(__dirname, "../db/users.json");
const JWT_SECRET = "dayla-jewels-secret-key-2026"; // En producción, usar process.env.JWT_SECRT

const readUsers = () => {
  try {
    if (!fs.existsSync(usersPath)) {
      fs.writeFileSync(usersPath, JSON.stringify({ users: [] }, null, 2), "utf8");
      return { users: [] };
    }
    const data = fs.readFileSync(usersPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return { users: [] };
  }
};

const writeUsers = (data) => {
  try {
    fs.writeFileSync(usersPath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    return false;
  }
};

// POST /api/auth/signup -> Registro
exports.signup = async (req, res) => {
  try {
    // Captura los parámetros exactos enviados por el FormBuilder de Angular
    const { email, password, name, surname, countryId, comunityId, provinceId, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: "El nombre, el correo y la contraseña son obligatorios." });
    }
    if (!countryId || !comunityId || !provinceId) {
      return res.status(400).json({ message: "Todos los campos de localización son requeridos." });
    }

    const data = readUsers();

    const existingUser = data.users.find((user) => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: "Este correo electrónico ya está registrado." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Creamos el registro del usuario traduciendo limpiamente las propiedades a la semántica del Back
    const newUser = {
      id: uuidv4(), // Evita fallos de 'crypto is not defined'
      name: name.trim(),
      surname: surname ? surname.trim() : '',
      email,
      password: hashedPassword,
      countryId: comunityId || "1",
      communityId: comunityId || "01", // Mapeo de comunityId (Front) a communityId (Back)
      provinceId: provinceId || "28",
      role: role ? role.toUpperCase() : "USER",
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);

    if (writeUsers(data)) {
      const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: "24h" });
      const { password: pwd, ...userWithoutPassword } = newUser;

      // Estructura exacta requerida por la interfaz AuthResponse de Angular
      res.status(201).json({
        user: {
          id: userWithoutPassword.id,
          email: userWithoutPassword.email,
          name: userWithoutPassword.name,
          suename: userWithoutPassword.surname,
          role: userWithoutPassword.role
        },
        token
      });
    } else {
      res.status(500).json({ message: "Error crítico al escribir el usuario en la base de datos." });
    }
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Error interno del servidor en el proceso de registro." });
  }
};

// POST /api/auth/signin -> Login
exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "El correo y la contraseña son campos obligatorios." });
    }

    const data = readUsers();
    const user = data.users.find((user) => user.email === email);

    if (!user) {
      return res.status(400).json({ message: "Credenciales de acceso incorrectas." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Credenciales de acceso incorrectas." });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "24h" });
    
    // Estructura exacta requerida por la interfaz AuthResponse de Angular
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role || "USER"
      },
      token
    });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Error interno del servidor al iniciar sesión." });
  }
};

exports.JWT_SECRET = JWT_SECRET;
