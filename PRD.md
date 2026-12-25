# Product Requirements Document (PRD) — Skillbridge

**Tagline:** *Upskill for AI Era*  
**Product Type:** Professional Course Discovery & Enrollment Platform  
**Status:** Draft (Pre-Development — Design References Pending)

---

## 1. Product Overview

**Skillbridge** is a modern course discovery and enrollment platform designed to help students and working professionals upskill for the AI era. Users can explore curated courses, view detailed syllabi and trainer profiles, save courses to a wishlist, submit enquiries, and enroll seamlessly using **Razorpay**.

### Core Objectives
- Provide an intuitive, trustworthy landing experience that clearly communicates Skillbridge's value proposition.
- Enable effortless course discovery with filtering, search, and clear course detail pages.
- Support frictionless student onboarding, wishlist management, and secure online enrollment via Razorpay.
- Capture leads and student questions via an integrated Enquiry / Contact Us flow.

---

## 2. Recommended Tech Stack

The project uses a clean, dependency-light **HTML5 + CSS3 + Vanilla JavaScript** frontend paired with a **Node.js + Express.js + MongoDB** backend:
- **Why HTML/CSS/JS + Node/Express:** Keeps the frontend fast, zero-build, and easy to customize, while the Express backend securely handles MongoDB persistence and Razorpay order creation / HMAC-SHA256 signature verification (`RAZORPAY_KEY_SECRET` never leaves the server).

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | HTML5 + CSS3 + Vanilla JavaScript | Multi-page / section-based UI, zero build step, modular JS |
| **Styling** | Custom CSS3 (Design System) | Responsive ice-blue & deep-navy UI matching hero reference |
| **Backend** | Node.js + Express.js | REST APIs, business logic, Razorpay verification |
| **Database** | MongoDB + Mongoose | Schema-based storage for courses, enrollments, callbacks, reviews, enquiries |
| **Payments** | Razorpay Checkout & Orders API | Secure INR/international course payments |
| **Wishlist** | Browser `localStorage` | Instant client-side wishlist without requiring login |

---

## 3. Core User Flow

```text
[Student Visits Landing Page]
        │
        ▼
[Explore Courses] ──(Filter / Search)──► [Visit Specific Course Details]
                                                │
           ┌────────────────────────────────────┼────────────────────────────────────┐
           ▼                                    ▼                                    ▼
  [Add to Wishlist]                    [Click "Enroll Now"]                 [Navigate Back]
(Browser localStorage)                          │                                    │
                                                ▼                                    ▼
                                    [Step 1: Personal Details]        ["Want to know more about this
                                    (Name, Email, Mobile No.)          course? Request a Callback"]
                                                │                      (Captures Name & Mobile No.
                                                ▼                       → Saved to MongoDB)
                                    [Step 2: Razorpay Payment]
                                    (Order Created → Checkout → Verified)
                                                │
                                                ▼
                                    [Enrollment Confirmed & Saved in MongoDB]
```

---

## 4. Functional Requirements (Sections & Features)

### 4.1 Hero / Landing Page
- **Brand Identity:** Skillbridge logo and tagline (*"Upskill for AI Era"*).
- **Value Proposition:** Clear headline, subheadline, and primary CTAs (*"Explore Courses"* and *"Enquire Now"*).
- **Trust Signals:** Quick highlights (e.g., total students trained, practical AI-era curriculum, placement/project focus).

### 4.2 Explore Courses
- **Course Grid/List:** Displays course thumbnail, title, category, level (Beginner / Intermediate / Advanced), duration, price, and rating.
- **Discovery Controls:** Search bar (by keyword/title) and filters (Category, Level, Price).
- **Quick Actions:** *"View Details"* and *"Wishlist"* (heart/bookmark icon) directly on course cards.

### 4.3 Course Details Page / View
- Comprehensive breakdown of the selected course:
  - Course overview & learning outcomes
  - Module-by-module curriculum / syllabus
  - Duration, schedule/format (Live / Recorded / Hybrid), and prerequisites
  - Trainer summary
  - Price & discount display (if applicable)
- **Primary Actions:** **Enroll Now** (triggers Razorpay flow) and **Add to Wishlist**.

### 4.4 Reviews & Feedback
- Student testimonials and ratings section (star rating, student name, role/company, review text, course taken).
- Option for students to submit feedback/reviews stored in MongoDB.

### 4.5 About Trainer
- Dedicated section highlighting the lead trainer(s):
  - Photo, name, title, years of experience, and areas of expertise (AI, Full-Stack, Data, etc.).
  - Key achievements, industry background, and social/LinkedIn links.

### 4.6 About Skillbridge
- Mission and vision statement (*bridging the skill gap for the AI era*).
- What makes Skillbridge different (hands-on projects, mentorship, industry-relevant curriculum).

### 4.7 Frequently Asked Questions (FAQ)
- Interactive accordion listing common student questions (e.g., prerequisites, certification, refund policy, live vs. recorded access, payment support).

### 4.8 Enquiry / Contact Us
- Contact form with fields: **Full Name**, **Email**, **Phone Number**, **Interested Course** (optional dropdown), and **Message**.
- Form submissions saved to MongoDB (`enquiries` collection) with instant confirmation message to the user.
- Direct contact info (email, phone/WhatsApp, office location if applicable).

### 4.9 Footer
- Brand summary & tagline.
- Quick navigation links (Courses, About, Trainer, FAQ, Contact).
- Social media links and copyright notice.

### 4.10 No-Login Experience, Wishlist & Exit Callback Prompt
- **No Login System:** Completely frictionless platform — no signup, login, or account creation anywhere in the flow.
- **Wishlist:** Saved locally in the browser (`localStorage`) so visitors can bookmark and manage courses anytime.
- **Course-Exit Callback Prompt:** When a user visits a specific Course Details page and navigates **back** to Explore Courses (without enrolling), a prompt appears:
  - **Prompt Copy:** *"Want to know more about this course? Request a Callback"*
  - **Fields:** **Name** and **Mobile No.** (automatically tagged with the `courseId` / `courseTitle` they just visited).
  - **Persistence:** Saved to MongoDB (`callbacks` collection) so the team can view and follow up on the list of callback requests.
  - **UX Guard:** Avoid spamming the user repeatedly in the same session if they dismiss it or already submitted a callback for that course.

---

## 5. 2-Step Course Purchase & Razorpay Flow

1. **Click "Enroll Now":** Opens a clean 2-step checkout flow (no login required):
   - **Step 1 — Personal Details:** Student enters **Full Name**, **Email**, and **Mobile No.** (validated on frontend and backend).
   - **Step 2 — Payment (Razorpay):**
     - **Create Order (`POST /api/payments/create-order`):** Backend fetches the authoritative course price from MongoDB (never trust client-side price), calls Razorpay Orders API (`amount` in paise, `currency: "INR"`, `receipt` ID), and creates a `pending` enrollment record with the student's personal details.
     - **Checkout Modal:** Frontend opens Razorpay Checkout using `key_id`, `order_id`, and prefilled student details.
     - **Verify Payment (`POST /api/payments/verify`):** Frontend sends `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to the backend. Backend computes HMAC-SHA256 using `RAZORPAY_KEY_SECRET`, verifies the signature, and updates enrollment status to `paid`.
2. **Confirmation & Failure Handling:** On success, student sees an on-screen confirmation with their payment/enrollment ID; failed or cancelled payments are recorded as `failed` so the student can retry.

---

## 6. Database Schema (MongoDB / Mongoose)

### `courses`
- `_id`, `title`, `slug` (unique), `shortDescription`, `fullDescription`, `category`, `level`, `price`, `originalPrice`, `duration`, `thumbnailUrl`, `syllabus` (array of `{ moduleTitle, topics[] }`), `trainerId` (ref `trainers`), `rating`, `reviewCount`, `isPublished`, `createdAt`

### `enrollments`
- `_id`, `courseId` (ref `courses`), `studentName`, `studentEmail`, `studentPhone`, `amount`, `currency`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `status` (`pending` | `paid` | `failed`), `enrolledAt`

### `callbacks`
- `_id`, `courseId` (ref `courses`), `courseTitle`, `name`, `mobileNo`, `status` (`pending` | `called` | `closed`), `createdAt`

### `reviews`
- `_id`, `courseId` (ref `courses`), `studentName`, `studentRole`, `rating` (1–5), `comment`, `createdAt`

### `enquiries`
- `_id`, `name`, `email`, `phone`, `courseInterest`, `message`, `status` (`new` | `contacted` | `resolved`), `createdAt`

---

## 7. API Endpoints Overview

| Area | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Courses** | `GET /api/courses` | List courses (with search & filter query params) |
| **Courses** | `GET /api/courses/:slug` | Get full details of a single course |
| **Payments** | `POST /api/payments/create-order` | Create Razorpay order for a course with Step 1 personal details |
| **Payments** | `POST /api/payments/verify` | Verify Razorpay signature & confirm enrollment |
| **Callbacks** | `POST /api/callbacks` | Save a course-exit callback request (`name`, `mobileNo`, `courseId`) |
| **Callbacks** | `GET /api/callbacks` | Retrieve saved callback requests list |
| **Reviews** | `GET /api/reviews` | Fetch reviews (all or by `courseId`) |
| **Reviews** | `POST /api/reviews` | Submit a course review |
| **Enquiries** | `POST /api/enquiries` | Submit Contact Us / Enquiry form |

---

## 8. Non-Functional Requirements
- **Security:** Keep `RAZORPAY_KEY_SECRET` and `MONGO_URI` in `.env` on the server; validate and sanitize all request payloads.
- **Responsiveness:** Mobile-first, responsive layout across desktop, tablet, and mobile viewports.
- **Performance:** Fast initial load, optimized images, and clean API pagination/filtering.

---

## 9. Project Folder Structure (Separate Frontend & Backend)

The repository will maintain a clean separation between `frontend/` and `backend/`, each with its own `package.json` and `.env`:

```text
SkillBridge/
├── PRD.md
├── frontend/                   # HTML5 + CSS3 + Vanilla JS Application
│   ├── assets/                 # Images & brand assets (logo.png, hero-bg.png, founder.png)
│   ├── css/
│   │   └── styles.css          # Design system & responsive styles
│   ├── js/
│   │   ├── api.js              # Backend API client & fallback data
│   │   ├── wishlist.js         # localStorage wishlist & drawer logic
│   │   ├── main.js             # Landing page, filters, FAQ, reviews, enquiry
│   │   └── course.js           # Course details, 2-step Razorpay checkout & exit callback
│   ├── index.html              # Main landing & course discovery page
│   └── course.html             # Course details, enrollment & callback prompt page
└── backend/                    # Node.js + Express.js API Server
    ├── config/                 # MongoDB connection & Razorpay instance
    ├── controllers/            # Route handlers (courses, payments, callbacks, enquiries, reviews)
    ├── models/                 # Mongoose schemas (Course, Enrollment, Callback, Review, Enquiry)
    ├── routes/                 # Express API routes
    ├── seed/                   # Sample courses, trainer, and reviews seed script
    ├── server.js               # Express entry point
    ├── .env.example            # PORT, MONGO_URI, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
    └── package.json
```

---

## 10. Design & UI References
- **Hero Reference & Theme:** Clean, airy ice-blue/white gradient (`#F5F9FF` → `#FFFFFF`, soft sky-blue `#DCEBFF` / `#8CC2FF` accents), deep navy typography (`#0B1B48`), vibrant royal blue primary CTAs/accents (`#0066FF`), `Plus Jakarta Sans` + `Caveat` handwritten accent font.
- **Assets:** `frontend/assets/logo.png`, `frontend/assets/hero-bg.png`, `frontend/assets/founder.png`.
- **Navbar Links:** Home, Courses, About, FAQ, Contact (+ Search, Wishlist drawer, Get Started CTA — no Login button).

---

## 11. Suggested Implementation Phases
1. **Phase 1 — Backend & Database Setup:** Express server, MongoDB connection, Mongoose models, seed script for sample courses/reviews, and Enquiry API.
2. **Phase 2 — Razorpay, Callbacks & Core APIs:** Course, Review, Enquiry, and Callback APIs + 2-step Razorpay order creation & signature verification.
3. **Phase 3 — Frontend UI (Post Design References):** Landing page sections (Hero, Explore Courses, Reviews, About Trainer, About Skillbridge, FAQ, Contact Us, Footer) + Course Details, Wishlist, and Razorpay Checkout UI.
4. **Phase 4 — Testing & Polish:** End-to-end testing of course discovery, wishlist, enquiry submission, and Razorpay test-mode payments.
