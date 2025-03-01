const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',        // ajuste conforme MySQL Workbench
    password: 'qiophf!@*(10fqjop',   // ajuste conforme MySQL Workbench
    database: 'database_saveup',  // banco oficial
    port: 3310
});

connection.connect(err => {
    if (err) throw err;
    console.log('Conectado ao MySQL - database_saveup');
});

module.exports = connection;
