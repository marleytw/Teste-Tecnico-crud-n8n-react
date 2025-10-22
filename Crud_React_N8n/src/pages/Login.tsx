import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLogin } from '../api/authApi';
import { type LoginError } from "../api/authApi";
import styles from './Login.module.css';
import { useNavigate } from "react-router-dom";

const loginSchema = z.object({
    user_name: z.string().min(1, {message: 'Usuário é obrigatório' }),
    password: z.string().min(1, {message: 'Senha é obrigatória'}),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

const LoginPage = () => {
    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<LoginFormInputs>({
        resolver: zodResolver(loginSchema),
    });

    //Iniciação da mutação de login.
    const loginMutation = useLogin();

    const navigate = useNavigate();

    const loginApiError = loginMutation.error as LoginError | null;

    const onSubmit = (data: LoginFormInputs) => {
        loginMutation.mutate(data);
    };

    const handleListPage = () => {
        navigate('/');
    }

    return (
        <div className={styles.container}>
            <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Login</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className={styles.formGroup}>
                    <label htmlFor="user_name">Usuário</label>
                    <br />
                    <input
                        id="user_name"
                        {...register('user_name')}
                    />
                    {errors.user_name && <p style={{ color: 'red'}}>{errors.user_name.message}</p>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="password">Senha</label>
                    <br/>
                    <input
                        id="password"
                        type="password"
                        {...register('password')}
                    />
                    {errors.password && <p style={{ color: 'red'}}>{errors.password.message}</p>}
                </div>

                <button type="submit" className={styles.submitButton} disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? 'Entrando' : 'Entrar'}
                </button>
                <button onClick={handleListPage} className={styles.submitButton}>
                    Voltar para a Lista
                </button>
            
                {loginApiError && (
                    <p className={styles.errorMessage}>
                        <strong>Erro: </strong>
                        {loginApiError.response?.data.detail || loginApiError.message}
                    </p>
                )}
            </form>
        </div>
    );
};

export default LoginPage;