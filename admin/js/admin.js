/**
 * SkillBridge Admin Panel Logic
 */
const API_BASE_URL = 'https://skillbridge-1j2f.onrender.com/api';
const ADMIN_TOKEN_KEY = 'sb_admin_token';

function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

function setAdminToken(token) {
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

function showAuthGate(message = '') {
  const gate = document.getElementById('adminAuthGate');
  const layout = document.getElementById('adminLayout');
  const errEl = document.getElementById('adminLoginError');
  if (gate) gate.style.display = 'flex';
  if (layout) layout.style.display = 'none';
  if (errEl) errEl.textContent = message;
}

function unlockAdminLayout() {
  const gate = document.getElementById('adminAuthGate');
  const layout = document.getElementById('adminLayout');
  if (gate) gate.style.display = 'none';
  if (layout) layout.style.display = 'flex';
}

const state = {
  enrollments: [],
  courses: [],
  coupons: [],
  callbacks: [],
  enquiries: [],
  reviews: [],
  editingCourseId: null,
  editingReviewId: null,
};

const TAB_TITLES = {
  overview: 'Dashboard Overview',
  enrollments: 'Enrollments & QR Payment Verifications',
  courses: 'Courses Catalog & Listing',
  coupons: 'Coupon Code Manager',
  callbacks: 'Callback Requests',
  enquiries: 'Contact Enquiries',
  reviews: 'Student Reviews',
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(dateVal) {
  if (!dateVal) return '—';
  const d = new Date(dateVal);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatVerificationLabel(status) {
  if (status === 'verified') return 'Verified';
  if (status === 'rejected') return 'Rejected';
  return 'Under Verification';
}

async function fetchJSON(endpoint, options = {}) {
  const token = getAdminToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const data = await res.json();
  if (res.status === 401 && endpoint !== '/admin/login') {
    setAdminToken('');
    showAuthGate('Session expired. Please verify again.');
    throw new Error(data.message || 'Authentication required.');
  }
  if (!res.ok) throw new Error(data.message || 'API request failed');
  return data;
}

function switchTab(tabName) {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
  const pageTitle = document.getElementById('pageTitle');
  if (pageTitle) pageTitle.textContent = TAB_TITLES[tabName] || 'Admin Panel';
  document.getElementById('adminSidebar')?.classList.remove('open');
}

function renderOverview() {
  const pendingCount = state.enrollments.filter((e) => e.verificationStatus === 'under_verification').length;
  const pendingCallbacksCount = state.callbacks.filter((cb) => cb.status !== 'success').length;
  const pendingEnquiriesCount = state.enquiries.filter((enq) => enq.status !== 'success').length;
  const totalPendingLeads = pendingCallbacksCount + pendingEnquiriesCount;

  document.getElementById('kpiEnrollments').textContent = state.enrollments.length;
  document.getElementById('kpiPending').textContent = pendingCount;
  document.getElementById('pendingBadge').textContent = pendingCount;
  document.getElementById('kpiCourses').textContent = state.courses.length;
  document.getElementById('kpiLeads').textContent = totalPendingLeads;

  const breakdown = document.getElementById('kpiLeadsBreakdown');
  if (breakdown) {
    breakdown.textContent = `${pendingCallbacksCount} Pending Callbacks • ${pendingEnquiriesCount} Pending Enquiries`;
  }

  const leadsCard = document.getElementById('kpiLeadsCard');
  if (leadsCard) {
    leadsCard.dataset.jumpTab =
      pendingCallbacksCount === 0 && pendingEnquiriesCount > 0 ? 'enquiries' : 'callbacks';
  }

  const tbody = document.getElementById('overviewEnrollmentsBody');
  const recent = state.enrollments.slice(0, 6);
  if (!recent.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">No enrollments yet.</td></tr>';
    return;
  }

  tbody.innerHTML = recent
    .map(
      (e) => `
      <tr>
        <td>
          <strong>${escapeHtml(e.studentName)}</strong>
          <div class="sub-text">${escapeHtml(e.studentPhone)}</div>
        </td>
        <td>${escapeHtml(e.courseTitle)}</td>
        <td><strong>₹${Number(e.amount || 0).toLocaleString('en-IN')}</strong></td>
        <td><code>${escapeHtml(e.transactionId)}</code></td>
        <td><span class="status-badge status-${escapeHtml(e.verificationStatus)}">${formatVerificationLabel(e.verificationStatus)}</span></td>
      </tr>
    `
    )
    .join('');
}

function renderEnrollments() {
  const tbody = document.getElementById('enrollmentsBody');
  const searchVal = (document.getElementById('enrollmentSearch')?.value || '').trim().toLowerCase();
  const statusVal = document.getElementById('verificationFilter')?.value || 'all';

  const filtered = state.enrollments.filter((e) => {
    const statusOk = statusVal === 'all' || e.verificationStatus === statusVal;
    const text = `${e.studentName} ${e.studentPhone} ${e.studentEmail} ${e.transactionId} ${e.courseTitle}`.toLowerCase();
    const searchOk = !searchVal || text.includes(searchVal);
    return statusOk && searchOk;
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No matching enrollments found.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (e) => `
      <tr>
        <td>
          <strong>${escapeHtml(e.studentName)}</strong> (${escapeHtml(e.gender)})
          <div class="sub-text">${escapeHtml(e.studentPhone)}</div>
          <div class="sub-text">${escapeHtml(e.studentEmail)}</div>
        </td>
        <td>
          <strong>${escapeHtml(e.collegeName)}</strong>
          <div class="sub-text">${escapeHtml(e.degree)} • ${escapeHtml(e.currentYear)}</div>
        </td>
        <td>
          <strong>${escapeHtml(e.courseTitle)}</strong>
          ${e.couponCode ? `<div class="sub-text">Coupon: <strong>${escapeHtml(e.couponCode)}</strong> (-₹${Number(e.discountAmount || 0).toLocaleString('en-IN')})</div>` : ''}
        </td>
        <td><strong>₹${Number(e.amount || 0).toLocaleString('en-IN')}</strong></td>
        <td>
          <code>${escapeHtml(e.transactionId)}</code>
          <div class="sub-text"><span class="status-badge status-${escapeHtml(e.paymentStatus)}">${escapeHtml(e.paymentStatus)}</span></div>
        </td>
        <td>
          <span class="status-badge status-${escapeHtml(e.verificationStatus)}">${formatVerificationLabel(e.verificationStatus)}</span>
        </td>
        <td>
          <div class="action-btns">
            <button type="button" class="btn-verify" data-verify-id="${e._id}" data-status="verified">Verify</button>
            <button type="button" class="btn-reject" data-verify-id="${e._id}" data-status="rejected">Reject</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-verify-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.verifyId;
      const verificationStatus = btn.dataset.status;
      btn.disabled = true;
      try {
        await fetchJSON(`/enrollments/${id}/verify`, {
          method: 'PATCH',
          body: JSON.stringify({ verificationStatus }),
        });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not update status.');
        btn.disabled = false;
      }
    });
  });
}

function renderCourses() {
  const tbody = document.getElementById('coursesBody');
  if (!state.courses.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No courses found.</td></tr>';
    return;
  }
  tbody.innerHTML = state.courses
    .map(
      (c) => `
      <tr>
        <td>
          <strong>${escapeHtml(c.title)}</strong>
          <div class="sub-text">${escapeHtml(c.shortDescription || '')}</div>
        </td>
        <td>${escapeHtml(c.category)}</td>
        <td>${escapeHtml(c.duration)}</td>
        <td><strong>₹${Number(c.price || 0).toLocaleString('en-IN')}</strong></td>
        <td>★ ${escapeHtml(c.rating || 4.9)}</td>
        <td>
          <span class="status-badge ${c.isPublished !== false ? 'status-verified' : 'status-under_verification'}">
            ${c.isPublished !== false ? 'Published' : 'Draft'}
          </span>
        </td>
        <td>
          <div class="action-btns">
            <button type="button" class="btn-toggle" data-edit-course="${c._id}">Edit</button>
            <button type="button" class="btn-reject" data-del-course="${c._id}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-edit-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const course = state.courses.find((c) => c._id === btn.dataset.editCourse);
      if (!course) return;
      state.editingCourseId = course._id;
      document.getElementById('crsTitle').value = course.title || '';
      document.getElementById('crsCategory').value = course.category || 'Data Analytics';
      document.getElementById('crsLevel').value = course.level || 'Beginner';
      document.getElementById('crsDuration').value = course.duration || '';
      document.getElementById('crsFormat').value = course.format || 'Live + Recorded';
      document.getElementById('crsTrainer').value = course.trainerName || 'Darshan Sharma';
      document.getElementById('crsPrice').value = course.price ?? '';
      document.getElementById('crsOriginalPrice').value = course.originalPrice ?? '';
      document.getElementById('crsRating').value = course.rating ?? 4.9;
      document.getElementById('crsShortDesc').value = course.shortDescription || '';
      document.getElementById('crsFullDesc').value = course.fullDescription || '';
      document.getElementById('crsHighlights').value = (course.highlights || []).join(', ');

      document.getElementById('courseFormHeading').textContent = 'Edit Listed Course';
      document.getElementById('publishCourseBtn').textContent = 'Update & Publish';
      document.getElementById('cancelCourseEditBtn').style.display = 'inline-block';
      document.getElementById('createCourseForm').style.display = 'block';
      document.getElementById('toggleCourseFormBtn').textContent = 'Hide Form';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  tbody.querySelectorAll('[data-del-course]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this course?')) return;
      try {
        await fetchJSON(`/courses/${btn.dataset.delCourse}`, { method: 'DELETE' });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not delete course.');
      }
    });
  });
}

function renderCoupons() {
  const tbody = document.getElementById('couponsBody');
  if (!tbody) return;
  if (!state.coupons.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">No coupons created yet.</td></tr>';
    return;
  }
  tbody.innerHTML = state.coupons
    .map((cpn) => {
      const discountLabel =
        cpn.discountType === 'percent'
          ? `${cpn.discountValue}% OFF`
          : `₹${Number(cpn.discountValue).toLocaleString('en-IN')} OFF`;
      return `
      <tr>
        <td><strong><code>${escapeHtml(cpn.code)}</code></strong></td>
        <td><strong>${discountLabel}</strong></td>
        <td>
          <span class="status-badge ${cpn.isActive ? 'status-verified' : 'status-rejected'}">
            ${cpn.isActive ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td>${formatDate(cpn.createdAt)}</td>
        <td>
          <div class="action-btns">
            <button type="button" class="btn-toggle" data-toggle-coupon="${cpn._id}">
              ${cpn.isActive ? 'Disable' : 'Enable'}
            </button>
            <button type="button" class="btn-reject" data-del-coupon="${cpn._id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
    })
    .join('');

  tbody.querySelectorAll('[data-toggle-coupon]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await fetchJSON(`/coupons/${btn.dataset.toggleCoupon}`, { method: 'PATCH', body: JSON.stringify({}) });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not toggle coupon.');
      }
    });
  });

  tbody.querySelectorAll('[data-del-coupon]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this coupon?')) return;
      try {
        await fetchJSON(`/coupons/${btn.dataset.delCoupon}`, { method: 'DELETE' });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not delete coupon.');
      }
    });
  });
}

function renderCallbacks() {
  const pendingBody = document.getElementById('callbacksBody');
  const successBody = document.getElementById('callbacksSuccessBody');

  const pendingCallbacks = state.callbacks.filter((cb) => cb.status !== 'success');
  const successCallbacks = state.callbacks.filter((cb) => cb.status === 'success');

  if (!pendingCallbacks.length) {
    pendingBody.innerHTML = '<tr><td colspan="6" class="empty-cell">No pending callback requests.</td></tr>';
  } else {
    pendingBody.innerHTML = pendingCallbacks
      .map((cb) => `
      <tr>
        <td><strong>${escapeHtml(cb.name)}</strong></td>
        <td>${escapeHtml(cb.mobileNo)}</td>
        <td>${escapeHtml(cb.courseTitle)}</td>
        <td>${formatDate(cb.createdAt)}</td>
        <td><span class="status-badge status-pending">Pending</span></td>
        <td>
          <div class="action-btns">
            <button type="button" class="btn-verify" data-cb-id="${cb._id}">Success</button>
          </div>
        </td>
      </tr>
    `)
      .join('');

    pendingBody.querySelectorAll('[data-cb-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        try {
          await fetchJSON(`/callbacks/${btn.dataset.cbId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'success' }),
          });
          await loadAllData();
        } catch (err) {
          alert(err.message || 'Could not update callback status.');
          btn.disabled = false;
        }
      });
    });
  }

  if (successBody) {
    if (!successCallbacks.length) {
      successBody.innerHTML = '<tr><td colspan="5" class="empty-cell">No completed callback requests yet.</td></tr>';
    } else {
      successBody.innerHTML = successCallbacks
        .map((cb) => `
        <tr>
          <td><strong>${escapeHtml(cb.name)}</strong></td>
          <td>${escapeHtml(cb.mobileNo)}</td>
          <td>${escapeHtml(cb.courseTitle)}</td>
          <td>${formatDate(cb.createdAt)}</td>
          <td><span class="status-badge status-success">Success</span></td>
        </tr>
      `)
        .join('');
    }
  }
}

function renderEnquiries() {
  const pendingBody = document.getElementById('enquiriesBody');
  const successBody = document.getElementById('enquiriesSuccessBody');

  const pendingEnquiries = state.enquiries.filter((enq) => enq.status !== 'success');
  const successEnquiries = state.enquiries.filter((enq) => enq.status === 'success');

  if (!pendingEnquiries.length) {
    pendingBody.innerHTML = '<tr><td colspan="7" class="empty-cell">No pending enquiries.</td></tr>';
  } else {
    pendingBody.innerHTML = pendingEnquiries
      .map((enq) => `
      <tr>
        <td><strong>${escapeHtml(enq.name)}</strong></td>
        <td>${escapeHtml(enq.email)}</td>
        <td>${escapeHtml(enq.courseInterest || 'General')}</td>
        <td>${escapeHtml(enq.message)}</td>
        <td>${formatDate(enq.createdAt)}</td>
        <td><span class="status-badge status-pending">Pending</span></td>
        <td>
          <div class="action-btns">
            <button type="button" class="btn-verify" data-enq-id="${enq._id}">Success</button>
          </div>
        </td>
      </tr>
    `)
      .join('');

    pendingBody.querySelectorAll('[data-enq-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        try {
          await fetchJSON(`/enquiries/${btn.dataset.enqId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'success' }),
          });
          await loadAllData();
        } catch (err) {
          alert(err.message || 'Could not update enquiry status.');
          btn.disabled = false;
        }
      });
    });
  }

  if (successBody) {
    if (!successEnquiries.length) {
      successBody.innerHTML = '<tr><td colspan="6" class="empty-cell">No completed enquiries yet.</td></tr>';
    } else {
      successBody.innerHTML = successEnquiries
        .map((enq) => `
        <tr>
          <td><strong>${escapeHtml(enq.name)}</strong></td>
          <td>${escapeHtml(enq.email)}</td>
          <td>${escapeHtml(enq.courseInterest || 'General')}</td>
          <td>${escapeHtml(enq.message)}</td>
          <td>${formatDate(enq.createdAt)}</td>
          <td><span class="status-badge status-success">Success</span></td>
        </tr>
      `)
        .join('');
    }
  }
}

function renderReviewRow(rev, isPending) {
  return `
    <tr>
      <td><strong>${escapeHtml(rev.studentName)}</strong></td>
      <td>${escapeHtml(rev.studentRole || 'Student')}</td>
      <td>${escapeHtml(rev.courseTitle || 'SkillBridge')}</td>
      <td>★ ${escapeHtml(rev.rating)}</td>
      <td>${escapeHtml(rev.comment)}</td>
      <td>
        <span class="status-badge ${isPending ? 'status-under_verification' : 'status-verified'}">
          ${isPending ? 'Under Verification' : 'Verified'}
        </span>
      </td>
      <td>
        <div class="action-btns">
          ${isPending ? `<button type="button" class="btn-verify" data-verify-review="${rev._id}">Verify</button>` : ''}
          <button type="button" class="btn-toggle" data-edit-review="${rev._id}">Edit</button>
          <button type="button" class="btn-reject" data-del-review="${rev._id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function bindReviewTableActions(container) {
  if (!container) return;

  container.querySelectorAll('[data-verify-review]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await fetchJSON(`/reviews/${btn.dataset.verifyReview}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'verified' }),
        });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not verify review.');
        btn.disabled = false;
      }
    });
  });

  container.querySelectorAll('[data-edit-review]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rev = state.reviews.find((r) => r._id === btn.dataset.editReview);
      if (!rev) return;
      state.editingReviewId = rev._id;
      document.getElementById('admRevName').value = rev.studentName || '';
      document.getElementById('admRevRole').value = rev.studentRole || '';
      document.getElementById('admRevRating').value = String(rev.rating || 5);
      document.getElementById('admRevCourse').value = rev.courseTitle || '';
      document.getElementById('admRevComment').value = rev.comment || '';

      document.getElementById('reviewFormHeading').textContent = 'Edit Student Review';
      document.getElementById('saveReviewBtn').textContent = 'Update Review';
      document.getElementById('cancelReviewEditBtn').style.display = 'inline-block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  container.querySelectorAll('[data-del-review]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this review?')) return;
      try {
        await fetchJSON(`/reviews/${btn.dataset.delReview}`, { method: 'DELETE' });
        await loadAllData();
      } catch (err) {
        alert(err.message || 'Could not delete review.');
      }
    });
  });
}

function renderReviews() {
  const pendingBody = document.getElementById('reviewsPendingBody');
  const verifiedBody = document.getElementById('reviewsBody');

  const pendingReviews = state.reviews.filter((r) => r.status === 'under_verification');
  const verifiedReviews = state.reviews.filter((r) => r.status !== 'under_verification');

  if (pendingBody) {
    if (!pendingReviews.length) {
      pendingBody.innerHTML = '<tr><td colspan="7" class="empty-cell">No reviews pending verification.</td></tr>';
    } else {
      pendingBody.innerHTML = pendingReviews.map((rev) => renderReviewRow(rev, true)).join('');
      bindReviewTableActions(pendingBody);
    }
  }

  if (verifiedBody) {
    if (!verifiedReviews.length) {
      verifiedBody.innerHTML = '<tr><td colspan="7" class="empty-cell">No verified reviews yet.</td></tr>';
    } else {
      verifiedBody.innerHTML = verifiedReviews.map((rev) => renderReviewRow(rev, false)).join('');
      bindReviewTableActions(verifiedBody);
    }
  }
}

async function loadAllData() {
  const statusPill = document.getElementById('apiStatusPill');
  try {
    const [enrRes, crsRes, cpnRes, cbRes, enqRes, revRes] = await Promise.all([
      fetchJSON('/enrollments'),
      fetchJSON('/courses?all=true'),
      fetchJSON('/coupons'),
      fetchJSON('/callbacks'),
      fetchJSON('/enquiries'),
      fetchJSON('/reviews?all=true'),
    ]);

    state.enrollments = enrRes.data || [];
    state.courses = crsRes.data || [];
    state.coupons = cpnRes.data || [];
    state.callbacks = cbRes.data || [];
    state.enquiries = enqRes.data || [];
    state.reviews = revRes.data || [];

    if (statusPill) {
      statusPill.textContent = 'Backend Connected';
      statusPill.className = 'api-status-pill online';
    }
  } catch {
    if (statusPill) {
      statusPill.textContent = 'Backend Offline / Waking Up...';
      statusPill.className = 'api-status-pill offline';
    }
  }

  renderOverview();
  renderEnrollments();
  renderCourses();
  renderCoupons();
  renderCallbacks();
  renderEnquiries();
  renderReviews();
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.jumpTab;
      if (targetTab === 'enrollments') {
        const filterSelect = document.getElementById('verificationFilter');
        if (filterSelect) {
          filterSelect.value = btn.dataset.filterStatus || 'all';
          renderEnrollments();
        }
      }
      switchTab(targetTab);
    });
  });

  document.getElementById('mobileSidebarBtn')?.addEventListener('click', () => {
    document.getElementById('adminSidebar')?.classList.toggle('open');
  });

  document.getElementById('refreshAllBtn')?.addEventListener('click', loadAllData);
  document.getElementById('enrollmentSearch')?.addEventListener('input', renderEnrollments);
  document.getElementById('verificationFilter')?.addEventListener('change', renderEnrollments);

  const createCourseForm = document.getElementById('createCourseForm');
  const toggleCourseFormBtn = document.getElementById('toggleCourseFormBtn');
  toggleCourseFormBtn?.addEventListener('click', () => {
    const isHidden = createCourseForm.style.display === 'none';
    createCourseForm.style.display = isHidden ? 'block' : 'none';
    toggleCourseFormBtn.textContent = isHidden ? 'Hide Form' : 'Show Form';
  });

  function resetCourseForm() {
    state.editingCourseId = null;
    createCourseForm.reset();
    document.getElementById('crsFormat').value = 'Live + Recorded';
    document.getElementById('crsTrainer').value = 'Darshan Sharma';
    document.getElementById('crsRating').value = '4.9';
    document.getElementById('courseFormHeading').textContent = '+ List a New Course';
    document.getElementById('publishCourseBtn').textContent = '+ List Course';
    document.getElementById('cancelCourseEditBtn').style.display = 'none';
  }

  async function submitCourse(isPublished) {
    const msg = document.getElementById('courseFormMsg');
    if (!createCourseForm.reportValidity()) return;

    msg.textContent = isPublished ? 'Publishing course...' : 'Saving draft...';
    msg.className = 'form-status-msg';

    const highlightsRaw = document.getElementById('crsHighlights').value.trim();
    const highlights = highlightsRaw ? highlightsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];

    const payload = {
      title: document.getElementById('crsTitle').value.trim(),
      category: document.getElementById('crsCategory').value,
      level: document.getElementById('crsLevel').value,
      duration: document.getElementById('crsDuration').value.trim(),
      format: document.getElementById('crsFormat').value.trim(),
      trainerName: document.getElementById('crsTrainer').value.trim(),
      price: Number(document.getElementById('crsPrice').value),
      originalPrice: Number(document.getElementById('crsOriginalPrice').value || document.getElementById('crsPrice').value),
      rating: Number(document.getElementById('crsRating').value || 4.9),
      shortDescription: document.getElementById('crsShortDesc').value.trim(),
      fullDescription: document.getElementById('crsFullDesc').value,
      highlights,
      isPublished,
    };

    try {
      if (state.editingCourseId) {
        await fetchJSON(`/courses/${state.editingCourseId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        msg.textContent = isPublished ? 'Course updated & published!' : 'Draft updated!';
      } else {
        await fetchJSON('/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        msg.textContent = isPublished ? 'Course listed successfully!' : 'Saved as draft!';
      }
      msg.className = 'form-status-msg success';
      resetCourseForm();
      await loadAllData();
    } catch (err) {
      msg.textContent = err.message || 'Could not save course.';
      msg.className = 'form-status-msg error';
    }
  }

  createCourseForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitCourse(true);
  });

  document.getElementById('saveDraftCourseBtn')?.addEventListener('click', () => {
    submitCourse(false);
  });

  document.getElementById('cancelCourseEditBtn')?.addEventListener('click', () => {
    resetCourseForm();
    document.getElementById('courseFormMsg').textContent = '';
  });

  const adminReviewForm = document.getElementById('adminReviewForm');
  function resetReviewForm() {
    state.editingReviewId = null;
    adminReviewForm.reset();
    document.getElementById('reviewFormHeading').textContent = '+ Write / Edit Student Review';
    document.getElementById('saveReviewBtn').textContent = 'Save Review';
    document.getElementById('cancelReviewEditBtn').style.display = 'none';
  }

  adminReviewForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('reviewFormMsg');
    msg.textContent = 'Saving review...';
    msg.className = 'form-status-msg';

    const payload = {
      studentName: document.getElementById('admRevName').value.trim(),
      studentRole: document.getElementById('admRevRole').value.trim(),
      rating: Number(document.getElementById('admRevRating').value),
      courseTitle: document.getElementById('admRevCourse').value.trim() || 'SkillBridge Program',
      comment: document.getElementById('admRevComment').value.trim(),
    };

    try {
      if (state.editingReviewId) {
        await fetchJSON(`/reviews/${state.editingReviewId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        msg.textContent = 'Review updated!';
      } else {
        await fetchJSON('/reviews', {
          method: 'POST',
          body: JSON.stringify({ ...payload, status: 'verified' }),
        });
        msg.textContent = 'Review added!';
      }
      msg.className = 'form-status-msg success';
      resetReviewForm();
      await loadAllData();
    } catch (err) {
      msg.textContent = err.message || 'Could not save review.';
      msg.className = 'form-status-msg error';
    }
  });

  document.getElementById('cancelReviewEditBtn')?.addEventListener('click', () => {
    resetReviewForm();
    document.getElementById('reviewFormMsg').textContent = '';
  });

  const createCouponForm = document.getElementById('createCouponForm');
  createCouponForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('couponFormMsg');
    msg.textContent = 'Creating coupon...';
    msg.className = 'form-status-msg';

    try {
      await fetchJSON('/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: document.getElementById('cpnCode').value.trim().toUpperCase(),
          discountType: document.getElementById('cpnType').value,
          discountValue: Number(document.getElementById('cpnValue').value),
        }),
      });
      createCouponForm.reset();
      msg.textContent = 'Coupon created!';
      msg.className = 'form-status-msg success';
      await loadAllData();
    } catch (err) {
      msg.textContent = err.message || 'Could not create coupon.';
      msg.className = 'form-status-msg error';
    }
  });

  const adminLoginForm = document.getElementById('adminLoginForm');
  adminLoginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('adminLoginError');
    const submitBtn = document.getElementById('adminLoginSubmitBtn');
    if (errEl) errEl.textContent = '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verifying...';
    }

    try {
      const res = await fetchJSON('/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('adminLoginEmail').value.trim(),
          password: document.getElementById('adminLoginPassword').value,
          secretCode: document.getElementById('adminLoginSecret').value.trim(),
        }),
      });
      setAdminToken(res.token);
      adminLoginForm.reset();
      unlockAdminLayout();
      await loadAllData();
    } catch (err) {
      if (errEl) errEl.textContent = err.message || 'Verification failed.';
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Verify & Unlock Admin';
      }
    }
  });

  document.getElementById('adminLogoutBtn')?.addEventListener('click', () => {
    setAdminToken('');
    showAuthGate('');
  });

  (async function initAdminSession() {
    const token = getAdminToken();
    if (!token) {
      showAuthGate('');
      return;
    }
    try {
      await fetchJSON('/admin/verify');
      unlockAdminLayout();
      await loadAllData();
    } catch {
      setAdminToken('');
      showAuthGate('');
    }
  })();
});
