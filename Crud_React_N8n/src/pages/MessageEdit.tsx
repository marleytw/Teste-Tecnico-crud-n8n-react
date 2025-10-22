import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from 'zod';
import { Link, useParams } from 'react-router-dom';
import { useMessageById, useUpdateMessage, type NewMessagePayload, type UpdateError } from "../api/messagesApi";
import { type InvalidParam } from "../types/ApiError";
import styles from './MessageCreate.module.css'

const messageSchema = z.object({
    title: z.string().min(1, {message: 'Título é obrigat´tio'}),
    body: z.string().min(1, {message: 'Corpo não pode estar vazio'}),
    author: z.string().nullable().optional(),
    status: z.enum(['draft', 'published', 'archived']),
});

const MessageEditPage = () => {
    const {id} = useParams<{id: string}>();

    const {data: message, isLoading, isError} = useMessageById(id || '');

    const updateMutation = useUpdateMessage();

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setError
    } = useForm<NewMessagePayload>({
        resolver: zodResolver(messageSchema),
    });

    const apiError = updateMutation.error as UpdateError | null;

    useEffect(() => {
        if(message){
            reset(message);
        }
    }, [message, reset]);

    useEffect(() => {
    if (apiError && apiError.response && apiError.response.data.invalid_params) {
      
      const invalidParams = apiError.response.data.invalid_params;
      
      invalidParams.forEach((param: InvalidParam) => {
        if (param.name === 'title' || param.name === 'body' || param.name === 'author' || param.name === 'status') {
          setError(param.name as keyof NewMessagePayload, {
            type: 'manual',
            message: param.reason,
          });
        }
      });
    }
  }, [apiError, setError]);

    const onSubmit = (data: NewMessagePayload) => {
        if (!id) return;

        updateMutation.mutate({...data,id});
    };

    //Renderização
    if (isLoading){
        return <div>Carregando dados da mensagem...</div>;
    }

    if(isError){
        return <div>Erro ao carregar a mensagem. <Link to="/">Voltar</Link></div>;
    }

    return (
        <div className={styles.container}>
            <Link to="/" className={styles.backLink}> &larr; Voltar para a lista</Link>
            <h2>Editar Mensagem</h2>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className={styles.formGroup}>
                    <label htmlFor='title'>Título</label>
                    <br/>
                    <input id="title" {...register('title')} style={{width: '300px' }}/>
                    {errors.title && <p style={{ color: 'red'}}>{errors.title.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="body">Corpo</label>
                    <br/>
                    <textarea id="body" {...register('body')} style={{width: '300px', height: '100px'}}/>
                    {errors.body && <p style={{ color: 'red'}}>{errors.body.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="author">Autor (Opcional)</label>
                    <br />
                    <input id="author" {...register('author')} style={{ width: '300px' }} />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="status">Status</label>
                    <br />
                    <select id="status" {...register('status')}>
                        <option value="draft">Rascunho (Draft)</option>
                        <option value="published">Publicado (Published)</option>
                        <option value="archived">Arquivado (Archived)</option>
                    </select>
                </div>

                <button type='submit' className={styles.submitButton} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
                </button>

                {apiError && !apiError.response?.data.invalid_params && (
                    <p className={styles.errorMessage}>
                        Erro ao salvar: {apiError.response?.data.detail || apiError.message}
                    </p>
                )}
            </form>
        </div>
    );
};

export default MessageEditPage;