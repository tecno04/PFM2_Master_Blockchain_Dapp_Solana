import { api } from './api';
import { isAxiosError } from 'axios';

export interface AppNotification {
  id_notif: string;
  title: string;
  description: string;
  status: boolean;
  wallet: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationDto {
  title: string;
  description: string;
  wallet: string;
}

export const fetchNotifications = async (wallet: string): Promise<AppNotification[]> => {
  try {
    const { data } = await api.get<AppNotification[]>('/notifications', {
      params: { wallet },
    });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

export const createNotification = async (dto: CreateNotificationDto): Promise<void> => {
  try {
    await api.post('/notifications', dto);
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

export const fetchNotificationById = async (id: string): Promise<AppNotification> => {
  try {
    const { data } = await api.get<AppNotification>(`/notifications/${id}`);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

export const markAsRead = async (id: string, wallet: string): Promise<void> => {
  try {
    await api.put(`/notifications/${id}/read`, { wallet });
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

export const markAllAsRead = async (wallet: string): Promise<void> => {
  try {
    await api.put('/notifications/read-all', { wallet });
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};
