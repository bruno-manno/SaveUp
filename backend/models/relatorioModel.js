const db = require('../db');

const Relatorio = {
  gerarTotalPorUsuario: (id_usuario, callback) => {
    const sql = `
      SELECT SUM(valor) AS total 
      FROM assinatura 
      WHERE id_usuario = ? 
      AND (
        -- Mensal: conta todo mês
        (frequencia = 'MENSAL')
        OR
        -- Anual: conta no mês do vencimento
        (frequencia = 'ANUAL' AND MONTH(vencimento) = MONTH(CURRENT_DATE))
        OR
        -- Semanal: conta no mês do vencimento
        (frequencia = 'SEMANAL' AND MONTH(vencimento) = MONTH(CURRENT_DATE))
        OR
        -- Personalizado: conta no mês do vencimento
        (frequencia = 'PERSONALIZADO' AND MONTH(vencimento) = MONTH(CURRENT_DATE))
      )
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
          DATE_FORMAT(CURRENT_DATE, '%Y-%m-01') as mes
        UNION ALL
        SELECT 
          DATE_ADD(mes, INTERVAL 1 MONTH)
        FROM meses
        WHERE mes < DATE_ADD(CURRENT_DATE, INTERVAL 11 MONTH)
      ),
      assinaturas_mes AS (
        SELECT 
          m.mes,
          a.id_assinatura,
          a.valor,
          a.frequencia,
          a.vencimento
        FROM meses m
        CROSS JOIN assinatura a
        WHERE a.id_usuario = ?
          AND (
            -- Mensal: conta todo mês
            (a.frequencia = 'MENSAL')
            OR
            -- Anual: conta no mês do vencimento
            (a.frequencia = 'ANUAL' AND MONTH(a.vencimento) = MONTH(m.mes))
            OR
            -- Semanal: conta no mês do vencimento
            (a.frequencia = 'SEMANAL' AND MONTH(a.vencimento) = MONTH(m.mes))
            OR
            -- Personalizado: conta no mês do vencimento
            (a.frequencia = 'PERSONALIZADO' AND MONTH(a.vencimento) = MONTH(m.mes))
          )
      )
      SELECT 
        DATE_FORMAT(mes, '%Y-%m') as mes,
        SUM(valor) as total
      FROM assinaturas_mes
      GROUP BY mes
      ORDER BY mes
    `;
    db.query(sql, [id_usuario], callback);
  },

  gerarComparativoAnual: (id_usuario, callback) => {
    const sql = `
      WITH RECURSIVE anos AS (
        SELECT YEAR(CURRENT_DATE) - 1 as ano
        UNION ALL
        SELECT ano + 1
        FROM anos
        WHERE ano < YEAR(CURRENT_DATE)
      )
      SELECT 
        a.ano,
        COALESCE(SUM(s.valor), 0) as total
      FROM anos a
      LEFT JOIN assinatura s ON 
        s.id_usuario = ? AND
        (
          -- Mensal: conta todo ano
          (s.frequencia = 'MENSAL')
          OR
          -- Anual: conta no ano do vencimento
          (s.frequencia = 'ANUAL' AND YEAR(s.vencimento) = a.ano)
          OR
          -- Semanal: conta no ano do vencimento
          (s.frequencia = 'SEMANAL' AND YEAR(s.vencimento) = a.ano)
          OR
          -- Personalizado: conta no ano do vencimento
          (s.frequencia = 'PERSONALIZADO' AND YEAR(s.vencimento) = a.ano)
        )
      GROUP BY a.ano
      ORDER BY a.ano
    `;
    db.query(sql, [id_usuario], callback);
  }
};

module.exports = Relatorio;
