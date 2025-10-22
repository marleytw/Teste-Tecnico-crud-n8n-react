import { useMutation } from "@tanstack/react-query";
import apiClient from "./apiClient";
import type { ProblemDetails } from "../types/ApiError";

interface LoginCredentials {
    user_name: string;
    password: string;
}

interface AuthResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
}

const loginUser = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const {data} = await apiClient.post('/api/auth/login', credentials);
    return data;
};

export const useLogin = () => {
    return useMutation<AuthResponse, Error, LoginCredentials>({
        mutationFn: loginUser,
        onSuccess: (data) => {
            localStorage.setItem('access_token', data.access_token);
            window.location.href = '/';
        },
        onError: (error: LoginError) => {
            if(error.response){
                //Resposta da ApI.
                console.error('Falha no login:', error.response.data.detail);
            } else {
                //Caso seja um erro de rede.
                console.error('Erro de rede:', error.message);
            }
        },
    });
};

export type LoginError = Error & {
    response?: {
        data: ProblemDetails;
    };
};