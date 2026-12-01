export type StockStatus = 'Available' | 'OrderToSupply' | 'Unavailable';
export type OrderStatus = 'New' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
export type DeliveryMethod = 'Shipping' | 'BranchPickup';
export type PaymentStatus = 'Pending' | 'Collected';
export type SpecDataType = 'Text' | 'Number' | 'Boolean';

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===== Auth =====
export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  user: UserDto;
}

export interface LoginRequest {
  email: string;
  password: string;
  captchaToken?: string | null;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  captchaToken?: string | null;
}

export interface ProfileDto {
  fullName: string;
  email: string;
  phone: string;
}

export interface AddressDto {
  id: string;
  addressText: string;
  governorate: string;
  isDefault: boolean;
}

export interface AddressRequest {
  addressText: string;
  governorate: string;
}

// ===== Catalog & Storefront =====
export interface StoreCategoryDto {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  productCount: number;
  children: StoreCategoryDto[];
}

export interface StoreBrandDto {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  productCount: number;
}

export interface StoreCardDto {
  id: string;
  slug: string;
  sku: string;
  name: string;
  modelNumber?: string | null;
  brandName?: string | null;
  categoryName: string;
  imageUrl?: string | null;
  price?: number | null;
  oldPrice?: number | null;
  priceHidden: boolean;
  stockStatus: StockStatus;
  onOffer: boolean;
  offerEndsAt?: string | null;
}

export interface StoreImageDto {
  url: string;
  altText?: string | null;
  isMain: boolean;
}

export interface StoreFileDto {
  title: string;
  url: string;
}

export interface StoreSpecDto {
  specId: string;
  name: string;
  unit?: string | null;
  value: string;
}

export interface StoreOfferDto {
  price: number;
  endsAt: string;
  quantityLimit?: number | null;
  remaining?: number | null;
  soldCount: number;
}

export interface StoreBreadcrumbDto {
  name: string;
  slug: string;
}

export interface StoreSuggestionDto {
  slug: string;
  name: string;
  imageUrl?: string | null;
  price?: number | null;
  priceHidden: boolean;
}

export interface StoreProductDto {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description?: string | null;
  modelNumber?: string | null;
  brandName?: string | null;
  brandSlug?: string | null;
  breadcrumb: StoreBreadcrumbDto[];
  images: StoreImageDto[];
  files: StoreFileDto[];
  specs: StoreSpecDto[];
  price?: number | null;
  oldPrice?: number | null;
  priceHidden: boolean;
  stockStatus: StockStatus;
  offer?: StoreOfferDto | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export interface StoreFilterValueDto {
  value: string;
  label: string;
  count: number;
}

export interface StoreSpecFilterDto {
  specId: string;
  name: string;
  unit?: string | null;
  type: SpecDataType;
  min?: number | null;
  max?: number | null;
  values: StoreFilterValueDto[];
}

export interface StoreBrandFilterDto {
  slug: string;
  name: string;
  count: number;
}

export interface StoreFiltersDto {
  specs: StoreSpecFilterDto[];
  brands: StoreBrandFilterDto[];
  minPrice?: number | null;
  maxPrice?: number | null;
}

export interface StoreCompareProductDto {
  id: string;
  slug: string;
  name: string;
  imageUrl?: string | null;
  price?: number | null;
  oldPrice?: number | null;
  priceHidden: boolean;
}

export interface StoreCompareRowDto {
  specId: string;
  name: string;
  unit?: string | null;
  values: (string | null)[];
}

export interface StoreCompareDto {
  products: StoreCompareProductDto[];
  specs: StoreCompareRowDto[];
}

export interface StoreBannerDto {
  id: string;
  titleAr: string;
  titleEn: string;
  imageUrl: string;
  mobileImageUrl?: string;
  linkUrl?: string;
}

export interface StoreHomeSectionDto {
  id: string;
  title: string;
  type: string;
  products?: StoreCardDto[];
}

// ===== Orders & Cart =====
export interface CheckoutItemRequest {
  productId: string;
  quantity: number;
}

export interface QuoteRequest {
  deliveryMethod: DeliveryMethod;
  items: CheckoutItemRequest[];
  couponCode?: string | null;
}

export interface QuoteLineDto {
  productId: string;
  nameAr: string;
  nameEn: string;
  quantity: number;
  unitPrice?: number | null;
  oldPrice?: number | null;
  lineTotal?: number | null;
  error?: string | null;
}

export interface QuoteDto {
  lines: QuoteLineDto[];
  subtotal: number;
  discountTotal: number;
  shippingFee?: number | null;
  total: number;
  couponCode?: string | null;
  couponError?: string | null;
  canCheckout: boolean;
}

export interface CheckoutRequest {
  deliveryMethod: DeliveryMethod;
  addressId?: string | null;
  items: CheckoutItemRequest[];
  couponCode?: string | null;
  customerNotes?: string | null;
  idempotencyKey: string;
}

export interface OrderItemDto {
  productId: string;
  nameAr: string;
  nameEn: string;
  sku: string;
  modelNumber?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderSummaryDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  total: number;
  createdAt: string;
}

export interface OrderDetailsDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discountTotal: number;
  shippingFee?: number | null;
  total: number;
  couponCode?: string | null;
  addressText?: string | null;
  governorate?: string | null;
  customerNotes?: string | null;
  createdAt: string;
  items: OrderItemDto[];
}

export interface TrackOrderRequest {
  orderNumber: string;
  phone: string;
}

export interface TrackOrderDto {
  orderNumber: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  createdAt: string;
}

export interface SearchStoreProductsRequest {
  q?: string;
  category?: string;
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  specs?: string[];
  sort?: string;
  page?: number;
  pageSize?: number;
}
