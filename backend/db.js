const mysql = require('mysql2');
const config = require('./config');

const connection = mysql.createConnection({
    host: config.DB_HOST,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
    port: process.env.DB_PORT
  });

connection.connect(err => {
    if (err) throw err;
    console.log('Conectado ao MySQL - database_saveup');
});

module.exports = connection;
