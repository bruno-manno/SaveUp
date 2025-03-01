const express = require('express');
const cors = require('cors');
const usuarioRoutes = require('./routes/usuarioRoutes');
const assinaturaRoutes = require('./routes/assinaturaRoutes');
const logAssinaturaRoutes = require('./routes/logAssinaturaRoutes');
const sugestaoIaRoutes = require('./routes/sugestaoIaRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/usuarios', usuarioRoutes);
app.use('/assinaturas', assinaturaRoutes);

app.use('/logs-assinatura', logAssinaturaRoutes);
app.use('/sugestoes-ia', sugestaoIaRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
