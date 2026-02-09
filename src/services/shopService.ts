import apiClient from './apiClient';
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

// 1. Shop List
export const getShopList = () => {
    return apiClient.get('/admin/shops');
};

// 2. Shop Detail
export const getShopDetail = (shopKey: number) => {
    return apiClient.get(`/admin/shops/${shopKey}`);
};

// 3. Create Shop
export const createShop = (data: ShopDTO) => {
    return apiClient.post('/admin/shops', data);
};

// 4. Update Shop
export const updateShop = (shopKey: number, data: ShopDTO) => {
    return apiClient.put(`/admin/shops/${shopKey}`, data);
};
