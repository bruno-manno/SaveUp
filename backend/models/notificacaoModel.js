const db = require('../db');

const Notificacao = {
    criar: (notificacao, callback) => {
        const { id_usuario, tipo, metodo_envio } = notificacao;
        db.query('INSERT INTO notificacao (id_usuario, tipo_notificacao, metodo_envio) VALUES (?, ?, ?)',
            [id_usuario, tipo, metodo_envio], callback);
    },
    listar: (id_usuario, callback) => {
        db.query('SELECT * FROM notificacao WHERE id_usuario = ?', [id_usuario], callback);
    }
};

module.exports = Notificacao;
