const db = require('../db');

const GastosAnuais = {
    // Get yearly total for a user
    getTotalAnual: (id_usuario, ano, callback) => {
        const sql = `
            SELECT valor_total 
            FROM gastos_anuais 
            WHERE id_usuario = ? AND ano = ?
        `;
        db.query(sql, [id_usuario, ano], callback);
    },

    // Initialize or update yearly total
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

    // Get all yearly totals for a user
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