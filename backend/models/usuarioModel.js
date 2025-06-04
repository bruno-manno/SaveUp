const db = require('../db');
const bcrypt = require('bcrypt');

const Usuario = {
    criar: (usuario, callback) => {
        const { nome, email, senha } = usuario;
        
        // Verifica se o email já existe
        db.query('SELECT 1 FROM usuario WHERE email = ?', [email], (err, results) => {
            if (err) return callback(err);
            if (results.length > 0) {
                return callback(new Error('Email já está em uso'));
            }

            // Cria o hash da senha
            const hash = bcrypt.hashSync(senha, 10);

            // Insere o usuário
            db.query(
                'INSERT INTO usuario (nome, email, senha_hash) VALUES (?, ?, ?)',
                [nome, email, hash],
                callback
            );
        });
    },

    listar: (callback) => {
        db.query('SELECT id_usuario, nome, email FROM usuario', callback);
    },

    buscarPorEmail: (email, callback) => {
        db.query('SELECT * FROM usuario WHERE email = ?', [email], callback);
    },

    buscarPorId: (id, callback) => {
        db.query('SELECT * FROM usuario WHERE id_usuario = ?', [id], callback);
    },

    atualizar: (id, usuario, callback) => {
        const { nome, email, senha, receber_notificacoes, dias_antecedencia_notificacao } = usuario;
        
        // Se houver nova senha, cria o hash
        if (senha) {
            const hash = bcrypt.hashSync(senha, 10);
            db.query(
                'UPDATE usuario SET nome = ?, email = ?, senha_hash = ?, receber_notificacoes = ?, dias_antecedencia_notificacao = ? WHERE id_usuario = ?',
                [nome, email, hash, receber_notificacoes, dias_antecedencia_notificacao, id],
                callback
            );
        } else {
            db.query(
                'UPDATE usuario SET nome = ?, email = ?, receber_notificacoes = ?, dias_antecedencia_notificacao = ? WHERE id_usuario = ?',
                [nome, email, receber_notificacoes, dias_antecedencia_notificacao, id],
                callback
            );
        }
    },

    deletar: (id, callback) => {
        db.query('DELETE FROM usuario WHERE id_usuario = ?', [id], callback);
    },

    verificarPermissao: (id_usuario, permissao, callback) => {
        db.query(
            'SELECT 1 FROM usuario WHERE id_usuario = ? AND permissao = ?',
            [id_usuario, permissao],
            (err, results) => {
                if (err) return callback(err);
                callback(null, results.length > 0);
            }
        );
    }
};

module.exports = Usuario;