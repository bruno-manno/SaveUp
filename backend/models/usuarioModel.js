const db = require('../db');

const Usuario = {
    criar: (usuario, callback) => {
        const { nome, email, senha } = usuario;
        db.query('INSERT INTO usuario (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome, email, senha], callback);
    },
    listar: (callback) => {
        db.query('SELECT id_usuario, nome, email FROM usuario', callback);
    }
};

module.exports = Usuario;
