const express = require('express');
const cors = require('cors');
const usuarioRoutes = require('./routes/usuarioRoutes');
const assinaturaRoutes = require('./routes/assinaturaRoutes');
const logAssinaturaRoutes = require('./routes/logAssinaturaRoutes');
const sugestaoIaRoutes = require('./routes/sugestaoIaRoutes');
const configuracaoRoutes = require('./routes/configuracaoRoutes');
app.use('/configuracoes', configuracaoRoutes);

const app = express();
app.use(cors());
app.use(express.json());

app.use('/usuarios', usuarioRoutes);
app.use('/assinaturas', assinaturaRoutes);

app.use('/logs-assinatura', logAssinaturaRoutes);
app.use('/sugestoes-ia', sugestaoIaRoutes);

const PORT = 3310;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);

});
