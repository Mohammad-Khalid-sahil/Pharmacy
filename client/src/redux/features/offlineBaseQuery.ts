import { BaseQueryFn, FetchArgs, fetchBaseQuery } from '@reduxjs/toolkit/query';

type QueryArgs = FetchArgs | string;
type LocalDbResponse = {
  statusCode: number;
  success: boolean;
  message?: string;
  data: unknown;
  meta?: Record<string, unknown>;
};

declare global {
  interface Window {
    pharmacyDb?: {
      request: (args: QueryArgs) => Promise<LocalDbResponse>;
    };
    pharmacyZoom?: {
      get: () => Promise<number>;
      set: (factor: number) => Promise<number>;
    };
    pharmacyReport?: {
      savePdf: (fileName: string) => Promise<{ canceled?: boolean; filePath?: string }>;
    };
    auth?: {
      login: (body: { email: string; password: string }) => Promise<{
        success: boolean;
        message?: string;
        token?: string;
        user?: Record<string, unknown>;
      }>;
    };
  }
}

const cloudBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token && token !== 'local-admin-session-token') headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});

export const offlineBaseQuery: BaseQueryFn<QueryArgs, unknown, { status: number; data: unknown }> = async (args, api, extraOptions) => {
  if (!window.pharmacyDb?.request) {
    const language = localStorage.getItem('language');
    const resolvedLanguage = language === 'en' || language === 'ps' || language === 'fa' ? language : 'fa';
    const requestArgs = typeof args === 'string'
      ? { url: args, method: 'GET', params: { language: resolvedLanguage } }
      : { ...args, params: { ...(args.params || {}), language: resolvedLanguage } };
    return cloudBaseQuery(requestArgs, api, extraOptions) as Promise<any>;
  }

  const language = localStorage.getItem('language');
  const resolvedLanguage = language === 'en' || language === 'ps' || language === 'fa' ? language : 'fa';
  const requestArgs = typeof args === 'string'
    ? { url: args, method: 'GET', params: { language: resolvedLanguage } }
    : {
        ...args,
        params: { ...(args.params || {}), language: resolvedLanguage },
        body: args.body && typeof args.body === 'object'
          ? { ...args.body, language: resolvedLanguage }
          : args.body,
      };

  const result = await window.pharmacyDb.request(requestArgs);

  if (!result.success) {
    return { error: { status: result.statusCode, data: result } };
  }

  return { data: result };
};
