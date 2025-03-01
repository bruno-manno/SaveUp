const LogAssinatura = require('../models/logAssinaturaModel');

exports.listarLogs = (req, res) => {
    const { id_assinatura } = req.params;
    LogAssinatura.listarPorAssinatura(id_assinatura, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};
