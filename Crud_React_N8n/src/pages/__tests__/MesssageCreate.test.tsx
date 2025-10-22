import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import MessageCreatePage from '../MessageCreate';


const mockMutate = vi.fn();

vi.mock('../../api/messageApi', () => ({
    useCreateMessage: () => ({
        mutate: mockMutate,
        isPending: false,
        isError: false,
    }),
}));

vi.mock('reac-router-dom', async(importOriginal) => {
    const actual = await importOriginal() as object;
    return {
        ...actual,
        useNavigate: () => vi.fn(),
        Link: ({ children } : {children: React.ReactNode }) => <a>{children}</a>
    };

});

test('Formulário de criação chama a API ao ser submetido', async () => {
    const user = userEvent.setup();
    render(
        <MemoryRouter>
            <MessageCreatePage/>
        </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Título/i), 'Título do Teste');
    await user.type(screen.getByLabelText(/Corpo/i), 'Este é o corpo do teste');

    await user.click(screen.getByRole('button', { name: /Salvar Mensagem/i}));

    expect(mockMutate).toHaveBeenCalledTimes(1);
    expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
            title: 'Título do Teste',
            body: 'Este é o corpo do teste',
            status: 'draft',

        })

    );
});