import apiClient from '@/services/apiClient';
// Unused import removed

// --- Types ---
export interface TermDTO {
    basicId?: number; // Renamed from BasicDTO to TermDTO for clarity
    type: string;
    content: string;
    updatedAt?: string;
    updatedBy?: number;
}

// --- API Functions ---
export const termService = {
    get: (type: string) => {
        return apiClient.get(`/admin/basics/${type}`);
    },

    save: (data: TermDTO) => {
        return apiClient.post('/admin/basics', data);
    }
};
