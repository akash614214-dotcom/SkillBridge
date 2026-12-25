/**
 * Skillbridge API Client
 */
const API_BASE_URL = window.SKILLBRIDGE_API_URL || 'https://skillbridge-1j2f.onrender.com/api';

// Wake up / start backend server as soon as the website opens
fetch(`${API_BASE_URL}/health`, { method: 'GET' }).catch(() => {});

const FALLBACK_REVIEWS = [
  {
    courseTitle: 'Data Analytics',
    studentName: 'Maneesha Sharma',
    studentRole: 'BCA Student (Batch 6)',
    rating: 5,
    comment:
      'Thank you Darshan Sir for providing such a valuable learning experience. I would definitely recommend this program to others who want to build a career in Data Analytics.',
  },
  {
    courseTitle: 'SQL, Excel & Power BI',
    studentName: 'Krishn Gopal',
    studentRole: 'BCA Student',
    rating: 5,
    comment:
      'Thank you Darshan Sir and Skill Bridge for such a valuable learning experience. Darshan Sir explained concepts in a simple, practical, and easy-to-understand way. His guidance and support helped me improve my skills in SQL, Excel, Power BI, and Data Analytics.',
  },
  {
    courseTitle: 'Advanced Excel, SQL, Power BI & Python',
    studentName: 'Chirayu Khandelwal',
    studentRole: 'MBA Student',
    rating: 5,
    comment:
      'Great learning experience at Skill Bridge under the guidance of Darshan Sharma Sir. The training was very practical and helped me improve my skills in Advanced Excel, SQL, Power BI and Python. Doubt-solving sessions and practical approach boosted my confidence for my MBA and future career.',
  },
  {
    courseTitle: 'Excel, SQL & Data Analysis',
    studentName: 'Krishna Kumar Gautam',
    studentRole: 'BCA Student',
    rating: 5,
    comment:
      'Dear Darshan Sir, Thank you for making Data Analytics easy and interesting to learn. Your simple explanations, practical examples, and step-by-step teaching have helped me improve my skills in Excel, SQL, and Data Analysis. Your guidance, patience, and support have boosted my confidence. Grateful to learn from you, Sir!',
  },
];

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'API request failed');
  }
  return payload;
}

window.SkillbridgeAPI = {
  API_BASE_URL,
  FALLBACK_REVIEWS,
  async fetchCourses(params = {}) {
    try {
      const qs = new URLSearchParams(params).toString();
      const res = await apiRequest(`/courses${qs ? `?${qs}` : ''}`);
      return res.data || [];
    } catch {
      return [];
    }
  },
  async fetchCourseBySlug(slug) {
    try {
      const res = await apiRequest(`/courses/${encodeURIComponent(slug)}`);
      return res.data || null;
    } catch {
      return null;
    }
  },
  async fetchReviews() {
    try {
      const res = await apiRequest('/reviews');
      return res.data;
    } catch {
      return FALLBACK_REVIEWS;
    }
  },
  submitReview: (data) => apiRequest('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  submitEnquiry: (data) => apiRequest('/enquiries', { method: 'POST', body: JSON.stringify(data) }),
  submitCallback: (data) => apiRequest('/callbacks', { method: 'POST', body: JSON.stringify(data) }),
  submitEnrollment: (data) => apiRequest('/enrollments', { method: 'POST', body: JSON.stringify(data) }),
  validateCoupon: (code) => apiRequest('/coupons/validate', { method: 'POST', body: JSON.stringify({ code }) }),
};
