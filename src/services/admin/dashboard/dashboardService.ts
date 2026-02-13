import apiClient from '../../apiClient';
import type { DashboardDTO } from '../../../types/dashboard';
import type { ApiResponse } from '../../../types/common';

export const getDashboardSummary = (siteCd?: string) => {
    return apiClient.get<ApiResponse<DashboardDTO>>('/admin/dashboard/summary', {
        params: { siteCd }
    });
};
