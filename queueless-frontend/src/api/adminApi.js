import { API_BASE_URL, getHeaders } from './config.js';

export const callNextToken = async (counterId) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters/${counterId}/call-next`, {
        method: 'PUT',
        headers: getHeaders(),
    });
    return response.json();
};

export const updateBookingStatus = async (bookingId, status) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
    });
    return response.json();
};

export const getFullQueueForCounter = async (counterId) => {
    const response = await fetch(
        `${API_BASE_URL}/api/admin/counters/${counterId}/full-queue`, {
            headers: getHeaders(),
        });
    return response.json();
};

export const getCounterAnalytics = async (counterId) => {
    const response = await fetch(`${API_BASE_URL}/api/admin/counters/${counterId}/analytics`, {
        headers: getHeaders(),
    });
    return response.json();
};