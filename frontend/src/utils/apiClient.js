import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 30000;

class APIClient {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response.data,
      (error) => this.handleError(error)
    );
  }

  async post(endpoint, payload) {
    try {
      return await this.client.post(endpoint, payload);
    } catch (error) {
      throw error;
    }
  }

  async get(endpoint) {
    try {
      return await this.client.get(endpoint);
    } catch (error) {
      throw error;
    }
  }

  async delete(endpoint) {
    try {
      return await this.client.delete(endpoint);
    } catch (error) {
      throw error;
    }
  }

  handleError(error) {
    if (error.response) {
      // Server responded with error
      return Promise.reject({
        success: false,
        error: error.response.data.error || {
          code: 'SERVER_ERROR',
          message: error.response.data.message || 'Server error occurred'
        }
      });
    } else if (error.request) {
      // Request made but no response
      return Promise.reject({
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: 'Cannot connect to server. Please check if the backend is running.'
        }
      });
    } else {
      // Something else happened
      return Promise.reject({
        success: false,
        error: {
          code: 'CLIENT_ERROR',
          message: error.message || 'An unexpected error occurred'
        }
      });
    }
  }
}

const apiClient = new APIClient();

export default apiClient;
