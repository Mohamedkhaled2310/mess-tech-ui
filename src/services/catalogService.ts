import { apiClient } from './apiClient';
import {
  PagedResult,
  StoreCardDto,
  StoreProductDto,
  StoreCategoryDto,
  StoreBrandDto,
  StoreFiltersDto,
  StoreCompareDto,
  StoreSuggestionDto,
  StoreBannerDto,
  StoreHomeSectionDto,
  SearchStoreProductsRequest,
} from '@/types/api';

export const catalogService = {
  async getProducts(params?: SearchStoreProductsRequest): Promise<PagedResult<StoreCardDto>> {
    return apiClient.get<PagedResult<StoreCardDto>>('/api/products', {
      params: params as Record<string, any>,
    });
  },

  async getProductBySlug(slug: string): Promise<StoreProductDto> {
    return apiClient.get<StoreProductDto>(`/api/products/${encodeURIComponent(slug)}`);
  },

  async getRelatedProducts(slug: string): Promise<StoreCardDto[]> {
    return apiClient.get<StoreCardDto[]>(`/api/products/${encodeURIComponent(slug)}/related`);
  },

  async getBoughtTogether(slug: string): Promise<StoreCardDto[]> {
    return apiClient.get<StoreCardDto[]>(`/api/products/${encodeURIComponent(slug)}/bought-together`);
  },

  async getSuggestions(q: string): Promise<StoreSuggestionDto[]> {
    return apiClient.get<StoreSuggestionDto[]>('/api/products/suggestions', {
      params: { q },
    });
  },

  async compareProducts(slugs: string[]): Promise<StoreCompareDto> {
    return apiClient.get<StoreCompareDto>('/api/products/compare', {
      params: { slug: slugs },
    });
  },

  async getCategories(): Promise<StoreCategoryDto[]> {
    return apiClient.get<StoreCategoryDto[]>('/api/categories');
  },

  async getCategoryFilters(categorySlug: string): Promise<StoreFiltersDto> {
    return apiClient.get<StoreFiltersDto>('/api/categories/filters', {
      params: { category: categorySlug },
    });
  },

  async getBrands(): Promise<StoreBrandDto[]> {
    return apiClient.get<StoreBrandDto[]>('/api/brands');
  },

  // Marketing & Storefront
  async getBanners(): Promise<StoreBannerDto[]> {
    return apiClient.get<StoreBannerDto[]>('/api/banners');
  },

  async getHomeSections(): Promise<StoreHomeSectionDto[]> {
    return apiClient.get<StoreHomeSectionDto[]>('/api/home');
  },
};
