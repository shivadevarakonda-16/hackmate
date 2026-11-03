import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hackmate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid or expired
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('hackmate_token');
        localStorage.removeItem('hackmate_user');
      }
    }
    return Promise.reject(error);
  }
);

// API Service Functions
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (profileData) => api.put('/users/profile', profileData),
  getUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  adminUpdateUser: (id, data) => api.put(`/users/admin/${id}`, data),
  adminDeleteUser: (id) => api.delete(`/users/admin/${id}`),
};

export const competitionService = {
  getCompetitions: (params) => api.get('/competitions', { params }),
  getCompetitionById: (id) => api.get(`/competitions/${id}`),
  createCompetition: (data) => api.post('/competitions', data),
  updateCompetition: (id, data) => api.put(`/competitions/${id}`, data),
  deleteCompetition: (id) => api.delete(`/competitions/${id}`),
};

export const teamService = {
  createTeam: (data) => api.post('/teams', data),
  getMyTeams: () => api.get('/teams/my'),
  getTeamById: (id) => api.get(`/teams/${id}`),
  updateTeam: (id, data) => api.put(`/teams/${id}`, data),
  deleteTeam: (id) => api.delete(`/teams/${id}`),
  addMember: (id, memberData) => api.post(`/teams/${id}/members`, memberData),
  removeMember: (teamId, userId) => api.delete(`/teams/${teamId}/members/${userId}`),
  joinTeam: (id) => api.post(`/teams/${id}/join`),
  getSkillGap: (id) => api.get(`/teams/${id}/skill-gap`),
  getRecommendations: (id, params) => api.get(`/teams/${id}/recommendations`, { params }),
};

export const invitationService = {
  sendInvitation: (data) => api.post('/invitations', data),
  getMyInvitations: () => api.get('/invitations/my'),
  acceptInvitation: (id) => api.put(`/invitations/${id}/accept`),
  rejectInvitation: (id) => api.put(`/invitations/${id}/reject`),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getAllInvitations: () => api.get('/admin/invitations'),
};

export default api;
