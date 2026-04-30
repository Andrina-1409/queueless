import { API_BASE_URL, getHeaders } from './config.js';

export const createBooking = async (counterId) => {
    const now = new Date();
    const slotTime = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0') + 'T' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0') + ':' +
        String(now.getSeconds()).padStart(2, '0');

    const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
            counterId,
            slotTime,
        }),
    });
    return response.json();

};

export const getMyBookings = async () => {
    const response = await fetch(`${API_BASE_URL}/api/bookings/my`, {
        headers: getHeaders(),
    });
    return response.json();
};

export const getQueuePosition = async (bookingId) => {
    const response = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}/position`, {
        headers: getHeaders(),
    });
    return response.json();
};

export const getWaitTime = async (bookingId) => {
    const response = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}/wait-time`, {
        headers: getHeaders(),
    });
    return response.json();
};

export const cancelBooking = async (bookingId) => {
    const response = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: getHeaders(),
    });
    return response.json();
};