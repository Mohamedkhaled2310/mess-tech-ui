import { AuthResponse } from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5188';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | string[]>;
  skipCache?: boolean;
}

class ApiClient {
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];
  // In-flight GET request deduplication map to eliminate duplicate calls across parallel components
  private inFlightGetRequests = new Map<string, Promise<any>>();

  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('mes_access_token');
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('mes_refresh_token');
  }

  private setTokens(accessToken: string, refreshToken: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('mes_access_token', accessToken);
    localStorage.setItem('mes_refresh_token', refreshToken);
  }

  public clearTokens() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('mes_access_token');
    localStorage.removeItem('mes_refresh_token');
    localStorage.removeItem('mes_user');
  }

  private getLanguage(): string {
    if (typeof window === 'undefined') return 'ar';
    return localStorage.getItem('mes_locale') || 'ar';
  }

  private onTokenRefreshed(token: string) {
    this.refreshSubscribers.forEach((callback) => callback(token));
    this.refreshSubscribers = [];
  }

  private addRefreshSubscriber(callback: (token: string) => void) {
    this.refreshSubscribers.push(callback);
  }

  private async tryRefreshToken(): Promise<string | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.clearTokens();
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        this.clearTokens();
        return null;
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch {
      this.clearTokens();
      return null;
    }
  }

  async request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { params, headers = {}, skipCache = false, ...restOptions } = options;
    const method = (restOptions.method || 'GET').toUpperCase();

    let url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => searchParams.append(key, String(v)));
          } else {
            searchParams.set(key, String(value));
          }
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    // In-flight deduplication for GET requests
    if (method === 'GET' && !skipCache) {
      const existing = this.inFlightGetRequests.get(url);
      if (existing) {
        return existing as Promise<T>;
      }
    }

    const executeRequest = async (): Promise<T> => {
      const token = this.getAccessToken();
      const lang = this.getLanguage();

      const requestHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept-Language': lang,
        ...(headers as Record<string, string>),
      };

      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }

      let response = await fetch(url, {
        ...restOptions,
        headers: requestHeaders,
      });

      // Handle 401 Unauthorized with token refresh
      if (response.status === 401 && token) {
        if (!this.isRefreshing) {
          this.isRefreshing = true;
          const newToken = await this.tryRefreshToken();
          this.isRefreshing = false;

          if (newToken) {
            this.onTokenRefreshed(newToken);
            requestHeaders['Authorization'] = `Bearer ${newToken}`;
            response = await fetch(url, {
              ...restOptions,
              headers: requestHeaders,
            });
          } else {
            window.dispatchEvent(new Event('mes:auth:unauthorized'));
          }
        } else {
          // Wait for refresh to finish
          const newToken = await new Promise<string>((resolve) => {
            this.addRefreshSubscriber(resolve);
          });
          requestHeaders['Authorization'] = `Bearer ${newToken}`;
          response = await fetch(url, {
            ...restOptions,
            headers: requestHeaders,
          });
        }
      }

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { title: response.statusText, status: response.status };
        }
        const error: any = new Error(errorData.detail || errorData.title || 'Request failed');
        error.status = response.status;
        error.data = errorData;
        throw error;
      }

      if (response.status === 204) {
        return {} as T;
      }

      return response.json();
    };

    if (method === 'GET' && !skipCache) {
      const promise = executeRequest().finally(() => {
        this.inFlightGetRequests.delete(url);
      });
      this.inFlightGetRequests.set(url, promise);
      return promise;
    }

    return executeRequest();
  }

  get<T>(endpoint: string, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, options?: FetchOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
