export interface ResponseDTO<T> {
    status: string;
    message: string;
    data: T;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string | null;
}

export interface PageResponse<T> {
    content: T[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            empty: boolean;
            sorted: boolean;
            unsorted: boolean;
        };
        offset: number;
        paged: boolean;
        unpaged: boolean;
    };
    last: boolean;
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
    sort: {
        empty: boolean;
        sorted: boolean;
        unsorted: boolean;
    };
    first: boolean;
    numberOfElements: number;
    empty: boolean;
}

// Simple version if backend page response structure is simplified,
// but usually Spring Data Page interface returns complex object.
// We can use a simpler version if our custom DTO simplifies it,
// but for AdminProductService we returned Page<AdminProductListDTO>.
