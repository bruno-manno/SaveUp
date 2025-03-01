const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'senha',
    database: 'gestor_assinaturas'
});

connection.connect(err => {
    if (err) throw err;
    console.log('Conectado ao MySQL');
});

module.exports = connection;
