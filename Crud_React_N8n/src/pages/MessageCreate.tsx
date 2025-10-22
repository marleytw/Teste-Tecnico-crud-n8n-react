import {useForm} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {Link} from 'react-router-dom';
import { useCreateMessage, type NewMessagePayload} from '../api/messagesApi';
import { useEffect } from 'react';
import { type InvalidParam } from '../types/ApiError';
import styles from './MessageCreate.module.css';

const messageSchema = z.object({
    title: z.string().min(1, { message: 'Titulo é obrigatório'}),
    body: z.string().min(1, {message: 'Corpo não pode estar vazio'}),
    author: z.string().nullable().optional(),
    status: z.enum(['draft', 'published', 'archived']),
});

const MessageCreatePage = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setError
    } = useForm<NewMessagePayload>({
        resolver: zodResolver(messageSchema),
        defaultValues: {
            status: 'draft',
            author: ''
        }
    });

    const createMutation = useCreateMessage();

    const apiError = createMutation.error;

    useEffect(() => {
        if(apiError && apiError.response && apiError.response.data.invalid_params){
            const invalidParams = apiError.response.data.invalid_params;

            invalidParams.forEach((param: InvalidParam) => {
                if(param.name === 'title' || param.name === 'body' || param.name === 'author' || param.name === 'status'){
                    setError(param.name as keyof NewMessagePayload, {
                        type: 'manual', //Indica que o erro veio da API
                        message: param.reason,
                    });
                }
            });
        }
    }, [apiError, setError]);

    const onSubmit = (data: NewMessagePayload) => {
        createMutation.mutate(data);
    };


    return (
        <div className={styles.container}>
            <Link to='/' className={styles.backLink}>&larr; Voltar para a lista</Link>
            <h2 style={{ textAlign: 'center', marginBottom: '30px'}}>Criar Nova Mensagem</h2>

            <form onSubmit={handleSubmit(onSubmit)}>
                {/*Campo de titulo*/}
                <div className={styles.formGroup}>
                    <label htmlFor="title">Título</label>
                    <br/>
                    <input
                        id="title"
                        {...register('title')}
                        style={{ width: '300px'}}
                    />
                    {errors.title && <p style={{ color: 'red'}}>{errors.title.message}</p>}
                </div>

                {/* Campo de Corpo*/}
                <div className={styles.formGroup}>
                    <label htmlFor='body'>Corpo</label>
                    <br/>
                    <textarea
                        id='body'
                        {...register('body')}
                        style={{ width: '300px', height: '100px'}}
                    />
                    {errors.body && <p style={{ color: 'red'}}>{errors.body.message}</p>}
                </div>

                {/* Campo do autor*/}
                <div className={styles.formGroup}>
                    <label htmlFor="author">Autor (Opcional)</label>
                    <br />
                    <input
                        id="author"
                        {...register('author')}
                        style={{ width: '300px'}}
                    />
                </div>

                {/*Campo de Status*/}
                <div className={styles.formGroup}>
                    <label htmlFor="status">Status</label>
                    <br/>
                    <select id="status" {...register('status')}>
                        <option value="draft">Rascunho (Draft)</option>
                        <option value="published">Publicado (Published)</option>
                        <option value="archived">Arquivado (Archived)</option>
                    </select>
                </div>

                {/*Botão submit com estado de loading*/}
                <button type='submit' className={styles.submitButton} disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Salvando...' : 'Salvar Mensagem'}
                </button>

                {/*Tratamento de erro da api*/}
                {apiError && !apiError.response?.data.invalid_params && (
                    <p className={styles.errorMessage}>
                        Erro ao salvar: {apiError.response?.data.detail || apiError.message}
                    </p>
                )}
            </form>
        </div>
    );
};

export default MessageCreatePage;