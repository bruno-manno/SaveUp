const db = require('../db');

const GastosAnuais = {
    // Obtém o total anual para um usuário
    getTotalAnual: (id_usuario, ano, callback) => {
        const sql = `
            SELECT valor_total 
            FROM gastos_anuais 
            WHERE id_usuario = ? AND ano = ?
        `;
        db.query(sql, [id_usuario, ano], callback);
    },

    // Inicializa ou atualiza o total anual
    atualizarTotalAnual: (id_usuario, valor, callback) => {
        const ano = new Date().getFullYear();
        const sql = `
            INSERT INTO gastos_anuais (id_usuario, ano, valor_total)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
            valor_total = valor_total + ?
        `;
        db.query(sql, [id_usuario, ano, valor, valor], callback);
    },

    // Obtém todos os totais anuais para um usuário
    getTodosTotaisAnuais: (id_usuario, callback) => {
        const sql = `
            SELECT ano, valor_total
            FROM gastos_anuais
            WHERE id_usuario = ?
            ORDER BY ano DESC
        `;
        db.query(sql, [id_usuario], callback);
    }
};

module.exports = GastosAnuais; 