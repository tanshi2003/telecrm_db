import axios from 'axios';

export const BASE_URL = process.env.REACT_APP_API_BASE_URL;

const api = axios.create({
    baseURL: `${process.env.REACT_APP_API_BASE_URL}/api`,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // The site uses # addresses; '/login' does not exist on GitHub Pages.
            window.dispatchEvent(new Event('storage'));
            window.location.hash = '#/login';
        }
        return Promise.reject(error);
    }
);

export default api;
