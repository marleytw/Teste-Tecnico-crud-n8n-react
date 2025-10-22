import { useNavigate } from 'react-router-dom';
import { useMessages, useDeleteMessage } from '../api/messagesApi';
import type { Message } from '../types/Message';
import styles from './MessageList.module.css';

const MessageListPage = () => {
    const { data, isLoading, isError, error } = useMessages();
    const navigate = useNavigate();
    console.log('---DADOS DA API (data):', data);
    if(isError){
        console.error('--- ERRO DA API (error):', error);
    }

    const deleteMutation = useDeleteMessage();

    const handleLogin = () => {
        navigate('/login');
    }

    const handleCreate = () => {
        navigate('/messages/new');
    }

    const handleEdit = (id: string) => {
        navigate(`/messages/edit/${id}`);
    }
    
    const handleDelete = (id: string) => {
        if(window.confirm('Tem certeza que deseja deletar a menssagem?')) {
            deleteMutation.mutate(id);
        }
    };

    //Esta carregando
    if(isLoading) {
        return <div>Carregando Mensagens...</div>;
    }

    //Estado de Erro
    if(isError) {
        return <div>Erro ao buscar mensagens: {error.message}</div>;
    }

    //Sucesso sem dados
    if(!data || data.length === 0){
        return (
            <div>
                Nenhuma mensagem encontrada.
                <br/>
                <button onClick={handleCreate} className={styles.createLink}>
                    + Criar nova mensagem
                </button>
            </div>
            
        );
    }

    //Sucesso com dados
    return (
        <div className={styles.container}>
            <h2>Minhas Mensagens</h2>
            <button onClick={handleLogin} className={styles.createLink}>
                Faça Login
            </button>
            <button onClick={handleCreate} className={styles.createLink}>
                + Criar Nova Mensagem
            </button>

            <table className={styles.messageTable}>
                <thead>
                    <tr>
                        <th>Título</th>
                        <th>Corpo</th>
                        <th>Status</th>
                        <th>Autor</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((msg: Message) => (
                        <tr key={msg.id}>
                            <td className={styles.actions}>{msg.title}</td>
                            <td className={styles.actions}>{msg.body}</td>
                            <td className={styles.actions}>{msg.status}</td>
                            <td className={styles.actions}>{msg.author || 'N/A'}</td>
                            <td className={styles.actions}>
                                <button onClick={() => handleEdit(msg.id)} className={styles.edit}>
                                    Editar
                                </button>
                                {' | '}
                                <button
                                    onClick={() => handleDelete(msg.id)} 
                                    className={styles.delete}
                                    disabled={deleteMutation.isPending && deleteMutation.variables === msg.id}
                                >
                                    {deleteMutation.isPending && deleteMutation.variables === msg.id
                                        ? 'Deletando...'
                                        : 'Deletar'}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MessageListPage;