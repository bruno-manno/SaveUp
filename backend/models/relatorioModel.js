const db = require('../db');

const Relatorio = {
  gerarTotalPorUsuario: (id_usuario, callback) => {
    const sql = `
      SELECT SUM(valor) AS total 
      FROM assinatura 
      WHERE id_usuario = ? 
      AND vencimento >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
      AND vencimento <= LAST_DAY(CURDATE());
    `;
    db.query(sql, [id_usuario], callback);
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
      -- Select all subscriptions for the user within the broad date range
      assinaturas_validas AS (
          SELECT 
              id_assinatura,
              valor,
              frequencia,
              vencimento
          FROM assinatura
          WHERE id_usuario = ?
            -- Assuming 'vencimento' is the start date for calculation purposes
            AND vencimento <= DATE_FORMAT(DATE_ADD(CURRENT_DATE, INTERVAL 2 YEAR), '%Y-12-31')
      )
      -- Aggregate total value for each month
      SELECT 
        DATE_FORMAT(m.mes, '%Y-%m') as mes,
        COALESCE(SUM(CASE 
            -- For Monthly: include value for every month within the range if subscription started before or in the month
            WHEN a.frequencia = 'MENSAL' 
                 THEN a.valor
            -- For others: include value only if the vencimento is in this specific month
            WHEN (a.frequencia = 'ANUAL' OR a.frequencia = 'SEMANAL' OR a.frequencia = 'PERSONALIZADO')
                 AND YEAR(a.vencimento) = YEAR(m.mes)
                 AND MONTH(a.vencimento) = MONTH(m.mes)
                 THEN a.valor
            ELSE 0
        END), 0) as total
      FROM meses m
      LEFT JOIN assinaturas_validas a ON (
        -- Join condition based on frequency logic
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
    // First, find the min and max year of subscriptions for the user
    // const getYearRangeSql = `
    //   SELECT 
    //     MIN(YEAR(vencimento)) as min_y,
    //     MAX(YEAR(vencimento)) as max_y
    //   FROM assinatura
    //   WHERE id_usuario = ?;
    // `;

    // db.query(getYearRangeSql, [id_usuario], (err, results) => {
    //   if (err) {
    //     console.error('Erro ao obter range de anos das assinaturas:', err);
    //     return callback(err);
    //   }

      const currentYear = new Date().getFullYear();
      const startYear = currentYear - 1; // One year prior
      const endYear = currentYear + 2;   // Two years future

    //   let startYear;
    //   let endYear;

    //   if (results && results.length > 0 && results[0].min_y !== null) {
    //     // If subscriptions exist, calculate range based on min/max years
    //     const minSubYear = results[0].min_y;
    //     const maxSubYear = results[0].max_y;
    //     startYear = minSubYear - 1; // One year prior to the minimum subscription year
    //     endYear = maxSubYear + 2;   // Two years following the maximum subscription year
    //   } else {
    //     // If no subscriptions, show a default range (e.g., last year to two years ahead)
    //     startYear = currentYear - 1;
    //     endYear = currentYear + 2;
    //   }
        
    //   // Ensure the range includes at least the current year + 2 years if the calculated range is smaller
    //   if (endYear < currentYear + 2) {
    //       endYear = currentYear + 2;
    //   }
        
    //   // Ensure the range includes at least the current year - 1 if the calculated range is larger
    //     if (startYear > currentYear - 1) {
    //         startYear = currentYear - 1;
    //     }

      // Now, generate the annual report using the determined year range
      const reportSql = `
        WITH RECURSIVE anos AS (
          SELECT ? as ano
          UNION ALL
          SELECT ano + 1
          FROM anos
          WHERE ano <= ?
        ),
        assinaturas_ano AS (
          SELECT 
            a.ano,
            s.id_assinatura,
            s.valor,
            s.frequencia,
            s.vencimento
          FROM anos a
          CROSS JOIN assinatura s
          WHERE s.id_usuario = ?
            AND (
              -- Mensal: conta todo ano from their start year within the report range
              (s.frequencia = 'MENSAL' AND YEAR(s.vencimento) <= a.ano)
              OR
              -- Anual, Semanal, Personalizado: conta only in the year of their vencimento
              ((s.frequencia = 'ANUAL' OR s.frequencia = 'SEMANAL' OR s.frequencia = 'PERSONALIZADO') AND YEAR(s.vencimento) = a.ano)
            )
        )
        SELECT 
          a.ano,
          COALESCE(SUM(s.valor), 0) as total
        FROM anos a
        LEFT JOIN assinaturas_ano s ON s.ano = a.ano
        GROUP BY a.ano
        ORDER BY a.ano;
      `;

      db.query(reportSql, [startYear, endYear, id_usuario], callback);
    // });
  }
};

module.exports = Relatorio;
