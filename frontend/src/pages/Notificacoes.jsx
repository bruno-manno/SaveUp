import { useEffect, useState } from "react";
import { getNotificacoes } from "../api";

/**
 * Componente de Notificações
 * Exibe todas as notificações do usuário com seus detalhes
 */
function Notificacoes() {
    // Estados para gerenciar notificações, erros e carregamento
    const [notificacoes, setNotificacoes] = useState([]);
    const [erro, setErro] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Carrega as notificações do usuário
     * Atualiza o estado com as notificações ou exibe erro em caso de falha
     */
    const carregarNotificacoes = async () => {
        setErro('');
        setIsLoading(true);
        try {
            const data = await getNotificacoes();
            setNotificacoes(data);
        } catch (error) {
            setErro('Erro ao carregar notificações. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    // Carrega as notificações ao montar o componente
    useEffect(() => {
        carregarNotificacoes();
    }, []);

    if (isLoading) {
        return <div>Carregando notificações...</div>;
    }

    return (
        <div>
            <h1>Notificações</h1>
            {erro && <p style={{ color: 'red' }}>{erro}</p>}
            
            {/* Lista de notificações ou mensagem de vazio */}
            {notificacoes.length === 0 ? (
                <p>Nenhuma notificação no momento.</p>
            ) : (
                <ul>
                    {notificacoes.map((n) => (
                        <li key={n.id_notificacao}>
                            <strong>{n.tipo_notificacao}</strong>
                            <br />
                            Método: {n.metodo_envio}
                            <br />
                            Frequência: {n.frequencia}
                            {n.mensagem && (
                                <>
                                    <br />
                                    <p>{n.mensagem}</p>
                                </>
                            )}
                            {n.data_envio && (
                                <>
                                    <br />
                                    <small>
                                        Enviado em: {new Date(n.data_envio).toLocaleString()}
                                    </small>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Notificacoes;
