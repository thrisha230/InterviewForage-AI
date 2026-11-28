import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'});
export const auth=(token:string)=>({headers:{Authorization:`Bearer ${token}`}});
api.interceptors.response.use(response => response, error => {
  const detail: unknown = error.response?.data?.detail;
  const messages = Array.isArray(detail)
    ? detail.flatMap(issue => typeof issue?.msg === 'string' ? [issue.msg] : [])
    : [];
  const message = typeof detail === 'string' && detail
    ? detail
    : messages.join('. ') || (error.response
      ? 'InterviewForge could not complete the request.'
      : 'Unable to reach InterviewForge');
  return Promise.reject(new Error(message));
});

