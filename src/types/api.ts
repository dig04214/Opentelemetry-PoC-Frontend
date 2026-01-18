export interface SuccessResponse {
  message: string;
  timestamp: string;
}

export interface Item {
  id: number;
  name: string;
  createdAt: string;
}

export interface ErrorResponse {
  error: string;
  status: number;
  timestamp: string;
}

export interface CreateItemRequest {
  name: string;
}

export interface CreateItemResponse {
  id: number;
  name: string;
  createdAt: string;
  message: string;
}
