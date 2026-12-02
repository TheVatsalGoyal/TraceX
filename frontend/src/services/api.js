import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tracex_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const USE_MOCK = false;

export const loginSession = async (username, role) => {
  const res = await api.post('/auth/login', { username, role });
  if (res.data?.access_token) {
    localStorage.setItem('tracex_token', res.data.access_token);
  }
  return res;
};

export const getCurrentUser = async () => api.get('/auth/me');

export const getHealth = async () => api.get('/health');

export const getCases = async (params = {}) => {
  if (USE_MOCK) return { data: (await import('../data/mockCases')).default };
  try {
    const res = await api.get('/cases', { params });
    return res;
  } catch (error) {
    console.warn('API error in getCases, falling back to mock data:', error);
    return { data: (await import('../data/mockCases')).default };
  }
};

export const getCaseById = async (id) => {
  if (USE_MOCK) {
    const cases = (await import('../data/mockCases')).default;
    return { data: cases.find((c) => c.id === id) };
  }
  try {
    const res = await api.get(`/cases/${id}`);
    return res;
  } catch (error) {
    console.warn(`API error in getCaseById(${id}), falling back to mock data:`, error);
    const cases = (await import('../data/mockCases')).default;
    return { data: cases.find((c) => c.id === id) };
  }
};

export const createCase = async (payload) => api.post('/cases', payload);

export const matchCase = async (narrative, top_k = 6, min_threshold = 0.0) => {
  if (USE_MOCK) return { data: (await import('../data/mockMatches')).default };
  try {
    const res = await api.post('/match', { narrative, top_k, min_threshold });
    return res;
  } catch (error) {
    console.warn('API error in matchCase, falling back to mock data:', error);
    return { data: (await import('../data/mockMatches')).default };
  }
};

export const extractMO = async (narrative) => {
  if (USE_MOCK) return { data: (await import('../data/mockExtraction')).default };
  try {
    const res = await api.post('/extract-mo', { narrative });
    return res;
  } catch (error) {
    console.warn('API error in extractMO, falling back to mock data:', error);
    return { data: (await import('../data/mockExtraction')).default };
  }
};

export const uploadCasePDF = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/extract-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getGraph = async (cluster = 'all') => {
  if (USE_MOCK) return { data: (await import('../data/mockGraph')).default };
  try {
    const params = cluster && cluster !== 'all' ? { cluster } : {};
    const res = await api.get('/graph', { params });
    return res;
  } catch (error) {
    console.warn('API error in getGraph, falling back to mock data:', error);
    return { data: (await import('../data/mockGraph')).default };
  }
};

export const pinAnchor = async (sourceCaseId, anchoredCaseId, similarityScore = 0.94, notes = '') => {
  return api.post('/pins', null, {
    params: {
      source_case_id: sourceCaseId,
      anchored_case_id: anchoredCaseId,
      similarity_score: similarityScore,
      notes,
    },
  });
};

export const getOverview = async (caseId = 'case_009') => api.get(`/overview/${caseId}`);

export const getCaseTimeline = async (caseId = 'case_009') => api.get(`/cases/${caseId}/timeline`);

export const getCaseGeospatial = async (caseId = 'case_009') => api.get(`/cases/${caseId}/geospatial`);

export const getCaseLedger = async (caseId = 'case_009') => api.get(`/cases/${caseId}/ledger`);

export const issueBOLO = async (caseId, target = 'Highway Patrol & ANPR Gantries') =>
  api.post('/alerts/bolo', { case_id: caseId, target });

export const issueSeizureWarrant = async (caseId) =>
  api.post('/alerts/seizure', { case_id: caseId });

export const getNotifications = async () => api.get('/notifications');

export const compileDossier = async (caseId, offenses = ['rico', 'wire', 'laundering']) => {
  return api.post('/dossier/compile', {
    case_id: caseId,
    offenses,
  });
};

export const getDossierDownloadUrl = (caseId, offenses = ['rico', 'wire', 'laundering'], format = 'pdf') => {
  return `/api/dossier/${caseId}/download?offenses=${encodeURIComponent(offenses.join(','))}&format=${format}`;
};

export const getDossierArchiveUrl = (caseId, offenses = ['rico', 'wire', 'laundering']) => {
  return `/api/dossier/${caseId}/archive?offenses=${encodeURIComponent(offenses.join(','))}`;
};

export default api;
