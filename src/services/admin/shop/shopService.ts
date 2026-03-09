import apiClient from '@/services/apiClient';
// --- Types ---
export interface ShopDTO {
    shopKey?: number;
    siteCd: string;
    shopType: string;
    shopName: string;
    shopDomain: string;
    shopStatus: string;
    shopMode: string;
    shopCorp?: string;
    shopBsn?: string;
    shopPsn?: string;
    shopUptae?: string;
    shopUpjong?: string;
    shopZipcode?: string;
    shopAddr1?: string;
    shopAddr2?: string;
    shopPhone?: string;
    shopFax?: string;
    shopDamName?: string;
    shopDamPosition?: string;
    shopDamPhone?: string;
    shopDamEmail?: string;
    shopBankAccountName?: string;
    shopBankName?: string;
    shopBankAccountNum?: string;
    shopSetProductUseMaxPoint?: number;
    shopSetProductAccPoint?: number;
    shopInsertDate?: string;
}

// --- API Functions ---
export const shopService = {
    getList: () => {
        return apiClient.get('/admin/shops');
    },

    getDetail: (shopKey: number) => {
        return apiClient.get(`/admin/shops/${shopKey}`);
    },

    create: (data: ShopDTO) => {
        return apiClient.post('/admin/shops', data);
    },

    update: (shopKey: number, data: ShopDTO) => {
        return apiClient.put(`/admin/shops/${shopKey}`, data);
    },

    delete: (shopKey: number) => {
        return apiClient.delete(`/admin/shops/${shopKey}`);
    }
};
