const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const error = new Error((data && data.message) || `Request failed (${res.status})`)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  status: (email) => request(`/auth/status?email=${encodeURIComponent(email)}`),
  me: (token) => request('/auth/me', { token }),

  // Dashboard
  dashboard: (token) => request('/dashboard', { token }),

  // Patients
  listPatients: (token) => request('/patients', { token }),
  createPatient: (token, payload) => request('/patients', { method: 'POST', token, body: payload }),
  updatePatient: (token, id, payload) => request(`/patients/${id}`, { method: 'PUT', token, body: payload }),
  deletePatient: (token, id) => request(`/patients/${id}`, { method: 'DELETE', token }),

  // Appointments
  listAppointments: (token) => request('/appointments', { token }),
  createAppointment: (token, payload) => request('/appointments', { method: 'POST', token, body: payload }),
  updateAppointment: (token, id, payload) => request(`/appointments/${id}`, { method: 'PUT', token, body: payload }),
  updateAppointmentStatus: (token, id, status) => request(`/appointments/${id}/status`, { method: 'PATCH', token, body: { status } }),
  deleteAppointment: (token, id) => request(`/appointments/${id}`, { method: 'DELETE', token }),

  // Prescriptions
  listPrescriptions: (token) => request('/prescriptions', { token }),
  createPrescription: (token, payload) => request('/prescriptions', { method: 'POST', token, body: payload }),
  deletePrescription: (token, id) => request(`/prescriptions/${id}`, { method: 'DELETE', token }),

  // Follow-ups
  listFollowUps: (token) => request('/followups', { token }),
  createFollowUp: (token, payload) => request('/followups', { method: 'POST', token, body: payload }),
  updateFollowUp: (token, id, payload) => request(`/followups/${id}`, { method: 'PUT', token, body: payload }),
  deleteFollowUp: (token, id) => request(`/followups/${id}`, { method: 'DELETE', token }),

  // Inventory
  listInventory: (token) => request('/inventory', { token }),
  createInventoryItem: (token, payload) => request('/inventory', { method: 'POST', token, body: payload }),
  updateInventoryItem: (token, id, payload) => request(`/inventory/${id}`, { method: 'PUT', token, body: payload }),
  deleteInventoryItem: (token, id) => request(`/inventory/${id}`, { method: 'DELETE', token }),

  // Invoices / Billing
  listInvoices: (token) => request('/invoices', { token }),
  createInvoice: (token, payload) => request('/invoices', { method: 'POST', token, body: payload }),
  updateInvoice: (token, id, payload) => request(`/invoices/${id}`, { method: 'PUT', token, body: payload }),
  deleteInvoice: (token, id) => request(`/invoices/${id}`, { method: 'DELETE', token }),

  // Doctor profile
  getDoctorProfile: (token) => request('/doctor-profile', { token }),
  updateDoctorProfile: (token, payload) => request('/doctor-profile', { method: 'PUT', token, body: payload }),
}

export default api
