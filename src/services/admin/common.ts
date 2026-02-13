export interface SearchDTO {
    keyword?: string;
    page: number;
    size: number;
    searchType?: string;
    [key: string]: any;
}
