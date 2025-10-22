import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import LoginPage from '../Login';

const mockApiError = {
    response: {
        data: {
            title: 'Unauthorized',
            detail: 'Credenciais inválidas.',
            status: 401,
        }
    }
};

vi.mock('../../api/authApi', () => ({
    useLogin: () => ({
        isPending: false,
        isError: true,
        error: mockApiError,
        mutate: vi.fn(),
    }),
}));

test('Exibe a mensagem de erro da API em caso de falha no login', async () => {
    render(
        <MemoryRouter>
            <LoginPage/>
        </MemoryRouter>
    );

    const errorMessage = await screen.findByText(/Erro: Credenciais Inválidas./i);
    expect(errorMessage).toBeInTheDocument();
});