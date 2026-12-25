/**
 * Skillbridge Landing Page Logic (index.html)
 */
document.addEventListener('DOMContentLoaded', async () => {
  window.SkillbridgeWishlist.initWishlistUI();

  // Mobile Menu Toggle & Dynamic Active Nav Link (Scroll-Spy)
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (navLinks) {
    const navAnchors = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
    const navSections = navAnchors
      .map((anchor) => {
        const id = anchor.getAttribute('href').slice(1);
        return { anchor, section: document.getElementById(id) };
      })
      .filter((item) => item.section);

    const setActiveNav = (targetAnchor) => {
      navAnchors.forEach((a) => a.classList.toggle('active', a === targetAnchor));
    };

    const updateActiveNavOnScroll = () => {
      const scrollPos = window.scrollY + 130;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10;

      if (atBottom && navSections.length > 0) {
        setActiveNav(navSections[navSections.length - 1].anchor);
        return;
      }

      let current = navSections[0]?.anchor || null;
      for (const { anchor, section } of navSections) {
        if (section.offsetTop <= scrollPos) {
          current = anchor;
        }
      }
      if (current) setActiveNav(current);
    };

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          updateActiveNavOnScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    });

    navAnchors.forEach((link) => {
      link.addEventListener('click', () => {
        setActiveNav(link);
        navLinks.classList.remove('mobile-open');
      });
    });

    updateActiveNavOnScroll();
  }

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });
  }

  // Nav Search Icon Focus
  const navSearchBtn = document.getElementById('navSearchBtn');
  const courseSearchInput = document.getElementById('courseSearchInput');
  if (navSearchBtn && courseSearchInput) {
    navSearchBtn.addEventListener('click', () => {
      document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => courseSearchInput.focus(), 350);
    });
  }

  // State for courses
  let allCourses = await window.SkillbridgeAPI.fetchCourses();
  let activeCategory = 'All';
  let activeLevel = 'All';
  let searchTerm = '';

  const coursesGrid = document.getElementById('coursesGrid');
  const filterPills = document.querySelectorAll('.filter-pill');
  const levelSelect = document.getElementById('levelFilter');
  const enquiryCourseSelect = document.getElementById('enquiryCourse');
  const navCbCourseSelect = document.getElementById('navCbCourse');

  // Populate Enquiry & Callback course dropdowns
  if (allCourses.length) {
    allCourses.forEach((c) => {
      if (enquiryCourseSelect) {
        const opt = document.createElement('option');
        opt.value = c.title;
        opt.textContent = c.title;
        enquiryCourseSelect.appendChild(opt);
      }
      if (navCbCourseSelect) {
        const opt2 = document.createElement('option');
        opt2.value = c.title;
        opt2.textContent = c.title;
        navCbCourseSelect.appendChild(opt2);
      }
    });
  }

  function renderCourses() {
    if (!coursesGrid) return;
    const filtered = allCourses.filter((c) => {
      const catOk = activeCategory === 'All' || c.category === activeCategory;
      const lvlOk = activeLevel === 'All' || c.level === activeLevel;
      const q = searchTerm.trim().toLowerCase();
      const searchOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.shortDescription.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return catOk && lvlOk && searchOk;
    });

    if (filtered.length === 0) {
      coursesGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background: var(--bg-page); border-radius: var(--radius-md); border: 1px solid var(--border-light);">
          <h3 style="color:var(--navy); margin-bottom:8px;">No matching courses found</h3>
          <p style="color:var(--text-muted);">Try clearing your search or selecting a different category.</p>
        </div>
      `;
      return;
    }

    coursesGrid.innerHTML = filtered
      .map((course) => {
        const saved = window.SkillbridgeWishlist.isWishlisted(course.slug);
        const courseUrl = `course.html?slug=${encodeURIComponent(course.slug)}`;
        return `
        <article class="course-card" data-course-url="${courseUrl}">
          <div class="course-card-banner">
            <div class="course-badges">
              <span class="badge-cat">${course.category}</span>
              <span class="badge-level">${course.level}</span>
            </div>
            <button class="wishlist-btn ${saved ? 'saved' : ''}" data-wishlist-slug="${course.slug}" title="${saved ? 'Remove from Wishlist' : 'Add to Wishlist'}" aria-label="Wishlist">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>
          </div>
          <div class="course-card-body">
            <h3 class="course-card-title">${course.title}</h3>
            <p class="course-card-desc">${course.shortDescription}</p>
            <div class="course-meta">
              <span>${course.duration} • ${course.format || 'Live + Recorded'}</span>
              <span class="course-rating">★ ${course.rating || 4.9}</span>
            </div>
            <div class="course-card-footer">
              <div class="price-group">
                <span class="price-current">₹${Number(course.price).toLocaleString('en-IN')}</span>
                <span class="price-old">₹${Number(course.originalPrice).toLocaleString('en-IN')}</span>
              </div>
              <a href="${courseUrl}" class="btn btn-primary btn-sm">View Details →</a>
            </div>
          </div>
        </article>
      `;
      })
      .join('');

    coursesGrid.querySelectorAll('[data-wishlist-slug]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slug = btn.getAttribute('data-wishlist-slug');
        const courseObj = allCourses.find((c) => c.slug === slug);
        if (courseObj) {
          window.SkillbridgeWishlist.toggleWishlist(courseObj);
          renderCourses();
        }
      });
    });

    coursesGrid.querySelectorAll('.course-card[data-course-url]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        window.location.href = card.getAttribute('data-course-url');
      });
    });
  }

  renderCourses();
  document.addEventListener('skillbridge:wishlistChanged', renderCourses);

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.getAttribute('data-category');
      renderCourses();
    });
  });

  if (levelSelect) {
    levelSelect.addEventListener('change', (e) => {
      activeLevel = e.target.value;
      renderCourses();
    });
  }

  if (courseSearchInput) {
    courseSearchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      renderCourses();
    });
  }

  // Reviews Section
  const reviewsGrid = document.getElementById('reviewsGrid');
  let allReviewsCache = [];

  function renderReviews() {
    if (!reviewsGrid) return;
    reviewsGrid.innerHTML = allReviewsCache
      .map((rev) => {
        const initials = rev.studentName
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        const stars = '★'.repeat(rev.rating || 5) + '☆'.repeat(5 - (rev.rating || 5));
        return `
          <div class="review-card">
            <div class="review-card-top">
              <div class="review-author-info">
                <div class="review-avatar">${initials}</div>
                <div>
                  <div class="review-author-name">${rev.studentName}</div>
                  <div class="review-author-role">${rev.courseTitle || rev.studentRole || 'Skillbridge'}</div>
                </div>
              </div>
              <span class="verified-student-pill">✓ Verified Student</span>
            </div>
            <div class="review-stars">${stars}</div>
            <p class="review-text">${rev.comment}</p>
          </div>
        `;
      })
      .join('');
  }

  async function loadReviews() {
    if (!reviewsGrid) return;
    allReviewsCache = await window.SkillbridgeAPI.fetchReviews();
    renderReviews();
  }
  loadReviews();

  // Inline Share Your Feedback Form
  const reviewForm = document.getElementById('reviewForm');
  const reviewFeedback = document.getElementById('reviewFeedback');

  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      reviewFeedback.textContent = 'Submitting...';
      reviewFeedback.className = 'form-feedback';
      const payload = {
        studentName: document.getElementById('revName').value,
        courseTitle: document.getElementById('revCourse').value,
        rating: document.getElementById('revRating').value,
        comment: document.getElementById('revComment').value,
      };
      try {
        const res = await window.SkillbridgeAPI.submitReview(payload);
        reviewFeedback.textContent = res?.message || 'Your review is under verification.';
        reviewFeedback.className = 'form-feedback success';
        reviewForm.reset();
      } catch (err) {
        reviewFeedback.textContent = err.message || 'Could not save review right now.';
        reviewFeedback.className = 'form-feedback error';
      }
    });
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // Enquiry / Contact Form
  const enquiryForm = document.getElementById('enquiryForm');
  const enquiryFeedback = document.getElementById('enquiryFeedback');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      enquiryFeedback.textContent = 'Sending enquiry...';
      enquiryFeedback.className = 'form-feedback';

      const phoneInput = document.getElementById('enqPhone');
      const payload = {
        name: document.getElementById('enqName').value,
        email: document.getElementById('enqEmail').value,
        phone: phoneInput ? phoneInput.value : '',
        courseInterest: document.getElementById('enquiryCourse').value,
        message: document.getElementById('enqMessage').value,
      };

      try {
        const res = await window.SkillbridgeAPI.submitEnquiry(payload);
        enquiryFeedback.textContent = res.message || 'Enquiry submitted successfully!';
        enquiryFeedback.className = 'form-feedback success';
        enquiryForm.reset();
      } catch (err) {
        enquiryFeedback.textContent = err.message || 'Unable to send enquiry. Please make sure the backend server is running.';
        enquiryFeedback.className = 'form-feedback error';
      }
    });
  }

  // Navbar Request Callback Modal
  const navCallbackModal = document.getElementById('navCallbackModalBackdrop');
  const openNavCallbackBtn = document.getElementById('openNavCallbackBtn');
  const closeNavCallbackBtn = document.getElementById('closeNavCallbackModalBtn');
  const navCallbackForm = document.getElementById('navCallbackForm');
  const navCallbackFeedback = document.getElementById('navCallbackFeedback');

  if (openNavCallbackBtn && navCallbackModal) {
    openNavCallbackBtn.addEventListener('click', () => navCallbackModal.classList.add('open'));
    closeNavCallbackBtn?.addEventListener('click', () => navCallbackModal.classList.remove('open'));
    navCallbackModal.addEventListener('click', (e) => {
      if (e.target === navCallbackModal) navCallbackModal.classList.remove('open');
    });
  }

  if (navCallbackForm) {
    navCallbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      navCallbackFeedback.textContent = 'Submitting request...';
      navCallbackFeedback.className = 'form-feedback';
      try {
        const res = await window.SkillbridgeAPI.submitCallback({
          name: document.getElementById('navCbName').value.trim(),
          mobileNo: document.getElementById('navCbMobile').value.trim(),
          courseTitle: document.getElementById('navCbCourse').value,
        });
        navCallbackFeedback.textContent = res.message || 'Callback request saved!';
        navCallbackFeedback.className = 'form-feedback success';
        navCallbackForm.reset();
        setTimeout(() => navCallbackModal.classList.remove('open'), 1300);
      } catch (err) {
        navCallbackFeedback.textContent = err.message || 'Unable to save callback request.';
        navCallbackFeedback.className = 'form-feedback error';
      }
    });
  }

  // Hidden double-click trigger on footer "Upskill for AI Era" to open Admin Panel
  const adminSecretTrigger = document.getElementById('adminSecretTrigger');
  if (adminSecretTrigger) {
    adminSecretTrigger.addEventListener('dblclick', () => {
      window.location.href = '../admin/index.html';
    });
  }
});
