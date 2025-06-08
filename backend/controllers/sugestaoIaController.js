const SugestaoIa = require('../models/sugestaoIaModel');
const { OpenAI } = require('openai');
const { Anthropic } = require('@anthropic-ai/sdk');

// Configuração do OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Configuração do Claude
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY
});

// Configuração do provedor de IA
const AI_PROVIDER = process.env.AI_PROVIDER || 'openai'; // 'openai' ou 'claude'
const ENABLE_AI_SUGGESTIONS = process.env.ENABLE_AI_SUGGESTIONS === 'true';

exports.criarSugestao = (req, res) => {
    const sugestao = {
        ...req.body,
        id_usuario: req.user.id // Usa o ID do usuário do token
    };
    
    // Assumindo que o frontend envia apenas a descrição para criação simples
    SugestaoIa.criar(sugestao.id_usuario, sugestao.descricao, (err) => {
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

// Função auxiliar para salvar sugestões no banco de dados (salva apenas a descrição agora)
const salvarSugestoes = async (sugestoes, id_usuario) => {
    const resultados = [];
    const erros = [];
    const fonte = process.env.AI_PROVIDER || 'manual'; // Define a fonte baseada no provedor de IA ou manual

    for (const sugestao of sugestoes) {
        try {
            await new Promise((resolve, reject) => {
                // Extrai todos os dados necessários para o banco de dados, incluindo os novos campos
                const dataToSave = {
                    id_usuario: id_usuario,
                    titulo: sugestao.titulo, // Novo campo
                    descricao: sugestao.descricao,
                    economia_potencial: sugestao.economia_potencial, // Novo campo
                    acao_recomendada: sugestao.acao_recomendada, // Novo campo
                    fonte: fonte, // Novo campo
                    status: sugestao.status || 'PENDENTE', // Novo campo, com padrão se não vier da IA
                    data_implementacao: sugestao.data_implementacao || null // Novo campo
                };

                SugestaoIa.criar(dataToSave.id_usuario, dataToSave.descricao, (err) => {
                    if (err) {
                        console.error('Erro ao salvar sugestão:', err);
                        erros.push({ sugestao, erro: err.message });
                        reject(err);
                    } else {
                        // Se o salvamento for bem-sucedido, adiciona a sugestão original (com todos os detalhes) aos resultados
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
        // Verifica se o usuário está autenticado
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuário não autenticado' });
        }

        // Se o recurso estiver desabilitado, retorna sugestões estáticas sem salvar no DB
        if (!ENABLE_AI_SUGGESTIONS) {
            return res.json(getSugestoesEstaticas());
        }

        const userData = req.body;
        
        try {
            // Prepara o prompt para o LLM
            const prompt = `Você é um assistente financeiro especializado em ajudar pessoas a economizar dinheiro com assinaturas e serviços recorrentes. Sua tarefa é atuar como um revisor de assinaturas, analisando os serviços que o usuário já possui e sugerindo maneiras de otimizar gastos.

            Analise os seguintes dados financeiros e forneça sugestões personalizadas para economia, focando em:
            - Sugerir planos alternativos (mais baratos, com mais ou menos dependentes) para as assinaturas existentes.
            - Sugerir serviços substitutos que ofereçam funcionalidades similares, mas com melhor custo-benefício.
            - Identificar assinaturas subutilizadas ou redundantes.

            Dados do Usuário:
            Total gasto: R$ ${userData.totalGasto}
            Assinaturas por tipo (resumo): ${JSON.stringify(userData.assinaturasPorTipo)}
            Tendência mensal de gastos: ${JSON.stringify(userData.tendenciaMensal)}
            Comparativo anual de gastos: ${JSON.stringify(userData.comparativoAnual)}

            Detalhes das Assinaturas Atuais do Usuário (Nome, Valor, Vencimento, Frequência, Tipo, Dependentes):
            ${JSON.stringify(userData.detalhesAssinaturas)}

            Forneça 3-5 sugestões específicas e acionáveis para economizar dinheiro, incluindo:
            1. Título da sugestão
            2. Descrição detalhada da sugestão (explicação do problema e da solução)
            3. Economia potencial estimada (em R$)
            4. Ação recomendada (passos que o usuário pode tomar)

            Formate a resposta EXATAMENTE como um array JSON de objetos, onde cada objeto tem as propriedades: titulo, descricao, economia_potencial, acao_recomendada. Não inclua texto adicional antes ou depois do array JSON.`;

            let completion;
            if (AI_PROVIDER === 'claude') {
                try {
                    completion = await anthropic.messages.create({
                        model: "claude-3-haiku-20240307",
                        max_tokens: 500,
                        messages: [
                            {
                                role: "user",
                                content: prompt
                            }
                        ]
                    });
                    // Parse Claude's response
                    const suggestions = JSON.parse(completion.content[0].text);

                    // Salva as sugestões no banco de dados
                    const { resultados, erros } = await salvarSugestoes(suggestions, req.user.id);

                    // Se houver erros ao salvar, registra no log mas ainda retorna as sugestões geradas
                    if (erros.length > 0) {
                        console.error('Erros ao salvar algumas sugestões:', erros);
                    }

                    // Retorna as sugestões que foram salvas com sucesso
                    return res.json(resultados);
                } catch (claudeError) {
                    console.error('Claude API Error:', claudeError);
                    if (claudeError.status === 401 || claudeError.status === 429) {
                        console.log('Erro de autenticação ou cota excedida no Claude, retornando para sugestões estáticas');
                        return res.json(getSugestoesEstaticas());
                    }
                    throw claudeError;
                }
            } else {
                try {
                    // OpenAI implementation
                    completion = await openai.chat.completions.create({
                        model: "gpt-3.5-turbo",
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
                        max_tokens: 500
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
                    return res.json(resultados);
                } catch (openaiError) {
                    console.error('OpenAI API Error:', openaiError);
                    if (openaiError.status === 401 || openaiError.status === 429) {
                        console.log('Erro de autenticação ou cota excedida no OpenAI, retornando para sugestões estáticas');
                        return res.json(getSugestoesEstaticas());
                    }
                    throw openaiError;
                }
            }
        } catch (aiError) {
            console.error('AI API Error:', {
                message: aiError.message,
                status: aiError.status,
                type: aiError.type,
                code: aiError.code
            });
            
            // Se houver erro de quota ou API indisponível, retorna sugestões estáticas
            if (aiError.status === 429 || aiError.code === 'insufficient_quota' || aiError.status === 401) {
                console.log('Erro de autenticação ou cota excedida, retornando para sugestões estáticas');
                return res.json(getSugestoesEstaticas());
            }
            
            throw aiError;
        }
    } catch (error) {
        console.error('Erro detalhado ao gerar sugestões:', {
            message: error.message,
            stack: error.stack,
            name: error.name,
            code: error.code,
            type: error.type,
            status: error.status
        });
        res.status(500).json({ 
            message: 'Erro ao gerar sugestões', 
            error: error.message,
            details: error.stack
        });
    }
};

// Função auxiliar para retornar sugestões estáticas
const getSugestoesEstaticas = () => {
    return [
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
};
