import api from './axios';

const cleanParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export async function getAdminStatsApi() {
  const { data } = await api.get('/requests/dashboard/stats');
  return data;
}

export async function getEmployeesApi() {
  const { data } = await api.get('/requests/employees');
  return data;
}

export async function getAllRequestsApi(params) {
  const { data } = await api.get('/requests', { params: cleanParams(params) });
  return data;
}

export async function getMyRequestsApi(params) {
  const { data } = await api.get('/requests/my', { params: cleanParams(params) });
  return data;
}

export async function getMyStatsApi() {
  const { data } = await api.get('/requests/my/stats');
  return data;
}

export async function getRequestByIdApi(id) {
  const { data } = await api.get(`/requests/${id}`);
  return data;
}

export async function createRequestApi(payload) {
  const { data } = await api.post('/requests', payload);
  return data;
}

export async function assignEmployeeApi(requestId, employeeId) {
  const { data } = await api.patch(`/requests/${requestId}/assign`, { employeeId });
  return data;
}

export async function updateRequestStatusApi(requestId, status) {
  const { data } = await api.patch(`/requests/${requestId}/status`, { status });
  return data;
}
