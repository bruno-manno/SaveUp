const API_URL = 'http://localhost:3310';

export const listarAssinaturas = (id_usuario) =>
    fetch(`${API_URL}/assinaturas?id_usuario=${id_usuario}`)
        .then(res => res.json());
