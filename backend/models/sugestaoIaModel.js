const db = require('../db');

const SugestaoIa = {
    criar: (id_usuario, descricao, callback) => {
        db.query(`
            INSERT INTO sugestao_ia (id_usuario, descricao) 
            VALUES (?, ?)
        `, [id_usuario, descricao], callback);
    },

    listarPorUsuario: (id_usuario, callback) => {
        db.query('SELECT * FROM sugestao_ia WHERE id_usuario = ?', [id_usuario], callback);
    }
};

module.exports = SugestaoIa;
