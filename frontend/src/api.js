const API_URL = 'http://localhost:3001';

// === TOKEN ===
const getToken = () => localStorage.getItem('token');

// === USUÁRIO ===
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
    if (!data.token) {
        throw new Error('Token não recebido do servidor');
    }
    
    return data;
};

// === ASSINATURAS ===
export const listarAssinaturas = () =>
    fetch(`${API_URL}/assinaturas`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    }).then(res => res.json());

export const criarAssinatura = (assinatura) =>
    fetch(`${API_URL}/assinaturas`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(assinatura),
    });

export const atualizarAssinatura = (id, assinatura) =>
    fetch(`${API_URL}/assinaturas/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(assinatura),
    });

export const deletarAssinatura = (id) =>
    fetch(`${API_URL}/assinaturas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
    });

// === RELATÓRIO ===
export const getRelatorioTotal = () =>
    fetch(`${API_URL}/relatorios`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    })
        .then(res => res.json())
        .then(data => data?.total || 0);
