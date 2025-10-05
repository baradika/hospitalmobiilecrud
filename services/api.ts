// API service using fetch instead of axios to avoid dependency issues
import { Ruangan, Dokter, Pasien, ApiResponse, ApiError } from '../types/api';

// For React Native development, use your computer's IP address
// Replace with your actual IP address based on your setup
const BASE_URL = __DEV__
  ? 'http://10.139.26.243:8000/api'   // Your Wi-Fi IP (for physical devices)
  : 'http://127.0.0.1:8000/api';     // Use localhost for production

// Alternative IPs based on your network configuration:
// ? 'http://10.0.2.2:8000/api'        // Android Emulator (most common)
// ? 'http://192.168.56.1:8000/api'    // Ethernet IP (if using wired connection)
// ? 'http://192.168.204.1:8000/api'  // VMware VMnet1
// ? 'http://192.168.10.1:8000/api'   // VMware VMnet8

interface FetchConfig extends RequestInit {
  headers?: Record<string, string>;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(endpoint: string, options: FetchConfig = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: FetchConfig = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    console.log('Making request to:', url);
    console.log('Development mode:', __DEV__ ? 'YES' : 'NO');
    console.log('Base URL:', this.baseURL);

    try {
      const response = await fetch(url, config);

      console.log('Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        console.error('API Error Response:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      return data;
    } catch (error) {
      console.error('Network Error Details:', {
        error: error,
        url: url,
        baseURL: this.baseURL,
        isDev: __DEV__
      });

      if (error instanceof TypeError && error.message.includes('Network request failed')) {
        throw new Error('Cannot connect to server. Please check:\n1. Laravel server is running (php artisan serve)\n2. Using correct IP address for your development environment\n3. Network connectivity');
      }
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

const apiClient = new ApiClient(BASE_URL);

export const ruanganAPI = {
  // Get all ruangan
  async getAll(): Promise<Ruangan[]> {
    try {
      console.log('Fetching ruangan data...');
      const response = await apiClient.get<ApiResponse<Ruangan[]>>('/ruangan');
      console.log('Response received:', response);
      return response.data;
    } catch (error) {
      console.error('Error in getAll:', error);
      throw new Error('Failed to fetch ruangan data');
    }
  },

  // Get single ruangan by ID
  async getById(id: number): Promise<Ruangan> {
    try {
      const response = await apiClient.get<ApiResponse<Ruangan>>(`/ruangan/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch ruangan');
    }
  },

  // Create new ruangan
  async create(ruangan: Omit<Ruangan, 'id' | 'created_at' | 'updated_at'>): Promise<Ruangan> {
    try {
      const response = await apiClient.post<ApiResponse<Ruangan>>('/ruangan', ruangan);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to create ruangan');
    }
  },

  // Update ruangan
  async update(id: number, ruangan: Partial<Omit<Ruangan, 'id' | 'created_at' | 'updated_at'>>): Promise<Ruangan> {
    try {
      const response = await apiClient.put<ApiResponse<Ruangan>>(`/ruangan/${id}`, ruangan);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to update ruangan');
    }
  },

  // Delete ruangan
  async delete(id: number): Promise<void> {
    try {
      await apiClient.delete(`/ruangan/${id}`);
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to delete ruangan');
    }
  }
};

export const dokterAPI = {
  // Get all dokter
  async getAll(): Promise<Dokter[]> {
    try {
      console.log('Fetching dokter data...');
      const response = await apiClient.get<ApiResponse<Dokter[]>>('/dokter');
      console.log('Response received:', response);
      return response.data;
    } catch (error) {
      console.error('Error in getAll:', error);
      throw new Error('Failed to fetch dokter data');
    }
  },

  // Get single dokter by ID
  async getById(id: number): Promise<Dokter> {
    try {
      const response = await apiClient.get<ApiResponse<Dokter>>(`/dokter/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch dokter');
    }
  },

  // Create new dokter
  async create(dokter: Omit<Dokter, 'id' | 'created_at' | 'updated_at'>): Promise<Dokter> {
    try {
      const response = await apiClient.post<ApiResponse<Dokter>>('/dokter', dokter);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to create dokter');
    }
  },

  // Update dokter
  async update(id: number, dokter: Partial<Omit<Dokter, 'id' | 'created_at' | 'updated_at'>>): Promise<Dokter> {
    try {
      const response = await apiClient.put<ApiResponse<Dokter>>(`/dokter/${id}`, dokter);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to update dokter');
    }
  },

  // Delete dokter
  async delete(id: number): Promise<void> {
    try {
      await apiClient.delete(`/dokter/${id}`);
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to delete dokter');
    }
  }
};

export const pasienAPI = {
  // Get all pasien
  async getAll(): Promise<Pasien[]> {
    try {
      console.log('Fetching pasien data...');
      const response = await apiClient.get<ApiResponse<Pasien[]>>('/pasien');
      console.log('Response received:', response);
      return response.data;
    } catch (error) {
      console.error('Error in getAll:', error);
      throw new Error('Failed to fetch pasien data');
    }
  },

  // Get single pasien by ID
  async getById(id: number): Promise<Pasien> {
    try {
      const response = await apiClient.get<ApiResponse<Pasien>>(`/pasien/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Failed to fetch pasien');
    }
  },

  // Create new pasien
  async create(pasien: Omit<Pasien, 'id' | 'created_at' | 'updated_at'>): Promise<Pasien> {
    try {
      const response = await apiClient.post<ApiResponse<Pasien>>('/pasien', pasien);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to create pasien');
    }
  },

  // Update pasien
  async update(id: number, pasien: Partial<Omit<Pasien, 'id' | 'created_at' | 'updated_at'>>): Promise<Pasien> {
    try {
      const response = await apiClient.put<ApiResponse<Pasien>>(`/pasien/${id}`, pasien);
      return response.data;
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to update pasien');
    }
  },

  // Delete pasien
  async delete(id: number): Promise<void> {
    try {
      await apiClient.delete(`/pasien/${id}`);
    } catch (error: any) {
      if (error.message) {
        throw new Error(error.message);
      }
      throw new Error('Failed to delete pasien');
    }
  }
};

export default apiClient;
