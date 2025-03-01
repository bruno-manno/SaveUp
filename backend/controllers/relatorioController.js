const Relatorio = require('../models/relatorioModel');

exports.gerarRelatorio = (req, res) => {
    const { id_usuario } = req.query;
    Relatorio.gerarRelatorio(id_usuario, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json({ total: results[0].total || 0 });
    });
};
