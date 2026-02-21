import axios from 'axios';
import { Property, User, AnalysisTask, RECHARGE_PACKAGES, MOCK_PROPERTIES, MOCK_USER, AGENTS } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Property APIs
export const propertyApi = {
  getList: async (params?: { 
    keyword?: string; 
    city?: string; 
    type?: string; 
    riskLevel?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<{ data: Property[]; total: number }> => {
    // Mock implementation
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = [...MOCK_PROPERTIES];
        if (params?.keyword) {
          filtered = filtered.filter(p => 
            p.title.includes(params.keyword!) || p.location.includes(params.keyword!)
          );
        }
        if (params?.type) {
          filtered = filtered.filter(p => p.type === params.type);
        }
        if (params?.riskLevel) {
          filtered = filtered.filter(p => p.riskLevel === params.riskLevel);
        }
        resolve({ data: filtered, total: filtered.length });
      }, 500);
    });
  },

  getById: async (id: string): Promise<Property> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const property = MOCK_PROPERTIES.find(p => p.id === id);
        if (property) {
          resolve(property);
        } else {
          reject(new Error('Property not found'));
        }
      }, 300);
    });
  },
};

// User APIs
export const userApi = {
  getProfile: async (): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_USER), 300);
    });
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ ...MOCK_USER, ...data }), 500);
    });
  },
};

// Analysis APIs
export const analysisApi = {
  createTask: async (propertyId: string): Promise<AnalysisTask> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const property = MOCK_PROPERTIES.find(p => p.id === propertyId) || MOCK_PROPERTIES[0];
        resolve({
          id: Math.random().toString(36).substr(2, 9),
          property,
          status: 'analyzing',
          progress: 0,
          createdAt: new Date().toISOString(),
          reportUnlocked: false,
        });
      }, 500);
    });
  },

  getTaskStatus: async (taskId: string): Promise<AnalysisTask> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const progress = Math.floor(Math.random() * 100);
        resolve({
          id: taskId,
          property: MOCK_PROPERTIES[0],
          status: progress >= 100 ? 'completed' : 'analyzing',
          progress,
          createdAt: new Date().toISOString(),
          completedAt: progress >= 100 ? new Date().toISOString() : undefined,
          reportUnlocked: progress >= 100,
        });
      }, 300);
    });
  },
};

// Recharge APIs
export const rechargeApi = {
  getPackages: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(RECHARGE_PACKAGES), 300);
    });
  },

  createOrder: async (packageId: string): Promise<{ orderId: string; payUrl: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          orderId: `ORD${Date.now()}`,
          payUrl: '#',
        });
      }, 500);
    });
  },
};

// Admin APIs
export const adminApi = {
  getAgents: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(AGENTS), 300);
    });
  },

  updateAgent: async (id: string, data: any) => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ id, ...data }), 500);
    });
  },

  getStats: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        todayAnalysis: 1284,
        accuracy: 98.4,
        pointsIssued: 45200,
        predictionDeviation: 8.2,
        totalUsers: 8542,
        activeUsers: 3245,
        totalRevenue: 568000,
      }), 300);
    });
  },
};

export default api;
