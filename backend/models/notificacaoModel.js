const db = require('../db');

const Notificacao = {
    criar: (notificacao, callback) => {
        const { id_usuario, tipo, metodo_envio } = notificacao;
        db.query('INSERT INTO notificacao (id_usuario, tipo_notificacao, metodo_envio) VALUES (?, ?, ?)',
            [id_usuario, tipo, metodo_envio], callback);
    },

    listar: (id_usuario, callback) => {
        db.query('SELECT * FROM notificacao WHERE id_usuario = ?', [id_usuario], callback);
    },

    verificarPropriedade: (id_notificacao, id_usuario, callback) => {
        db.query('SELECT 1 FROM notificacao WHERE id_notificacao = ? AND id_usuario = ?',
            [id_notificacao, id_usuario],
            (err, results) => {
                if (err) return callback(err);
                callback(null, results.length > 0);
            }
        );
    },

    atualizar: (id, notificacao, callback) => {
        const { tipo, metodo_envio } = notificacao;
        db.query('UPDATE notificacao SET tipo_notificacao = ?, metodo_envio = ? WHERE id_notificacao = ?',
            [tipo, metodo_envio, id], callback);
    },

    deletar: (id, callback) => {
        db.query('DELETE FROM notificacao WHERE id_notificacao = ?', [id], callback);
    }
};

module.exports = Notificacao;
