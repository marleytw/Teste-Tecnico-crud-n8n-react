export interface Message {
    id: string;
    title: string;
    body: string;
    author: string | null;
    status: 'draft' | 'published' | 'archived';
    created_at: string; 
    updated_at: string;
}

export interface PaginatedMessagesResponse {
    data: Message[];
    meta: {
        page: number;
        limit: number;
        total_items: number;
    };
}