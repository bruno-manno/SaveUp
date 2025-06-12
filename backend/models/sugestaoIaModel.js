const db = require('../db');

const SugestaoIa = {
    criar: (id_usuario, descricao, titulo, economia_potencial, acao_recomendada, fonte, status, data_implementacao, callback) => {
        db.query(`
            INSERT INTO sugestao_ia (
                id_usuario, 
                descricao, 
                titulo, 
                economia_potencial, 
                acao_recomendada, 
                fonte, 
                status, 
                data_implementacao
            ) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            id_usuario, 
            descricao, 
            titulo, 
            economia_potencial, 
            acao_recomendada, 
            fonte, 
            status, 
            data_implementacao
        ], callback);
    },

    listarPorUsuario: (id_usuario, callback) => {
        db.query('SELECT * FROM sugestao_ia WHERE id_usuario = ?', [id_usuario], callback);
    },

    verificarUltimaGeracao: (id_usuario, callback) => {
        db.query(`
            SELECT criada_em 
            FROM sugestao_ia 
            WHERE id_usuario = ? 
            ORDER BY criada_em DESC 
            LIMIT 1
        `, [id_usuario], callback);
    },

    limparSugestoesAntigas: (id_usuario, callback) => {
        db.query(`
            DELETE FROM sugestao_ia 
            WHERE id_usuario = ?
        `, [id_usuario], callback);
    }
};

module.exports = SugestaoIa;
