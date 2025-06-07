const db = require('../db');
const GastosAnuais = require('./gastosAnuaisModel');

const Relatorio = {
  gerarTotalPorUsuario: (id_usuario, callback) => {
    const ano = new Date().getFullYear();
    GastosAnuais.getTotalAnual(id_usuario, ano, (err, results) => {
      if (err) {
        return callback(err);
      }
      callback(null, results[0]?.valor_total || 0);
    });
  },

  gerarTotalMesAtual: (id_usuario, callback) => {
    const sql = `
      SELECT SUM(valor) AS total 
      FROM assinatura 
      WHERE id_usuario = ? 
      AND YEAR(vencimento) = YEAR(CURDATE())
      AND MONTH(vencimento) = MONTH(CURDATE());
    `;
    db.query(sql, [id_usuario], callback);
  },

  gerarTotalPorTipo: (id_usuario, callback) => {
    const sql = `
      SELECT 
        tipo,
        COUNT(*) as quantidade,
        SUM(valor) as total
      FROM assinatura 
      WHERE id_usuario = ?
      GROUP BY tipo
    `;
    db.query(sql, [id_usuario], callback);
  },

  gerarTendenciaMensal: (id_usuario, callback) => {
    const sql = `
      WITH RECURSIVE meses AS (
        SELECT 
          DATE_FORMAT(DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR), '%Y-01-01') as mes
        UNION ALL
        SELECT 
          DATE_ADD(mes, INTERVAL 1 MONTH)
        FROM meses
        WHERE mes <= DATE_FORMAT(DATE_ADD(CURRENT_DATE, INTERVAL 2 YEAR), '%Y-12-01')
      ),
      assinaturas_validas AS (
          SELECT 
              id_assinatura,
              valor,
              frequencia,
              vencimento
          FROM assinatura
          WHERE id_usuario = ?
            AND vencimento <= DATE_FORMAT(DATE_ADD(CURRENT_DATE, INTERVAL 2 YEAR), '%Y-12-31')
      )
      SELECT 
        DATE_FORMAT(m.mes, '%Y-%m') as mes,
        COALESCE(SUM(CASE 
            WHEN a.frequencia = 'MENSAL' 
                 THEN a.valor
            WHEN (a.frequencia = 'ANUAL' OR a.frequencia = 'SEMANAL' OR a.frequencia = 'PERSONALIZADO')
                 AND YEAR(a.vencimento) = YEAR(m.mes)
                 AND MONTH(a.vencimento) = MONTH(m.mes)
                 THEN a.valor
            ELSE 0
        END), 0) as total
      FROM meses m
      LEFT JOIN assinaturas_validas a ON (
        (a.frequencia = 'MENSAL' AND a.vencimento <= DATE_ADD(m.mes, INTERVAL 1 MONTH))
        OR
        ((a.frequencia = 'ANUAL' OR a.frequencia = 'SEMANAL' OR a.frequencia = 'PERSONALIZADO') AND YEAR(a.vencimento) = YEAR(m.mes) AND MONTH(a.vencimento) = MONTH(m.mes))
      )
      GROUP BY m.mes
      ORDER BY m.mes
    `;
    db.query(sql, [id_usuario], callback);
  },

  gerarComparativoAnual: (id_usuario, callback) => {
    // Get all yearly totals from gastos_anuais
    const sql = `
      SELECT 
        ano,
        valor_total as total
      FROM gastos_anuais
      WHERE id_usuario = ?
      ORDER BY ano DESC
    `;
    db.query(sql, [id_usuario], callback);
  },

  // New method to get total for a specific year
  gerarTotalAno: (id_usuario, ano, callback) => {
    GastosAnuais.getTotalAnual(id_usuario, ano, (err, results) => {
      if (err) {
        return callback(err);
      }
      callback(null, results[0]?.valor_total || 0);
    });
  }
};

module.exports = Relatorio;
