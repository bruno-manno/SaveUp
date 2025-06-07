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
    const currentYear = new Date().getFullYear();
    const sql = `
      WITH RECURSIVE anos AS (
        SELECT ? as ano
        UNION ALL
        SELECT ano + 1
        FROM anos
        WHERE ano <= ?
      ),
      -- Get actual expenses from gastos_anuais
      gastos_pago AS (
        SELECT 
          ano,
          valor_total as total_pago
        FROM gastos_anuais
        WHERE id_usuario = ?
      ),
      -- Calculate expected expenses from subscriptions for future renewals
      gastos_esperado_renovacoes AS (
        SELECT 
          YEAR(vencimento) as ano,
          SUM(CASE 
            WHEN frequencia = 'MENSAL' THEN valor * 12
            WHEN frequencia = 'ANUAL' THEN valor
            WHEN frequencia = 'SEMANAL' THEN valor * 52
            WHEN frequencia = 'PERSONALIZADO' THEN valor
            ELSE 0
          END) as total_esperado_renovacoes
        FROM assinatura
        WHERE id_usuario = ?
          AND vencimento >= CURDATE()
          AND vencimento <= DATE_ADD(CURDATE(), INTERVAL 2 YEAR)
        GROUP BY YEAR(vencimento)
      )
      SELECT 
        a.ano,
        COALESCE(gp.total_pago, 0) as total_pago,
        COALESCE(ger.total_esperado_renovacoes, 0) as total_esperado_renovacoes
      FROM anos a
      LEFT JOIN gastos_pago gp ON a.ano = gp.ano
      LEFT JOIN gastos_esperado_renovacoes ger ON a.ano = ger.ano
      ORDER BY a.ano ASC;
    `;
    db.query(sql, [currentYear, currentYear + 2, id_usuario, id_usuario], (err, results) => {
      if (err) {
        console.error("Erro ao gerar comparativo anual (modelo):", err);
        return callback(err);
      }
      console.log("Resultados da query comparativoAnual:", results);
      callback(null, results);
    });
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
