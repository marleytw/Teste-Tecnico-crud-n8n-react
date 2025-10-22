//Interface para parâmetros errados.
export interface InvalidParam {
    name: string;
    reason: string;
}

export interface ProblemDetails{
    type: string;
    title: string;
    status: number;
    detail: string;
    istance: string;
    invalid_params?: InvalidParam[];
    request_id?: string;
}