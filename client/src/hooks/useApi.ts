import { useAuth } from '../context/AuthContext';
import { useCallback } from 'react';

export function useApi() {
    const { token, logout } = useAuth();

    const apiFetch = useCallback(async (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        if (token && !headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
        }

        try {
            const response = await fetch(input, {
                ...init,
                headers
            });

            if (response.status === 401) {
                console.warn('API returned 401 Unauthorized, logging out...');
                logout();
            }

            return response;
        } catch (error) {
            console.error("Network Error:", error);
            throw error;
        }
    }, [token, logout]);

    return { apiFetch };
}
