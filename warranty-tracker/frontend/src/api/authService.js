// src/api/authService.js
import apiClient from './apiClient';

export const registerUser = async (formData) => {
  return await apiClient.post('/accounts/register/', formData);
};
export const sendQueryToChatbot = async (query) => {
  return await apiClient.post('/chatbot/query/', { query });
};