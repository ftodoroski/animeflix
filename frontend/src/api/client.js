import axios from 'axios';
import { normalizeApiError } from '../utils/api_error_handler';
import { setAppError } from '../features/errors/app_errors_slice';

const api = axios.create({
    baseURL: process.env.API_BASE_URL || 'http://localhost:8000',
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

export const attachApiInterceptors = (store) => {
    api.interceptors.response.use(
        (response) => {
            if (response?.data?.token) {
                localStorage.setItem('authToken', response.data.token);
            }
            if (response?.config?.url?.includes('/logout')) {
                localStorage.removeItem('authToken');
            }
            return response;
        },
        (error) => {
            if (error?.response?.status === 401 || error?.response?.status === 403) {
                if (error?.config?.url?.includes('/auth/status') || error?.config?.url?.includes('/logout')) {
                    localStorage.removeItem('authToken');
                }
            }
            if (!error?.config?.skipGlobalError) {
                const normalized = normalizeApiError(error);
                if (normalized.isGlobal && store?.dispatch) {
                    store.dispatch(setAppError(normalized.message));
                }
            }
            return Promise.reject(error);
        }
    );
};

export default api;
