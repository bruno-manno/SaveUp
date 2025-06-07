const db = require('../db');
const bcrypt = require('bcrypt');

const Usuario = {
    criar: (usuario, callback) => {
        const { nome, email, senha, config_notificacoes, premium, criado_em } = usuario;
        const senha_hash = bcrypt.hashSync(senha, 10);
        db.query('INSERT INTO usuario (nome, email, senha_hash, config_notificacoes, premium, criado_em) VALUES (?, ?, ?, ?, ?, ?)', 
            [nome, email, senha_hash, config_notificacoes, premium, criado_em], callback);
    },

    listar: (callback) => {
        db.query('SELECT id_usuario, nome, email FROM usuario', callback);
    },

    buscarPorEmail: (email, callback) => {
        db.query('SELECT * FROM usuario WHERE email = ?', [email], (err, results) => {
            if (err) return callback(err);
            callback(null, results);
        });
    },

    buscarPorId: (id, callback) => {
        db.query('SELECT * FROM usuario WHERE id_usuario = ?', [id], (err, results) => {
            if (err) return callback(err);
            callback(null, results);
        });
    },

    atualizar: (id, usuario, callback) => {
        const { nome, email, senha, receber_notificacoes, dias_antecedencia_notificacao, receber_notificacoes_email } = usuario;
        
        let query = 'UPDATE usuario SET';
        const params = [];
        const fieldsToUpdate = [];

        if (nome !== undefined) { fieldsToUpdate.push('nome = ?'); params.push(nome); }
        if (email !== undefined) { fieldsToUpdate.push('email = ?'); params.push(email); }
        if (senha !== undefined) { fieldsToUpdate.push('senha_hash = ?'); params.push(bcrypt.hashSync(senha, 10)); }
        if (receber_notificacoes !== undefined) { fieldsToUpdate.push('receber_notificacoes = ?'); params.push(receber_notificacoes); }
        if (dias_antecedencia_notificacao !== undefined) { fieldsToUpdate.push('dias_antecedencia_notificacao = ?'); params.push(dias_antecedencia_notificacao); }
        if (receber_notificacoes_email !== undefined) { fieldsToUpdate.push('receber_notificacoes_email = ?'); params.push(receber_notificacoes_email); }

        if (fieldsToUpdate.length === 0) {
            return callback(null);
        }

        query += ' ' + fieldsToUpdate.join(', ') + ' WHERE id_usuario = ?';
        params.push(id);

        db.query(query, params, (err, result) => {
            if (err) {
                console.error('Error updating user:', err);
                if (err.code === 'ER_DUP_ENTRY') {
                    return callback(new Error('Email já está em uso'));
                }
                return callback(err);
            }
            if (result.affectedRows === 0) {
                 // console.warn(`Attempted to update user with id ${id} but no rows were affected (data might be the same or user not found).`);
            }
            callback(null);
        });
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