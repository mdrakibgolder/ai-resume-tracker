import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Clerk token to every request
export function setAuthToken(getToken) {
  api.interceptors.request.use(async (config) => {
    try {
      const token = await getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Token unavailable
    }
    return config;
  });
}

// --- Users ---
export const getMe = () => api.get('/users/me');
export const updateMe = (data) => api.put('/users/me', data);
export const saveResume = (resume_text) => api.put('/users/me/resume', { resume_text });

// --- Applications ---
export const getApplications = (params) => api.get('/applications', { params });
export const getApplication = (id) => api.get(`/applications/${id}`);
export const createApplication = (data) => api.post('/applications', data);
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);

// --- AI ---
export const rewriteResume = (data) => api.post('/ai/rewrite-resume', data);
export const getCoverLetterFeedback = (data) => api.post('/ai/cover-letter-feedback', data);
export const getGeneratedResumes = () => api.get('/ai/resumes');
export const getGeneratedResume = (id) => api.get(`/ai/resumes/${id}`);
export const getCoverLetterReviews = () => api.get('/ai/cover-letters');

// --- Analytics ---
export const getAnalyticsOverview = () => api.get('/analytics/overview');
export const getAnalyticsTimeline = () => api.get('/analytics/timeline');
export const getSalaryAnalytics = () => api.get('/analytics/salary');

// --- Stripe ---
export const createCheckout = () => api.post('/stripe/create-checkout');
export const createPortal = () => api.post('/stripe/create-portal');

export default api;
