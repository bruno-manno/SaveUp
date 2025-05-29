const Relatorio = require('../models/relatorioModel');

const gerarRelatorio = (req, res) => {
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).send('Usuário não autenticado');
  }

  // Get all report data in parallel
  Promise.all([
    new Promise((resolve, reject) => {
      Relatorio.gerarTotalPorUsuario(id_usuario, (err, results) => {
        if (err) reject(err);
        else resolve(results[0]?.total || 0);
      });
    }),
    new Promise((resolve, reject) => {
      Relatorio.gerarTotalPorTipo(id_usuario, (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    }),
    new Promise((resolve, reject) => {
      Relatorio.gerarTendenciaMensal(id_usuario, (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    }),
    new Promise((resolve, reject) => {
      Relatorio.gerarComparativoAnual(id_usuario, (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    })
  ])
  .then(([total, porTipo, tendenciaMensal, comparativoAnual]) => {
    res.json({
      total,
      porTipo,
      tendenciaMensal,
      comparativoAnual
    });
  })
  .catch(err => {
    console.error('Erro ao gerar relatório:', err);
    res.status(500).send('Erro ao gerar relatório');
  });
};

// Individual endpoints for specific data
const gerarTotalPorTipo = (req, res) => {
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).send('Usuário não autenticado');
  }

  Relatorio.gerarTotalPorTipo(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao gerar total por tipo:', err);
      return res.status(500).send('Erro ao gerar total por tipo');
    }
    res.json(results);
  });
};

const gerarTendenciaMensal = (req, res) => {
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).send('Usuário não autenticado');
  }

  Relatorio.gerarTendenciaMensal(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao gerar tendência mensal:', err);
      return res.status(500).send('Erro ao gerar tendência mensal');
    }
    res.json(results);
  });
};

const gerarComparativoAnual = (req, res) => {
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).send('Usuário não autenticado');
  }

  Relatorio.gerarComparativoAnual(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao gerar comparativo anual:', err);
      return res.status(500).send('Erro ao gerar comparativo anual');
    }
    res.json(results);
  });
};

module.exports = {
  gerarRelatorio,
  gerarTotalPorTipo,
  gerarTendenciaMensal,
  gerarComparativoAnual
};
