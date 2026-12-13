import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data) {
    const { message, errors } = error.response.data;
    if (Array.isArray(errors) && errors.length > 0) {
      return errors.join('. ');
    }
    if (message) {
      return message;
    }
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is responding.';
  }

  if (error?.request && !error?.response) {
    return 'Cannot connect to the backend server. Make sure it is running on http://localhost:5000.';
  }

  return error?.message || fallback;
};

export const fetchTasks = async (filters = {}) => {
  const params = {};

  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.priority && filters.priority !== 'All') {
    params.priority = filters.priority;
  }
  if (filters.status && filters.status !== 'All') {
    params.status = filters.status;
  }
  if (filters.overdue) {
    params.overdue = 'true';
  }

  const response = await apiClient.get('/tasks', { params });
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await apiClient.post('/tasks', taskData);
  return response.data;
};

export const updateTask = async (id, updates) => {
  const response = await apiClient.put(`/tasks/${id}`, updates);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await apiClient.delete(`/tasks/${id}`);
  return response.data;
};
