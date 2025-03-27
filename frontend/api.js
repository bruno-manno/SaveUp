const API_URL = 'http://localhost:3310';

export const criarUsuario = (usuario) =>
    fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usuario),
    });

export const loginUsuario = (email) =>
    fetch(`${API_URL}/usuarios`)
        .then(res => res.json())
        .then(usuarios => usuarios.find(user => user.email === email));

export const listarAssinaturas = (id_usuario) =>
    fetch(`${API_URL}/assinaturas?id_usuario=${id_usuario}`).then(res => res.json());

export const criarAssinatura = (assinatura) =>
    fetch(`${API_URL}/assinaturas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assinatura),
    });
