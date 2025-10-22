import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, vi } from 'vitest';
import MessageListPage from '../MessageList';

vi.mock('../../api/messagesApi', () => ({
    useMessages: () => ({
        isLoading: false,
        isError: false,
        data: {
            data: [
                { id: '1', title: 'Mensagem Mock 1', status: 'published', author: 'Eu', created_at: '', update_at: ''},
                { id: '2', title: 'Mensagem Mock 2', status: 'draft', author: 'Voce', created_at: '', update_at: ''},
            ],
            meta: { total_items: 2, page: 1, limit: 10 }
        },
    }),
    useDeleteMessage: () => ({
        mutate: vi.fn(),
        isPending: false,
    }),
}));

test('Renderiza a lista de mensagens com dados mockados', () => {
    render(
        <MemoryRouter>
            <MessageListPage />
        </MemoryRouter>
    );

    expect(screen.getByText('Mensagem Mock 1')).toBeInTheDocument();
    expect(screen.getByText('Mensagem Mock 2')).toBeInTheDocument();
    expect(screen.getByText('Publicado')).toBeInTheDocument();

});