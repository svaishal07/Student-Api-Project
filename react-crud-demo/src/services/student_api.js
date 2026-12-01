const API_URL = 'http://localhost:3000/api/students';

async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers
    : { 'Content-Type': 'application/json', ...options.headers };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('Cannot connect to the API server at http://localhost:3000.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed (${response.status})`);
  }

  return payload;
}

export const get_students = () => request(API_URL);

export const get_student = (id) => request(`${API_URL}/${id}`);

export const add_student = (student_data) =>
  request(API_URL, {
    method: 'POST',
    body: student_data instanceof FormData ? student_data : JSON.stringify(student_data),
  });

export const update_student = (id, student_data) =>
  request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: student_data instanceof FormData ? student_data : JSON.stringify(student_data),
  });

export const delete_student = (id) =>
  request(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
