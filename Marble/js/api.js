// frontend/js/api.js - API Service Layer
const API_BASE_URL = 'http://localhost:5000/api';

class AfricanCuisineAPI {
    static async getFeaturedMenu() {
        try {
            const response = await fetch(`${API_BASE_URL}/menu/featured`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching featured menu:', error);
            return [];
        }
    }

    static async getAllMenu(category = null) {
        try {
            const url = category 
                ? `${API_BASE_URL}/menu?category=${category}`
                : `${API_BASE_URL}/menu`;
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching menu:', error);
            return [];
        }
    }

    static async createReservation(reservationData) {
        try {
            const response = await fetch(`${API_BASE_URL}/reservations`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reservationData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating reservation:', error);
            return { success: false, message: 'Network error' };
        }
    }

    static async submitContact(contactData) {
        try {
            const response = await fetch(`${API_BASE_URL}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(contactData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error submitting contact:', error);
            return { success: false, message: 'Network error' };
        }
    }

    static async subscribe(email) {
        try {
            const response = await fetch(`${API_BASE_URL}/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });
            return await response.json();
        } catch (error) {
            console.error('Error subscribing:', error);
            return { success: false, message: 'Network error' };
        }
    }

    static async getStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching stats:', error);
            return {};
        }
    }
}

// Export for use in other files
window.AfricanCuisineAPI = AfricanCuisineAPI;