import axios from 'axios';
import { getEnvVariables } from '../helpers';
import { jwtDecode } from 'jwt-decode'

const { VITE_HOST_BACKEND } = getEnvVariables();
const backendBase = VITE_HOST_BACKEND
    ? `${VITE_HOST_BACKEND.replace(/\/$/, '')}/api`
    : '/api';

let isUserActive = false
let tokenWatcher: ReturnType<typeof setInterval> | null = null

const setUserActive = () => {
  isUserActive = true;
  setTimeout(() => {
    isUserActive = false
  }, 5000)
}

const checkExpiredToken = () => {
  if (isUserActive) return;
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    const decoded = jwtDecode<any>(token);
    if (decoded?.exp && isTokenExpired(decoded.exp)) {
      localStorage.clear();
      window.location.href = '/';
    }
  } catch {
    localStorage.clear();
    window.location.href = '/';
  }
}

const ensureTokenWatcher = () => {
  // Un unico intervalo global; antes se creaba uno por cada request
  // y los reemplazos dejaban intervalos huerfanos.
  if (tokenWatcher === null) {
    tokenWatcher = setInterval(checkExpiredToken, 30000);
  }
}

document.addEventListener('mousemove', setUserActive)
document.addEventListener('keypress', setUserActive)

// Creamos una función que devuelve la instancia de axios con el host deseado
const createAxiosInstance = (baseURL: string) => {
  const instance = axios.create({
    baseURL: baseURL,
  });

  instance.interceptors.request.use((request) => {
    const token = localStorage.getItem(`token`);
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
      ensureTokenWatcher();
    }
    return request;
  }, (error) => {
    return Promise.reject(error)
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        localStorage.clear();
        window.location.href = '/';
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

const isTokenExpired = (expirationDate: any) => {
  const now = new Date().getTime() // ahora
  expirationDate *= 1000
  return now > expirationDate
}

export const coffeApi = createAxiosInstance(backendBase);
