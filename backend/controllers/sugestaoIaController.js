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

// Tempo mínimo entre gerações de sugestões (em milissegundos)
const MIN_GENERATION_INTERVAL = 24 * 60 * 60 * 1000; // 24 horas

exports.criarSugestao = (req, res) => {
    const sugestao = {
        ...req.body,
        id_usuario: req.user.id
    };
    
    SugestaoIa.criar(sugestao.id_usuario, sugestao.descricao, (err) => {
        if (err) res.status(500).json(err);
        else res.status(201).send('Sugestão registrada');
    });
};

exports.listarSugestoes = (req, res) => {
    SugestaoIa.listarPorUsuario(req.user.id, (err, results) => {
        if (err) res.status(500).json(err);
        else res.json(results);
    });
};

// Função auxiliar para salvar sugestões no banco de dados
const salvarSugestoes = async (sugestoes, id_usuario) => {
    const resultados = [];
    const erros = [];
    const fonte = process.env.AI_PROVIDER || 'manual';

    // Primeiro, limpa as sugestões antigas
    await new Promise((resolve, reject) => {
        SugestaoIa.limparSugestoesAntigas(id_usuario, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });

    for (const sugestao of sugestoes) {
        try {
            await new Promise((resolve, reject) => {
                const dataToSave = {
                    id_usuario: id_usuario,
                    titulo: sugestao.titulo || 'Sugestão de Economia',
                    descricao: sugestao.descricao,
                    economia_potencial: sugestao.economia_potencial || 0,
                    acao_recomendada: sugestao.acao_recomendada || 'Analise esta sugestão e tome uma decisão.',
                    fonte: fonte,
                    status: sugestao.status || 'PENDENTE',
                    data_implementacao: sugestao.data_implementacao || null
                };

                SugestaoIa.criar(
                    dataToSave.id_usuario, 
                    dataToSave.descricao,
                    dataToSave.titulo,
                    dataToSave.economia_potencial,
                    dataToSave.acao_recomendada,
                    dataToSave.fonte,
                    dataToSave.status,
                    dataToSave.data_implementacao,
                    (err) => {
                        if (err) {
                            console.error('Erro ao salvar sugestão:', err);
                            erros.push({ sugestao, erro: err.message });
                            reject(err);
                        } else {
                            resultados.push(dataToSave);
                            resolve();
                        }
                    }
                );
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
        if (!req.user || !req.user.id) {
            return res.status(401).json({ 
                message: 'Usuário não autenticado',
                sugestoes: getSugestoesEstaticas()
            });
        }

        // Se as sugestões de IA estão desativadas, retorna sugestões estáticas
        if (!ENABLE_AI_SUGGESTIONS) {
            return res.json({
                message: 'Sugestões de IA desativadas',
                sugestoes: getSugestoesEstaticas()
            });
        }

        // Verifica se já existem sugestões recentes
        const ultimaGeracao = await new Promise((resolve, reject) => {
            SugestaoIa.verificarUltimaGeracao(req.user.id, (err, results) => {
                if (err) reject(err);
                else resolve(results[0]?.criada_em);
            });
        });

        // Se existem sugestões recentes e não foi forçada uma nova geração
        if (ultimaGeracao && !req.body.force) {
            const tempoDesdeUltimaGeracao = Date.now() - new Date(ultimaGeracao).getTime();
            if (tempoDesdeUltimaGeracao < MIN_GENERATION_INTERVAL) {
                // Retorna as sugestões existentes
                const sugestoesExistentes = await new Promise((resolve, reject) => {
                    SugestaoIa.listarPorUsuario(req.user.id, (err, results) => {
                        if (err) reject(err);
                        else resolve(results);
                    });
                });
                
                const cachedResponse = {
                    message: 'Sugestões carregadas do cache.',
                    sugestoes: sugestoesExistentes,
                    lastUpdate: ultimaGeracao
                };

                if (sugestoesExistentes.length === 0) {
                    cachedResponse.sugestoesEstaticas = getSugestoesEstaticas();
                    cachedResponse.message = 'Nenhuma sugestão recente encontrada. Usando sugestões estáticas.';
                }
                return res.json(cachedResponse);
            }
        }

        const userData = req.body;
        
        try {
            const prompt = `Você é um assistente financeiro especializado em ajudar pessoas a economizar dinheiro com assinaturas e serviços recorrentes. Sua tarefa é atuar como um revisor de assinaturas, analisando os serviços que o usuário já possui e sugerindo maneiras de otimizar gastos, sugerindo novas assinaturas ou novos planos.

            Analise os seguintes dados financeiros e forneça sugestões personalizadas para economia, focando em:
            - Sugerir planos alternativos (mais baratos, com mais ou menos dependentes) para as assinaturas existentes, **simulando que você pesquisou os preços atuais desses planos e os planos dos principais concorrentes.**
            - Sugerir serviços substitutos que ofereçam funcionalidades similares, mas com melhor custo-benefício, **incluindo uma estimativa clara da economia potencial baseada em preços de mercado pesquisados.**
            - Identificar assinaturas que podem ser canceladas ou reduzidas, **justificando a economia com base em quanto o usuário está gastando atualmente versus o que poderia economizar.**

            Dados do Usuário:
            Total gasto: R$ ${userData.totalGasto}
            Assinaturas por tipo (resumo): ${JSON.stringify(userData.assinaturasPorTipo)}
            Tendência mensal de gastos: ${JSON.stringify(userData.tendenciaMensal)}
            Comparativo anual de gastos: ${JSON.stringify(userData.comparativoAnual)}

            Detalhes das Assinaturas Atuais do Usuário (Nome, Valor, Vencimento, Frequência, Tipo, Dependentes):
            ${JSON.stringify(userData.detalhesAssinaturas)}

            IMPORTANTE: Sua resposta DEVE ser um array JSON válido de objetos. Cada objeto deve ter EXATAMENTE estas propriedades:
            - titulo: string (O título DEVE começar com o nome da assinatura relevante ou do serviço principal que a sugestão aborda, exemplo: "Spotify: Mudar para Plano Individual" ou "Google Cloud: Avaliar Alternativas")
            - descricao: string
            - economia_potencial: number
            - acao_recomendada: string

            Exemplo de formato válido:
            [
                {
                    "titulo": "Exemplo de sugestão",
                    "descricao": "Descrição detalhada",
                    "economia_potencial": 50.00,
                    "acao_recomendada": "Passos a seguir"
                }
            ]

            Forneça 3-5 sugestões específicas e acionáveis para economizar dinheiro. **As sugestões devem ser distintas e variadas, evitando redundância ou a repetição de conceitos de economia.**`;

            let completion;
            if (AI_PROVIDER === 'claude') {
                try {
                    completion = await anthropic.messages.create({
                        model: "claude-3-haiku-20240307",
                        max_tokens: 1000,
                        messages: [
                            {
                                role: "user",
                                content: prompt
                            }
                        ]
                    });
                } catch (error) {
                    console.error('Claude API Error:', error);
                    return res.json({
                        message: 'Erro ao gerar sugestões com Claude. Usando sugestões estáticas.',
                        sugestoes: [],
                        sugestoesEstaticas: getSugestoesEstaticas()
                    });
                }
            } else {
                try {
                    completion = await openai.chat.completions.create({
                        model: "gpt-4.1-nano",
                        messages: [
                            {
                                role: "system",
                                content: "Você é um assistente financeiro especializado em ajudar pessoas a economizar dinheiro com assinaturas e serviços recorrentes, oferecendo novas assinaturas ou mudanças de planos. Sua resposta DEVE ser um array JSON válido de objetos com as propriedades: titulo, descricao, economia_potencial, acao_recomendada. Inclua informações sobre preços de planos e concorrentes para justificar a economia. O título DEVE começar com o nome da assinatura ou serviço principal."
                            },
                            {
                                role: "user",
                                content: prompt
                            }
                        ],
                        temperature: 0.7,
                        max_tokens: 1000,
                        response_format: { type: "json_object" }
                    });
                } catch (error) {
                    console.error('OpenAI API Error:', error);
                    return res.json({
                        message: 'Erro ao gerar sugestões com OpenAI. Usando sugestões estáticas.',
                        sugestoes: [],
                        sugestoesEstaticas: getSugestoesEstaticas()
                    });
                }
            }

            let sugestoes;
            try {
                const content = AI_PROVIDER === 'claude' 
                    ? completion.content[0].text.trim()
                    : completion.choices[0].message.content.trim();

                // Try to extract JSON array if it's wrapped in other text
                const jsonMatch = content.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                    sugestoes = JSON.parse(jsonMatch[0]);
                } else {
                    sugestoes = JSON.parse(content);
                }
                
                if (!Array.isArray(sugestoes)) {
                    throw new Error('Response is not an array');
                }

                // Validate each suggestion has required fields
                sugestoes = sugestoes.filter(s => 
                    s.titulo && 
                    s.descricao && 
                    typeof s.economia_potencial === 'number' && 
                    s.acao_recomendada
                );

                if (sugestoes.length === 0) {
                    throw new Error('No valid suggestions found');
                }
            } catch (parseError) {
                console.error(`Error parsing ${AI_PROVIDER} response:`, parseError);
                return res.json({
                    message: `Erro ao processar resposta do ${AI_PROVIDER}. Usando sugestões estáticas.`,
                    sugestoes: [],
                    sugestoesEstaticas: getSugestoesEstaticas()
                });
            }

            const { resultados, erros } = await salvarSugestoes(sugestoes, req.user.id);

            const finalResponse = {
                message: 'Sugestões geradas com sucesso!',
                sugestoes: resultados
            };

            if (resultados.length === 0) {
                finalResponse.sugestoesEstaticas = getSugestoesEstaticas();
                finalResponse.message = 'Nenhuma sugestão dinâmica gerada. Usando sugestões estáticas.';
            }

            if (erros.length > 0) {
                console.error('Erros ao salvar algumas sugestões:', erros);
                finalResponse.message = 'Algumas sugestões não puderam ser salvas.';
                if (resultados.length === 0) {
                    finalResponse.sugestoesEstaticas = getSugestoesEstaticas();
                }
            }

            return res.json(finalResponse);
        } catch (error) {
            console.error('Erro ao gerar sugestões:', error);
            return res.json({
                message: 'Erro ao gerar sugestões. Usando sugestões estáticas.',
                sugestoes: [],
                sugestoesEstaticas: getSugestoesEstaticas()
            });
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
        res.json({ 
            message: 'Erro ao gerar sugestões. Usando sugestões estáticas.',
            sugestoes: [],
            sugestoesEstaticas: getSugestoesEstaticas()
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
