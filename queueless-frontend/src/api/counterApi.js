import { API_BASE_URL, getHeaders } from './config.js';

export const getActiveCounters = async () => {
    const response = await fetch(`${API_BASE_URL}/api/counters`, {
        headers: getHeaders(),
    });
    return response.json();
};

export const getAllCounters = async () => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters`, {
        headers: getHeaders(),
    });
    return response.json();
};

export const createCounter = async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    return response.json();
};

export const updateCounter = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    return response.json();
};

export const deactivateCounter = async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
    });
    return response;
};
export const getCounterWithQueue = async (counterId) => {
    const response = await fetch(
        `${API_BASE_URL}/api/admin/counters/${counterId}/analytics`, {
            headers: getHeaders(),
        });
    return response.json();
};