import { fetchClient } from '../lib/fetch-client';
import axiosClient from '../lib/axios-client';
import type { 
  SuccessResponse, 
  Item, 
  CreateItemRequest, 
  CreateItemResponse 
} from '../types/api';

/**
 * API 서비스 레이어
 */
export const testApi = {
  // Fetch API 사용
  getSuccess: () => fetchClient<SuccessResponse>('/api/test/success'),
  
  getItems: () => fetchClient<Item[]>('/api/test/items'),
  
  get400Error: () => fetchClient('/api/test/error/400'),
  
  get500Error: () => fetchClient('/api/test/error/500'),
  
  // Axios 사용
  createItem: (data: CreateItemRequest) => 
    axiosClient.post<CreateItemResponse>('/api/test/items', data),
  
  getItemsAxios: () => axiosClient.get<Item[]>('/api/test/items'),
  
  get500ErrorAxios: () => axiosClient.get('/api/test/error/500'),
};
