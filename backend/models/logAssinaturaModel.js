const db = require('../db');

const LogAssinatura = {
    registrar: (id_assinatura, acao, detalhes, callback) => {
        db.query(`
            INSERT INTO log_assinatura (id_assinatura, acao, detalhes) 
            VALUES (?, ?, ?)
        `, [id_assinatura, acao, detalhes], callback);
    },

    listarPorAssinatura: (id_assinatura, callback) => {
        db.query('SELECT * FROM log_assinatura WHERE id_assinatura = ?', [id_assinatura], callback);
    }
};

module.exports = LogAssinatura;
