const db = require('../db');

const Usuario = {
    criar: (usuario, callback) => {
        const { nome, email, senha } = usuario;
        db.query('INSERT INTO usuario (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome, email, senha], callback);
    },

    listar: (callback) => {
        db.query('SELECT id_usuario, nome, email FROM usuario', callback);
    },

    atualizar: (id, usuario, callback) => {
        const { nome, email } = usuario;
        db.query('UPDATE usuario SET nome = ?, email = ? WHERE id_usuario = ?',
            [nome, email, id], callback);
    },

    deletar: (id, callback) => {
        db.query('DELETE FROM usuario WHERE id_usuario = ?', [id], callback);
    }
};

module.exports = Usuario;