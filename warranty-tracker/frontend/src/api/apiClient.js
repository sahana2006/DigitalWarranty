import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000/',
});

apiClient.interceptors.request.use(async (config) => {
  let accessToken = localStorage.getItem('access_token');
  const refreshToken = localStorage.getItem('refresh_token');

  // If access token expired, try refreshing
  if (isTokenExpired(accessToken) && refreshToken) {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/token/refresh/', {
        refresh: refreshToken,
      });
      accessToken = response.data.access;
      localStorage.setItem('access_token', accessToken);
    } catch (err) {
      console.error('Token refresh failed', err);
      // Optional: Redirect to login if refresh fails
    }
  }

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

function isTokenExpired(token) {
  if (!token) return true;
  const [, payload] = token.split('.');
  const decoded = JSON.parse(atob(payload));
  const exp = decoded.exp * 1000;
  return Date.now() > exp;
}

export default apiClient;
