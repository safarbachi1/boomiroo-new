import axios from 'axios';

const instance = axios.create({
  baseURL: 'https://panel.boomiro.com/api/',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (process.env.NODE_ENV === 'development') {
  instance.interceptors.request.use(config => {
    console.log('[API Request]', config.method?.toUpperCase(), config.baseURL + config.url);
    if (config.data) {
      console.log('[API Request Body]', JSON.stringify(config.data, null, 2));
    }
    if (config.headers?.Authorization) {
      console.log('[API Request Auth]', 'Bearer ***');
    }
    return config;
  });

  instance.interceptors.response.use(
    response => {
      console.log('[API Response]', response.config?.url, response.status);
      return response;
    },
    error => {
      console.error('[API Error]', error.config?.method?.toUpperCase(), error.config?.url, error.message);
      if (error.config?.data) {
        console.error('[API Error Request Body]', error.config.data);
      }
      if (error.response) {
        console.error('[API Error Status]', error.response.status);
        console.error('[API Error Response]', JSON.stringify(error.response.data, null, 2));
      }
      return Promise.reject(error);
    }
  );
}

export default instance;
