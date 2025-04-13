const db = require('../db');

const Configuracao = {
    listar: (callback) => {
        db.query('SELECT * FROM configuracao', callback);
    },

    atualizar: (chave, valor, callback) => {
        db.query(`
            INSERT INTO configuracao (chave, valor) 
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE valor = VALUES(valor)
        `, [chave, valor], callback);
    }
};

module.exports = Configuracao;
