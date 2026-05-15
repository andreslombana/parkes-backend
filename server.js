const express = require('express');
const cors = require('cors');
const db = require('./db'); // Conexión a la DB
const app = express();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

app.use(cors());
app.use(express.json());

const JWT_SECRET = "mi_clave_secreta_super_pro"; // Cambia esto por algo difícil

// --- RUTA: REGISTRO DE USUARIOS ---
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    
    try {
        // 1. Encriptamos la clave (Seguridad ante todo)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // 2. Guardamos en el hosting
        const [result] = await db.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        
        res.status(201).json({ message: "Usuario creado con éxito", userId: result.insertId });
    } catch (error) {
        res.status(500).json({ error: "Error: El usuario o email ya existen." });
    }
});

// --- RUTA: LOGIN (Generar el brazalete JWT) ---
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });

        const user = rows[0];
        
        // Verificamos si la clave coincide con el hash
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ error: "Contraseña incorrecta" });

        // Creamos el Token
        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '72h' });
        
        res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
        res.status(500).json({ error: "Error en el inicio de sesión" });
    }
});

// --- Prueba rápida para ver si funciona ---
app.get('/ping', (req, res) => {
    res.send('¡Servidor de Par-kés funcionando!');
});

// --- Endpoint para ver el balance ---
// Usaremos la lógica que tienes en src/services/walletService.js
app.get('/balance/:userId', async (req, res) => {
    const userId = req.params.userId;
    try {
        const [rows] = await db.query(
            'SELECT SUM(amount) as total FROM tokens_ledger WHERE user_id = ?',
            [userId]
        );
        const saldo = rows[0].total || 0;
        res.json({ balance: saldo });
    } catch (error) {
        // --- AGREGA ESTA LÍNEA AQUÍ ABAJO ---
        console.error("EL ERROR REAL ES:", error); 
        
        res.status(500).json({ error: "Error en la base de datos", details: error.message });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor profesional corriendo en el puerto ${PORT}`);
});