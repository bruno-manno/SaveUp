const SugestaoIa = require('../models/sugestaoIaModel');
const OpenAI = require('openai');

// Configuração do OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Feature flag para sugestões de IA
const ENABLE_AI_SUGGESTIONS = process.env.ENABLE_AI_SUGGESTIONS === 'true';

exports.criarSugestao = (req, res) => {
    const sugestao = {
        ...req.body,
        id_usuario: req.user.id // Usa o ID do usuário do token
    };
    
    SugestaoIa.criar(sugestao, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Sugestão registrada');
    });
};

exports.listarSugestoes = (req, res) => {
    // Usa o ID do usuário do token em vez do param
    SugestaoIa.listarPorUsuario(req.user.id, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

// Função auxiliar para salvar sugestões no banco de dados
const salvarSugestoes = async (sugestoes, id_usuario) => {
    const resultados = [];
    const erros = [];

    for (const sugestao of sugestoes) {
        try {
            await new Promise((resolve, reject) => {
                SugestaoIa.criar({
                    id_usuario,
                    titulo: sugestao.titulo,
                    descricao: sugestao.descricao,
                    economia_potencial: sugestao.economia_potencial,
                    acao_recomendada: sugestao.acao_recomendada,
                    fonte: 'ai', // Marca a sugestão como gerada por IA
                    data_geracao: new Date()
                }, (err) => {
                    if (err) {
                        console.error('Erro ao salvar sugestão:', err);
                        erros.push({ sugestao, erro: err.message });
                        reject(err);
                    } else {
                        resultados.push(sugestao);
                        resolve();
                    }
                });
            });
        } catch (error) {
            console.error('Erro ao processar sugestão:', error);
            erros.push({ sugestao, erro: error.message });
        }
    }

    return { resultados, erros };
};

exports.gerarSugestoesDinamicas = async (req, res) => {
    try {
        // Se o recurso estiver desabilitado, retorna sugestões estáticas
        if (!ENABLE_AI_SUGGESTIONS) {
            const sugestoesEstaticas = [
                {
                    titulo: "Revise suas assinaturas mensais",
                    descricao: "Considere cancelar ou reduzir serviços que você não utiliza frequentemente.",
                    economia_potencial: 50.00,
                    acao_recomendada: "Faça uma lista de todas as suas assinaturas e avalie o uso de cada uma."
                },
                {
                    titulo: "Agrupe serviços similares",
                    descricao: "Muitas vezes, diferentes serviços oferecem funcionalidades similares. Considere consolidar em um único serviço.",
                    economia_potencial: 30.00,
                    acao_recomendada: "Identifique serviços com funcionalidades sobrepostas e escolha o mais adequado."
                },
                {
                    titulo: "Aproveite períodos de teste",
                    descricao: "Muitos serviços oferecem períodos gratuitos de teste. Use-os para avaliar se realmente precisa do serviço.",
                    economia_potencial: 25.00,
                    acao_recomendada: "Antes de assinar um novo serviço, verifique se há período de teste disponível."
                }
            ];

            // Salva as sugestões estáticas também
            const { resultados, erros } = await salvarSugestoes(sugestoesEstaticas, req.user.id);
            
            if (erros.length > 0) {
                console.warn('Algumas sugestões estáticas não foram salvas:', erros);
            }

            return res.json(resultados);
        }

        const userData = req.body;
        
        // Prepara o prompt para o LLM
        const prompt = `Analise os seguintes dados financeiros e forneça sugestões personalizadas para economia:
        Total gasto: R$ ${userData.totalGasto}
        Assinaturas por tipo: ${JSON.stringify(userData.assinaturas)}
        Tendência mensal: ${JSON.stringify(userData.tendenciaMensal)}
        Comparativo anual: ${JSON.stringify(userData.comparativoAnual)}

        Forneça 3-5 sugestões específicas e acionáveis para economizar dinheiro, incluindo:
        1. Título da sugestão
        2. Descrição detalhada
        3. Economia potencial estimada
        4. Ação recomendada

        Formate a resposta como um array JSON de objetos com as propriedades: titulo, descricao, economia_potencial, acao_recomendada`;

        // Gera sugestões usando o LLM
        const completion = await openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                {
                    role: "system",
                    content: "Você é um assistente financeiro especializado em ajudar pessoas a economizar dinheiro com assinaturas e serviços recorrentes."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 1000
        });

        // Processa a resposta do LLM
        const sugestoes = JSON.parse(completion.choices[0].message.content);

        // Salva as sugestões no banco de dados
        const { resultados, erros } = await salvarSugestoes(sugestoes, req.user.id);

        // Se houver erros ao salvar, registra no log mas ainda retorna as sugestões geradas
        if (erros.length > 0) {
            console.error('Erros ao salvar algumas sugestões:', erros);
        }

        // Retorna as sugestões que foram salvas com sucesso
        res.json(resultados);
    } catch (error) {
        console.error('Erro ao gerar sugestões:', error);
        res.status(500).json({ 
            message: 'Erro ao gerar sugestões', 
            error: error.message,
            details: error.stack
        });
    }
};
