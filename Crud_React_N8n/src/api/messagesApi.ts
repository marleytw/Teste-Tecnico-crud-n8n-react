import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './apiClient';
import type { Message } from '../types/Message';
import { useNavigate } from 'react-router-dom';
import { type ProblemDetails } from '../types/ApiError';
import { AxiosError } from 'axios';
import axios from 'axios';

//Para cache.
const MESSAGES_QUERY_KEY= 'messages';

//Para buscar as mensagens.
const fetchMessages = async (): Promise<Message[]> => {
    const token = localStorage.getItem('access_token');

    const {data} = await apiClient.get('/api/messages-list', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return data;
};

//Hook para usar a lista de mensagens.
export const useMessages = () => {
    return useQuery<Message[], Error>({
        queryKey: [MESSAGES_QUERY_KEY],
        queryFn: fetchMessages,
        enabled: !!localStorage.getItem('access_token'),
    });
};

//Para deletar mensagens.
const deleteMessage = async (id: string): Promise<void> => {
    const token = localStorage.getItem('access_token');

    await apiClient.delete(`/api/messages/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

//Hook para deletar
export const useDeleteMessage = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, string>({
        mutationFn: deleteMessage,
        onSuccess: () => {
            console.log('Mensagem deletada');

            queryClient.invalidateQueries({ queryKey: [MESSAGES_QUERY_KEY]});
        },
        onError: (error: Error) => {
            console.log('Erro ao deletar mensagem: ', error.message);

        },
    });
};

//Definição tipo para o formulário de criação.
export interface NewMessagePayload {
    title: string;
    body: string;
    author?: string | null;
    status: 'draft' | 'published' | 'archived';

}

//Função para criar mensagem
const createMessage = async (newMessage: NewMessagePayload): Promise<void> => {
    const token = localStorage.getItem('access_token');

    await apiClient.post('/api/messages', newMessage, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

//Hook para a ação de criar
export const useCreateMessage = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation<void, CreateError, NewMessagePayload>({
        mutationFn: createMessage,
        onSuccess: () => {
            console.log('Mensagem enviada para a fila (202 Accepted)');

            queryClient.invalidateQueries({ queryKey: [MESSAGES_QUERY_KEY]});
            navigate('/');
        },
        onError: (error: CreateError) => {
             if(error.response){
                console.error('Erro ao criar a mensagem (API):', error.response.data);
             } else {
                console.error('Erro de rede:', error.message);
             }
    },
    });
};

//Função para buscar uma única mensagem.
const fetchMessageById = async (id: string): Promise<Message[]> => {
    const token = localStorage.getItem('access_token');
    const fullUrl = `https://marleythawan.app.n8n.cloud/webhook/03ef663d-21eb-4f2b-b21e-4caec089fe92/api/messages-detail/${id}`;
    const {data} = await axios.get(fullUrl, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
        },
    });
    return data;
};

//Hook para a mensagem única.
export const useMessageById = (id: string) => {
    return useQuery({
        queryKey: [MESSAGES_QUERY_KEY, id],
        queryFn: () => fetchMessageById(id),
        enabled: !!id,
        select: (data) => data[0],
    });
};

//Interface para Payload de upadte
export interface UpdateMessagePayload extends NewMessagePayload {
    id: string;
}

//Função para atualizar uma mensagem.
const updateMessage = async (payload: UpdateMessagePayload): Promise<void> => {
    const token = localStorage.getItem('access_token');
    const {id, ...dataToUpdate} = payload;

    await apiClient.put(`/api/messages/${id}`, dataToUpdate, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

//Hook para usar a ação de atualizar.
export const useUpdateMessage = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation<void, UpdateError, UpdateMessagePayload>({
        mutationFn: updateMessage,
        onSuccess: (_, variables) => { //variables contem o payload que foi enviado.
            console.log('Mensagem de update enviada para a fila (202 Accepted');
            //Invalida o cache da lista.
            queryClient.invalidateQueries({ queryKey: [MESSAGES_QUERY_KEY]});
            //Invalida o cache da mensagem em específico.
            queryClient.invalidateQueries({queryKey: [MESSAGES_QUERY_KEY, variables.id]});

            navigate('/');
        },
        onError: (error: UpdateError) => {
            if (error.response) {
                console.error('Erro ao atualizar mensagem (API):', error.response.data);
            } else {
                console.error('Erro de rede:', error.message);
            }
        },
    });
};

export type CreateError = AxiosError<ProblemDetails>;
export type UpdateError = AxiosError<ProblemDetails>;