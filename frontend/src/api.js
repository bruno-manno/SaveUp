/**
 * Configuração base da API
 * URL do servidor backend
 */
const API_URL = 'http://localhost:3001';

/**
 * Função auxiliar para obter o token de autenticação do localStorage
 * @returns {string} Token JWT do usuário
 */
const getToken = () => localStorage.getItem('accessToken');

/**
 * Função auxiliar para obter o refresh token do localStorage
 * @returns {string} Refresh token
 */
const getRefreshToken = () => localStorage.getItem('refreshToken');

/**
 * Função para atualizar os tokens no localStorage
 * @param {Object} tokens - Objeto contendo accessToken e refreshToken
 */
const updateTokens = (tokens) => {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
};

/**
 * Função para fazer refresh do token
 * @returns {Promise<Object>} Novos tokens
 */
const refreshToken = async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
        throw new Error('No refresh token available');
    }

    const res = await fetch(`${API_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
        throw new Error('Failed to refresh token');
    }

    const tokens = await res.json();
    updateTokens(tokens);
    return tokens;
};

/**
 * Função auxiliar para fazer requisições com retry em caso de token expirado
 * @param {string} url - URL da requisição
 * @param {Object} options - Opções da requisição
 * @returns {Promise<Response>} Resposta da requisição
 */
const fetchWithRetry = async (url, options = {}) => {
    const token = getToken();
    if (!token) {
        throw new Error('No access token available');
    }

    const headers = {
        ...options.headers,
        Authorization: `Bearer ${token}`,
    };

    try {
        const response = await fetch(url, { ...options, headers });
        
        if (response.status === 401) {
            // Token expirado, tenta refresh
            try {
                const refreshToken = getRefreshToken();
                if (!refreshToken) {
                    throw new Error('No refresh token available');
                }

                const refreshResponse = await fetch(`${API_URL}/auth/refresh-token`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken }),
                });

                if (!refreshResponse.ok) {
                    throw new Error('Failed to refresh token');
                }

                const tokens = await refreshResponse.json();
                if (!tokens || !tokens.accessToken) {
                    throw new Error('Invalid token response');
                }

                // Atualiza os tokens no localStorage
                updateTokens(tokens);
                
                // Atualiza o header com o novo token
                headers.Authorization = `Bearer ${tokens.accessToken}`;
                
                // Retenta a requisição original com o novo token
                const retryResponse = await fetch(url, { ...options, headers });
                if (!retryResponse.ok) {
                    throw new Error(`Request failed after token refresh: ${retryResponse.status}`);
                }
                return retryResponse;
            } catch (refreshError) {
                // console.error('Error refreshing token:', refreshError);
                // Limpa os tokens inválidos
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                throw new Error('Failed to refresh token');
            }
        }
        
        return response;
    } catch (error) {
        // console.error('Request error:', error);
        throw error;
    }
};

// === AUTENTICAÇÃO E USUÁRIOS ===
/**
 * Registra um novo usuário no sistema
 * @param {Object} usuario - Dados do usuário (nome, email, senha)
 * @returns {Promise<Object>} Dados do usuário criado
 */
export const criarUsuario = async (usuario) => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario),
    });
    
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Erro ao criar usuário');
    }
    
    return res.json();
};

/**
 * Realiza o login do usuário
 * @param {string} email - Email do usuário
 * @param {string} senha - Senha do usuário
 * @returns {Promise<Object>} Dados do usuário e tokens
 */
export const loginUsuario = async (email, senha) => {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
    });
    
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Email ou senha inválidos');
    }
    
    const data = await res.json();
    if (!data.accessToken || !data.refreshToken) {
        throw new Error('Tokens não recebidos do servidor');
    }
    
    updateTokens(data);
    return data;
};

/**
 * Realiza o login do usuário com Google
 * @param {string} credential - Credencial do Google
 * @returns {Promise<Object>} Dados do usuário e tokens
 */
export const loginWithGoogle = async (credential) => {
    try {
        const response = await fetch(`${API_URL}/auth/google`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ credential }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erro ao fazer login com Google');
        }

        return await response.json();
    } catch (error) {
        console.error('Erro na autenticação Google:', error);
        throw error;
    }
};

// === ASSINATURAS ===
/**
 * Lista todas as assinaturas do usuário
 * @returns {Promise<Array>} Lista de assinaturas
 */
export const listarAssinaturas = async () => {
    const res = await fetchWithRetry(`${API_URL}/assinaturas`);
    
    if (!res.ok) {
        throw new Error('Erro ao listar assinaturas');
    }
    
    return res.json();
};

/**
 * Cria uma nova assinatura
 * @param {Object} assinatura - Dados da assinatura
 * @returns {Promise<Object>} Assinatura criada
 */
export const criarAssinatura = async (assinatura) => {
    const res = await fetchWithRetry(`${API_URL}/assinaturas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assinatura),
    });
    
    if (!res.ok) {
        throw new Error('Erro ao criar assinatura');
    }
    
    return res.json();
};

/**
 * Atualiza uma assinatura existente
 * @param {number} id - ID da assinatura
 * @param {Object} dados - Novos dados da assinatura
 * @returns {Promise<Object>} Assinatura atualizada
 */
export const atualizarAssinatura = async (id, dados) => {
    try {
        const response = await fetch(`${API_URL}/assinaturas/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            },
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            // Read the error details from the response body
            const errorDetails = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(`Erro ao atualizar assinatura: ${response.status} - ${errorDetails.message || JSON.stringify(errorDetails)}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao atualizar assinatura:', error);
        throw error;
    }
};

/**
 * Remove uma assinatura
 * @param {number} id - ID da assinatura
 * @returns {Promise<void>}
 */
export const deletarAssinatura = async (id) => {
    const res = await fetchWithRetry(`${API_URL}/assinaturas/${id}`, {
        method: 'DELETE',
    });
    
    if (!res.ok) {
        throw new Error('Erro ao deletar assinatura');
    }
};

// === RELATÓRIOS ===
/**
 * Obtém todos os dados do relatório
 * @returns {Promise<Object>} Dados do relatório
 */
export const getRelatorioCompleto = async () => {
    const res = await fetchWithRetry(`${API_URL}/relatorios`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar relatório');
    }
    
    return res.json();
};

/**
 * Obtém o valor total gasto em assinaturas
 * @returns {Promise<number>} Valor total gasto
 */
export const getRelatorioTotal = async () => {
    const data = await getRelatorioCompleto();
    return data?.total || 0;
};

/**
 * Obtém o total gasto por tipo de assinatura
 * @returns {Promise<Array>} Lista de totais por tipo
 */
export const getRelatorioPorTipo = async () => {
    const data = await getRelatorioCompleto();
    return data?.porTipo || [];
};

/**
 * Obtém a tendência mensal de gastos
 * @returns {Promise<Array>} Lista de totais mensais
 */
export const getRelatorioTendenciaMensal = async () => {
    const data = await getRelatorioCompleto();
    return data?.tendenciaMensal || [];
};

/**
 * Obtém o comparativo anual de gastos
 * @returns {Promise<Array>} Lista de totais anuais
 */
export const getRelatorioComparativoAnual = async () => {
    const data = await getRelatorioCompleto();
    return data?.comparativoAnual || [];
};

// === NOTIFICAÇÕES ===
/**
 * Obtém as configurações de notificação do usuário
 * @returns {Promise<Object>} Configurações de notificação
 */
export const getNotificationSettings = async () => {
    const res = await fetchWithRetry(`${API_URL}/usuarios/settings/notifications`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar configurações de notificação');
    }
    
    return res.json();
};

/**
 * Atualiza as configurações de notificação do usuário
 * @param {Object} settings - Configurações de notificação (receber_notificacoes, dias_antecedencia_notificacao)
 * @returns {Promise<Object>} Configurações atualizadas
 */
export const updateNotificationSettings = async (settings) => {
    const res = await fetchWithRetry(`${API_URL}/usuarios/settings/notifications`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
    });
    
    if (!res.ok) {
        throw new Error('Erro ao atualizar configurações de notificação');
    }
    
    return res.json();
};

/**
 * Lista todas as sugestões de IA para o usuário
 * @returns {Promise<Array>} Lista de sugestões
 */
export const getSugestoesIA = async () => {
    const res = await fetchWithRetry(`${API_URL}/sugestoes-ia`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar sugestões');
    }
    
    return res.json();
};

/**
 * Gera sugestões dinâmicas usando LLM baseadas nos dados do usuário
 * @param {Object} userData - Dados do usuário para análise (assinaturas, gastos, etc)
 * @returns {Promise<Array>} Lista de sugestões geradas
 */
export const generateDynamicSuggestions = async (userData) => {
    try {
        const response = await fetch(`${API_URL}/sugestoes-ia/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            throw new Error('Erro ao gerar sugestões');
        }

        return await response.json();
    } catch (error) {
        console.error('Erro ao gerar sugestões:', error);
        throw error;
    }
};

// === LOGS DE ASSINATURAS ===
/**
 * Obtém o histórico completo de assinaturas
 * @returns {Promise<Array>} Lista de logs de todas as assinaturas
 */
export const getLogAssinatura = async () => {
    const res = await fetchWithRetry(`${API_URL}/log-assinatura`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar histórico de assinaturas');
    }
    
    return res.json();
};

/**
 * Obtém o histórico de alterações de uma assinatura específica
 * @param {number} idAssinatura - ID da assinatura
 * @returns {Promise<Array>} Lista de logs
 */
export const getLogsAssinatura = async (idAssinatura) => {
    const res = await fetchWithRetry(`${API_URL}/log-assinatura/${idAssinatura}`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar logs da assinatura');
    }
    
    return res.json();
};

// === CONFIGURAÇÕES ===
/**
 * Lista todas as configurações do sistema
 * @returns {Promise<Array>} Lista de configurações
 */
export const getConfiguracoes = async () => {
    const res = await fetchWithRetry(`${API_URL}/configuracoes`);
    
    if (!res.ok) {
        throw new Error('Erro ao carregar configurações');
    }
    
    return res.json();
};

/**
 * Atualiza uma configuração do sistema
 * @param {string} chave - Chave da configuração
 * @param {string} valor - Novo valor
 * @returns {Promise<Object>} Configuração atualizada
 */
export const updateConfiguracao = async (chave, valor) => {
    const res = await fetchWithRetry(`${API_URL}/configuracoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chave, valor }),
    });
    
    if (!res.ok) {
        throw new Error('Erro ao atualizar configuração');
    }
    
    return res.json();
};

/**
 * Busca assinaturas próximas ao vencimento para exibição no banner de notificação.
 * @returns {Promise<Array>} Lista de assinaturas próximas ao vencimento.
 */
export const getAssinaturasParaBannerNotificacao = async () => {
    const res = await fetchWithRetry(`${API_URL}/assinaturas/notifications/banner`);

    if (!res.ok) {
        throw new Error('Erro ao buscar assinaturas para banner de notificação');
    }

    return res.json();
};

