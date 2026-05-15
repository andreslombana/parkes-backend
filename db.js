const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: '69.6.201.123',
    user: 'andre266_parkes_bd', 
    password: 'x}M+so7Q1rRg', // <--- ¡Pon tu clave de MySQL aquí!
    database: 'andre266_par-kes',
    port: 3306,                       // Asegúrate de que el hosting use este puerto
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;