/**
 * Skillbridge Course Details, Checkout & Course-Exit Callback (course.html)
 */
document.addEventListener('DOMContentLoaded', async () => {
  window.SkillbridgeWishlist.initWishlistUI();

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || 'generative-ai-llm-engineering';
  const course = await window.SkillbridgeAPI.fetchCourseBySlug(slug);

  const detailContainer = document.getElementById('courseDetailContainer');
  if (!course) {
    detailContainer.innerHTML = `
      <div class="container" style="padding: 80px 24px; text-align:center;">
        <h2>Course not found</h2>
        <p style="color:var(--text-muted); margin: 12px 0 24px;">The course you are looking for could not be loaded.</p>
        <a href="index.html#courses" class="btn btn-primary">Browse All Courses</a>
      </div>
    `;
    return;
  }

  document.title = `${course.title} — Skillbridge`;

  let hasEnrolled = false;
  let appliedCoupon = null; // { code, label, discountAmount }

  const COUPONS = {
    SKILL10: { type: 'percent', value: 10, label: '10% OFF' },
    WELCOME15: { type: 'percent', value: 15, label: '15% OFF' },
    BRIDGE20: { type: 'percent', value: 20, label: '20% OFF' },
    DARSHAN25: { type: 'percent', value: 25, label: '25% OFF' },
    AI500: { type: 'flat', value: 500, label: '₹500 OFF' },
  };

  function getPricing() {
    const basePrice = Number(course.price) || 0;
    const origPrice = Number(course.originalPrice) || basePrice;
    let couponDiscount = 0;

    if (appliedCoupon) {
      if (appliedCoupon.type === 'percent') {
        couponDiscount = Math.round((basePrice * appliedCoupon.value) / 100);
      } else {
        couponDiscount = appliedCoupon.value;
      }
      couponDiscount = Math.min(couponDiscount, basePrice);
    }

    const finalPrice = Math.max(0, basePrice - couponDiscount);
    const totalDiscountPct = origPrice > 0 ? Math.round(((origPrice - finalPrice) / origPrice) * 100) : 0;
    return { basePrice, origPrice, couponDiscount, finalPrice, totalDiscountPct };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInlineMarkdown(escapedLine) {
    return escapedLine
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/(^|[\s(])\/([^\s/][^/\n]*?[^\s/]|[^\s/])\/(?=$|[\s.,!?;:)])/g, '$1<em>$2</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function parseTableRow(line) {
    const cleaned = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return cleaned.split('|').map((cell) => cell.trim());
  }

  function isTableSeparator(line) {
    const cells = parseTableRow(line);
    return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
  }

  function formatCourseDescription(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let listType = null;

    const closeList = () => {
      if (listType) {
        html.push(`</${listType}>`);
        listType = null;
      }
    };

    for (let i = 0; i < lines.length; i += 1) {
      const trimmed = lines[i].trim();
      if (!trimmed) {
        closeList();
        continue;
      }

      // Markdown table block (lines starting/containing pipes)
      if (trimmed.includes('|') && (trimmed.startsWith('|') || (i + 1 < lines.length && isTableSeparator(lines[i + 1].trim())))) {
        closeList();
        const tableLines = [];
        while (i < lines.length && lines[i].trim().includes('|')) {
          tableLines.push(lines[i].trim());
          i += 1;
        }
        i -= 1;

        if (tableLines.length >= 2 && isTableSeparator(tableLines[1])) {
          const headers = parseTableRow(tableLines[0]);
          const bodyRows = tableLines.slice(2).map(parseTableRow);
          html.push('<div class="course-desc-table-wrap"><table class="course-desc-table"><thead><tr>');
          headers.forEach((h) => html.push(`<th>${formatInlineMarkdown(escapeHtml(h))}</th>`));
          html.push('</tr></thead><tbody>');
          bodyRows.forEach((row) => {
            html.push('<tr>');
            headers.forEach((_, idx) => {
              html.push(`<td>${formatInlineMarkdown(escapeHtml(row[idx] || ''))}</td>`);
            });
            html.push('</tr>');
          });
          html.push('</tbody></table></div>');
        } else {
          html.push('<div class="course-desc-table-wrap"><table class="course-desc-table"><tbody>');
          tableLines.forEach((rowLine) => {
            const cells = parseTableRow(rowLine);
            html.push('<tr>');
            cells.forEach((c) => html.push(`<td>${formatInlineMarkdown(escapeHtml(c))}</td>`));
            html.push('</tr>');
          });
          html.push('</tbody></table></div>');
        }
        continue;
      }

      if (/^[-*_]{3,}$/.test(trimmed)) {
        closeList();
        html.push('<hr />');
        continue;
      }

      const quoteMatch = trimmed.match(/^>\s*(.+)$/);
      if (quoteMatch) {
        closeList();
        html.push(`<blockquote>${formatInlineMarkdown(escapeHtml(quoteMatch[1]))}</blockquote>`);
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,3})\s*(.+)$/);
      if (headingMatch) {
        closeList();
        const level = headingMatch[1].length;
        const tag = level === 1 ? 'h3' : 'h4';
        html.push(`<${tag}>${formatInlineMarkdown(escapeHtml(headingMatch[2]))}</${tag}>`);
        continue;
      }

      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        if (listType !== 'ul') {
          closeList();
          listType = 'ul';
          html.push('<ul>');
        }
        html.push(`<li>${formatInlineMarkdown(escapeHtml(bulletMatch[1]))}</li>`);
        continue;
      }

      const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (orderedMatch) {
        if (listType !== 'ol') {
          closeList();
          listType = 'ol';
          html.push('<ol>');
        }
        html.push(`<li>${formatInlineMarkdown(escapeHtml(orderedMatch[1]))}</li>`);
        continue;
      }

      closeList();
      html.push(`<p>${formatInlineMarkdown(escapeHtml(trimmed))}</p>`);
    }

    closeList();
    return html.join('');
  }

  function renderDetail() {
    const saved = window.SkillbridgeWishlist.isWishlisted(course.slug);
    const { origPrice, couponDiscount, finalPrice, totalDiscountPct } = getPricing();
    detailContainer.innerHTML = `
      <section class="course-hero-bar">
        <div class="container">
          <button type="button" class="back-link" id="backToCoursesBtn">← Back to Courses</button>
          <div class="course-detail-grid">
            <div>
              <div class="course-badges" style="margin-bottom:14px;">
                <span class="badge-cat">${escapeHtml(course.category)}</span>
                <span class="badge-level">${escapeHtml(course.level)}</span>
                <span class="badge-level">★ ${escapeHtml(course.rating || 4.9)} (${escapeHtml(course.reviewCount || 100)}+ reviews)</span>
              </div>
              <h1 class="section-title" style="text-align:left; margin-bottom:14px;">${escapeHtml(course.title)}</h1>
              <div class="course-meta-top">
                <span>Duration: <strong class="text-blue">${escapeHtml(course.duration)}</strong></span>
                <span>Format: <strong class="text-blue">${escapeHtml(course.format || 'Live + Recorded')}</strong></span>
                <span>Trainer: <strong class="text-blue">${escapeHtml(course.trainerName || 'Darshan Sharma')}</strong></span>
              </div>
              <div class="hero-subtitle course-full-description">${formatCourseDescription(course.fullDescription)}</div>
            </div>

            <aside class="course-price-card">
              <div class="coupon-box">
                <label for="couponCodeInput" class="coupon-question">Have you any coupon code?</label>
                <div class="coupon-input-row">
                  <input
                    type="text"
                    id="couponCodeInput"
                    placeholder="Enter coupon (e.g. SKILL10)"
                    value="${appliedCoupon ? appliedCoupon.code : ''}"
                    ${appliedCoupon ? 'readonly' : ''}
                  />
                  ${
                    appliedCoupon
                      ? `<button type="button" class="btn btn-outline btn-sm" id="removeCouponBtn">Remove</button>`
                      : `<button type="button" class="btn btn-primary btn-sm" id="applyCouponBtn">Apply</button>`
                  }
                </div>
                <div id="couponFeedback" class="coupon-feedback ${appliedCoupon ? 'success' : ''}">
                  ${
                    appliedCoupon
                      ? `Coupon <strong>${appliedCoupon.code}</strong> applied (${appliedCoupon.label} — Saved ₹${couponDiscount.toLocaleString('en-IN')})`
                      : ''
                  }
                </div>
              </div>

              <div style="display:flex; align-items:baseline; gap:12px; margin-bottom:8px;">
                <span style="font-size:2rem; font-weight:800; color:var(--navy);">₹${finalPrice.toLocaleString('en-IN')}</span>
                <span style="font-size:1rem; color:var(--text-light); text-decoration:line-through;">₹${origPrice.toLocaleString('en-IN')}</span>
                <span class="badge-cat">${totalDiscountPct}% OFF</span>
              </div>
              <p style="font-size:0.86rem; color:var(--text-muted); margin-bottom:20px;">
                Includes lifetime access, project reviews, and verified Skillbridge certificate.
              </p>
              <div style="display:flex; flex-direction:column; gap:12px;">
                <button type="button" class="btn btn-primary" id="enrollNowBtn" style="width:100%;">
                  Enroll Now →
                </button>
                <button type="button" class="btn btn-outline" id="detailWishlistBtn" style="width:100%;">
                  ${saved ? '♥ Saved in Wishlist' : '♡ Add to Wishlist'}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section class="section section-white">
        <div class="container">
          <div style="max-width:820px;">
            <span class="section-badge">What You Will Learn</span>
            <h2 class="section-title" style="font-size:1.8rem;">Course Highlights</h2>
            <ul class="highlights-list">
              ${(course.highlights || [])
                .map(
                  (h) => `
                  <li>
                    <span style="color:var(--blue); font-weight:800;">✓</span>
                    <span>${h}</span>
                  </li>
                `
                )
                .join('')}
            </ul>

            <div class="sample-certificate-section">
              <span class="section-badge">Verified Certificate</span>
              <h2 class="section-title" style="font-size:1.8rem;">Sample Completion Certificate</h2>
              <p class="sample-certificate-subtitle">
                Complete the course and projects to earn an industry-recognized SkillBridge certificate you can share on LinkedIn and your resume.
              </p>
              <div class="sample-certificate-frame">
                <img src="assets/sample.png" alt="SkillBridge Sample Completion Certificate" class="sample-certificate-img" />
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    // Coupon apply / remove
    const applyCouponBtn = document.getElementById('applyCouponBtn');
    const removeCouponBtn = document.getElementById('removeCouponBtn');
    const couponInput = document.getElementById('couponCodeInput');
    const couponFeedback = document.getElementById('couponFeedback');

    applyCouponBtn?.addEventListener('click', async () => {
      const code = (couponInput?.value || '').trim().toUpperCase();
      if (!code) {
        couponFeedback.textContent = 'Please enter a coupon code.';
        couponFeedback.className = 'coupon-feedback error';
        return;
      }

      let offer = null;
      try {
        const res = await window.SkillbridgeAPI.validateCoupon(code);
        offer = res.data;
      } catch {
        offer = COUPONS[code] ? { code, ...COUPONS[code] } : null;
      }

      if (!offer) {
        couponFeedback.textContent = 'Invalid or expired coupon code.';
        couponFeedback.className = 'coupon-feedback error';
        return;
      }
      appliedCoupon = offer;
      renderDetail();
    });

    removeCouponBtn?.addEventListener('click', () => {
      appliedCoupon = null;
      renderDetail();
    });

    // Wishlist button
    document.getElementById('detailWishlistBtn').addEventListener('click', () => {
      window.SkillbridgeWishlist.toggleWishlist(course);
      renderDetail();
    });

    // Enroll button -> Open 3-Step Modal
    document.getElementById('enrollNowBtn').addEventListener('click', openEnrollModal);

    // Back button -> Trigger Callback Modal if not enrolled & not already asked this session
    document.getElementById('backToCoursesBtn').addEventListener('click', handleBackNavigation);
  }

  renderDetail();

  // =========================================================================
  // 3-Step Checkout Modal (1. Personal, 2. Educational, 3. QR Payment)
  // =========================================================================
  const enrollModal = document.getElementById('enrollModalBackdrop');
  const closeEnrollModal = document.getElementById('closeEnrollModalBtn');
  const stepIndicator = document.getElementById('enrollStepIndicator');
  const step1Panel = document.getElementById('checkoutStep1');
  const step2Panel = document.getElementById('checkoutStep2');
  const step3Panel = document.getElementById('checkoutStep3');
  const step4Receipt = document.getElementById('checkoutReceipt');
  const pillStep1 = document.getElementById('pillStep1');
  const pillStep2 = document.getElementById('pillStep2');
  const pillStep3 = document.getElementById('pillStep3');
  const personalDetailsForm = document.getElementById('personalDetailsForm');
  const educationalDetailsForm = document.getElementById('educationalDetailsForm');
  const paymentDetailsForm = document.getElementById('paymentDetailsForm');
  const backToStep1Btn = document.getElementById('backToStep1Btn');
  const backToStep2Btn = document.getElementById('backToStep2Btn');
  const checkoutFeedback = document.getElementById('checkoutFeedback');

  let studentInfo = { name: '', gender: '', phone: '', email: '', city: '' };
  let eduInfo = { collegeName: '', degree: '', currentYear: '' };

  function showStep(stepNumber) {
    step1Panel.style.display = stepNumber === 1 ? 'block' : 'none';
    step2Panel.style.display = stepNumber === 2 ? 'block' : 'none';
    step3Panel.style.display = stepNumber === 3 ? 'block' : 'none';
    step4Receipt.style.display = stepNumber === 4 ? 'block' : 'none';
    if (stepIndicator) {
      stepIndicator.style.display = stepNumber === 4 ? 'none' : 'flex';
    }
    pillStep1.classList.toggle('active', stepNumber === 1);
    pillStep2.classList.toggle('active', stepNumber === 2);
    pillStep3.classList.toggle('active', stepNumber === 3);
  }

  function openEnrollModal() {
    checkoutFeedback.textContent = '';
    checkoutFeedback.className = 'form-feedback';
    showStep(1);
    enrollModal.classList.add('open');
  }

  closeEnrollModal?.addEventListener('click', () => enrollModal.classList.remove('open'));

  personalDetailsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    studentInfo = {
      name: document.getElementById('chkName').value.trim(),
      gender: document.getElementById('chkGender').value,
      phone: document.getElementById('chkPhone').value.trim(),
      email: document.getElementById('chkEmail').value.trim(),
      city: document.getElementById('chkCity').value.trim(),
    };
    showStep(2);
  });

  backToStep1Btn?.addEventListener('click', () => showStep(1));

  educationalDetailsForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    eduInfo = {
      collegeName: document.getElementById('chkCollege').value.trim(),
      degree: document.getElementById('chkDegree').value.trim(),
      currentYear: document.getElementById('chkYear').value,
    };

    const { finalPrice, couponDiscount } = getPricing();
    const formattedPrice = `₹${finalPrice.toLocaleString('en-IN')}`;

    document.getElementById('summaryCourseTitle').textContent = course.title;
    document.getElementById('summaryStudent').textContent = `${studentInfo.name} (${studentInfo.phone})`;
    document.getElementById('summaryAmount').textContent = formattedPrice;
    document.getElementById('qrPayAmountText').textContent = formattedPrice;

    const couponRow = document.getElementById('summaryCouponRow');
    if (appliedCoupon && couponRow) {
      couponRow.style.display = 'block';
      document.getElementById('summaryCouponText').textContent = `${appliedCoupon.code} (-₹${couponDiscount.toLocaleString('en-IN')})`;
    } else if (couponRow) {
      couponRow.style.display = 'none';
    }

    checkoutFeedback.textContent = '';
    showStep(3);
  });

  backToStep2Btn?.addEventListener('click', () => {
    checkoutFeedback.textContent = '';
    showStep(2);
  });

  paymentDetailsForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const paymentStatus = document.getElementById('chkPaymentStatus').value;
    const transactionId = document.getElementById('chkTransactionId').value.trim();
    const submitBtn = document.getElementById('submitEnrollmentBtn');

    if (!transactionId) {
      checkoutFeedback.textContent = 'Please enter your transaction / reference number.';
      checkoutFeedback.className = 'form-feedback error';
      return;
    }

    const { basePrice, couponDiscount, finalPrice } = getPricing();
    submitBtn.disabled = true;
    checkoutFeedback.textContent = 'Submitting your enrollment...';
    checkoutFeedback.className = 'form-feedback';

    const payload = {
      courseId: course._id && !course._id.startsWith('fallback') ? course._id : undefined,
      courseSlug: course.slug,
      courseTitle: course.title,
      studentName: studentInfo.name,
      gender: studentInfo.gender,
      studentPhone: studentInfo.phone,
      studentEmail: studentInfo.email,
      city: studentInfo.city,
      collegeName: eduInfo.collegeName,
      degree: eduInfo.degree,
      currentYear: eduInfo.currentYear,
      originalAmount: basePrice,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      discountAmount: couponDiscount,
      amount: finalPrice,
      paymentStatus,
      transactionId,
    };

    try {
      await window.SkillbridgeAPI.submitEnrollment(payload);
    } catch {
      // Allow offline/static preview fallback while still showing verification receipt
    } finally {
      submitBtn.disabled = false;
    }

    hasEnrolled = true;
    document.getElementById('receiptCourseName').textContent = course.title;
    document.getElementById('receiptAmount').textContent = `₹${finalPrice.toLocaleString('en-IN')}`;
    document.getElementById('receiptStatus').textContent = paymentStatus;
    document.getElementById('receiptPaymentId').textContent = transactionId;
    showStep(4);
  });

  // =========================================================================
  // Course-Exit Callback Prompt ("Want to know more about this course?")
  // =========================================================================
  const callbackModal = document.getElementById('callbackModalBackdrop');
  const closeCallbackModalBtn = document.getElementById('closeCallbackModalBtn');
  const skipCallbackBtn = document.getElementById('skipCallbackBtn');
  const callbackForm = document.getElementById('callbackForm');
  const callbackFeedback = document.getElementById('callbackFeedback');
  const callbackCourseBadge = document.getElementById('callbackCourseBadge');

  function handleBackNavigation() {
    const askedKey = `sb_cb_asked_${course.slug}`;
    if (hasEnrolled || sessionStorage.getItem(askedKey)) {
      window.location.href = 'index.html#courses';
      return;
    }

    sessionStorage.setItem(askedKey, '1');
    if (callbackCourseBadge) callbackCourseBadge.textContent = course.title;
    callbackModal.classList.add('open');
  }

  function goBackToCourses() {
    window.location.href = 'index.html#courses';
  }

  closeCallbackModalBtn?.addEventListener('click', goBackToCourses);
  skipCallbackBtn?.addEventListener('click', goBackToCourses);

  callbackForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    callbackFeedback.textContent = 'Saving your callback request...';
    callbackFeedback.className = 'form-feedback';

    try {
      await window.SkillbridgeAPI.submitCallback({
        courseId: course._id.startsWith('fallback') ? undefined : course._id,
        courseSlug: course.slug,
        courseTitle: course.title,
        name: document.getElementById('cbName').value.trim(),
        mobileNo: document.getElementById('cbMobile').value.trim(),
      });
      callbackFeedback.textContent = 'Request saved! Redirecting back to courses...';
      callbackFeedback.className = 'form-feedback success';
      setTimeout(goBackToCourses, 1100);
    } catch (err) {
      callbackFeedback.textContent = err.message || 'Could not save callback request.';
      callbackFeedback.className = 'form-feedback error';
    }
  });
});
