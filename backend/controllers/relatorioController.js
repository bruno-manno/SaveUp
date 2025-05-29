const Relatorio = require('../models/relatorioModel');

const gerarRelatorio = (req, res) => {
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).send('Usuário não autenticado');
  }

  Relatorio.gerarTotalPorUsuario(id_usuario, (err, results) => {
    if (err) {
      console.error('Erro ao gerar relatório:', err);
      return res.status(500).send('Erro ao gerar relatório');
    }

    const total = results?.[0]?.total || 0;
    res.json({ total });
  });
};

module.exports = {
  gerarRelatorio
};
