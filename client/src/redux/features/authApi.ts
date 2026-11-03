import { baseApi } from "./baseApi";
import { TUser, loginUser } from "../services/authSlice";
import { getPersistedProfileUser, savePersistedProfileUser } from "../../utils/profileStorage";

type ApiResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string;
  data: T;
};

type LoginPayload = {
  email: string;
  password: string;
};

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<{ token: string; user: TUser }>, LoginPayload>({
      queryFn: async (payload, api) => {
        let result: ApiResponse<{ token: string; user: TUser }>;
        if (window.auth?.login) {
          const staticResult = await window.auth.login(payload);
          result = {
            statusCode: staticResult.success ? 200 : 401,
            success: staticResult.success,
            message: staticResult.message,
            data: staticResult.success
              ? { token: staticResult.token as string, user: staticResult.user as TUser }
              : null as any,
          };
        } else {
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/users/login`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          });
          result = await response.json();
        }

        if (!result.success) {
          return { error: { status: result.statusCode, data: result } };
        }

        api.dispatch(loginUser(result.data as any));
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('user', JSON.stringify(result.data.user));
        return { data: result };
      },
      invalidatesTags: ['product', 'sale', 'user']
    }),

    // Public registration disabled in single-admin mode

    getSelfProfile: builder.query<ApiResponse<TUser>, void>({
      queryFn: async (_arg, api, _extra, baseQuery) => {
        if (window.pharmacyDb?.request) return { data: { statusCode: 200, success: true, message: 'Success', data: getPersistedProfileUser() } };
        return baseQuery({ url: '/users/self', method: 'GET' }) as any;
      },
      providesTags: ['user']
    }),

    changePassword: builder.mutation<ApiResponse<TUser>, Record<string, unknown>>({
      queryFn: async (payload, _api, _extra, baseQuery) => {
        if (window.pharmacyDb?.request) return { error: { status: 400, data: { message: 'Password changes are disabled in static admin mode.' } } };
        return baseQuery({ url: '/users/change-password', method: 'POST', body: payload }) as any;
      },
      invalidatesTags: ['user']
    }),

    updateProfile: builder.mutation<ApiResponse<TUser>, Partial<TUser>>({
      queryFn: async (payload, api) => {
        if (!window.pharmacyDb?.request) {
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/users`, {
            method: 'PATCH',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${localStorage.getItem('token') || ''}` },
            body: JSON.stringify(payload),
          });
          const result = await response.json();
          if (!response.ok) return { error: { status: response.status, data: result } };
          const user = result.data as TUser;
          api.dispatch(loginUser({ token: localStorage.getItem('token') || '', user }));
          localStorage.setItem('user', JSON.stringify(user));
          return { data: result };
        }
        const user = savePersistedProfileUser(payload);
        api.dispatch(loginUser({ token: 'local-admin-session-token', user }));

        return { data: { statusCode: 200, success: true, message: 'Updated successfully', data: user } };
      },
      invalidatesTags: ['user']
    }),

  })
})

export const {
  useLoginMutation,
  useGetSelfProfileQuery,
  useChangePasswordMutation,
  useUpdateProfileMutation
} = authApi
