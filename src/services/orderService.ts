import { apiClient } from './apiClient';
import {
  QuoteRequest,
  QuoteDto,
  CheckoutRequest,
  OrderDetailsDto,
  OrderSummaryDto,
  PagedResult,
  TrackOrderRequest,
  TrackOrderDto,
} from '@/types/api';

export const orderService = {
  async quoteCart(request: QuoteRequest): Promise<QuoteDto> {
    return apiClient.post<QuoteDto>('/api/cart/quote', request);
  },

  async checkout(request: CheckoutRequest): Promise<OrderDetailsDto> {
    return apiClient.post<OrderDetailsDto>('/api/me/orders', request);
  },

  async getMyOrders(page = 1, pageSize = 20): Promise<PagedResult<OrderSummaryDto>> {
    return apiClient.get<PagedResult<OrderSummaryDto>>('/api/me/orders', {
      params: { page, pageSize },
    });
  },

  async getMyOrder(id: string): Promise<OrderDetailsDto> {
    return apiClient.get<OrderDetailsDto>(`/api/me/orders/${id}`);
  },

  async cancelMyOrder(id: string, reason?: string): Promise<void> {
    return apiClient.put(`/api/me/orders/${id}/cancel`, { reason });
  },

  async trackOrder(request: TrackOrderRequest): Promise<TrackOrderDto> {
    return apiClient.post<TrackOrderDto>('/api/orders/track', request);
  },
};
