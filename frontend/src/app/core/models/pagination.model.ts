export interface PaginatedResponse<T> {
    data: T[];
    entities: T[];
    total: number;
    page: number;
    limit: number;
}