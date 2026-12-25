require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Course = require('../models/Course');
const Review = require('../models/Review');

const sampleCourses = [
  {
    title: 'Generative AI & LLM Engineering',
    slug: 'generative-ai-llm-engineering',
    shortDescription: 'Build production RAG pipelines, AI agents, and fine-tuned LLM applications from scratch.',
    fullDescription:
      'Master modern Generative AI engineering with hands-on projects. Learn transformer fundamentals, prompt architecture, vector databases, Retrieval-Augmented Generation (RAG), tool-calling agents, and deployment best practices.',
    category: 'Artificial Intelligence',
    level: 'Intermediate',
    price: 4999,
    originalPrice: 8999,
    duration: '8 Weeks',
    format: 'Live + Recorded',
    highlights: [
      'Build 4 real-world AI applications & RAG systems',
      'Hands-on with OpenAI, Gemini, LangChain & Vector DBs',
      'Verified Skillbridge Certificate & lifetime access',
      'Weekly live doubt-clearing & code reviews',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: LLM Foundations & Prompt Engineering',
        topics: ['How Transformers & Tokenization Work', 'Structured Outputs & System Prompts', 'Evaluation & Guardrails'],
      },
      {
        moduleTitle: 'Module 2: Retrieval-Augmented Generation (RAG)',
        topics: ['Embeddings & Chunking Strategies', 'Vector Databases (Pinecone / MongoDB Atlas)', 'Hybrid Search & Reranking'],
      },
      {
        moduleTitle: 'Module 3: AI Agents & Tool Calling',
        topics: ['Function Calling & MCP Basics', 'Multi-Step Agent Workflows', 'Deployment & Cost Optimization'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.9,
    reviewCount: 142,
  },
  {
    title: 'AI-Powered Full-Stack Web Development',
    slug: 'ai-powered-full-stack-web-development',
    shortDescription: 'Master HTML, CSS, JavaScript, Node.js, Express, MongoDB, and AI coding workflows.',
    fullDescription:
      'A complete, practical bootcamp designed for the AI era. Go from clean frontend UI design to scalable REST APIs with MongoDB, payment gateway integration, and AI-assisted rapid prototyping.',
    category: 'Web Development',
    level: 'Beginner',
    price: 3999,
    originalPrice: 7499,
    duration: '10 Weeks',
    format: 'Live + Recorded',
    highlights: [
      'Responsive UI/UX with HTML5, CSS3 & Vanilla JS',
      'Backend engineering with Node.js, Express & MongoDB',
      'Payment integration & production deployment',
      'Portfolio-ready capstone project',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: Modern Frontend Foundations',
        topics: ['Semantic HTML5 & Accessibility', 'Flexbox, Grid & Design Systems', 'Interactive DOM & Async JS'],
      },
      {
        moduleTitle: 'Module 2: Backend & MongoDB',
        topics: ['REST API Architecture with Express', 'MongoDB & Mongoose Modeling', 'Validation, Security & Error Handling'],
      },
      {
        moduleTitle: 'Module 3: Payments & Deployment',
        topics: ['Payment Verification Flows', 'Environment Configuration', 'Hosting & CI/CD Basics'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.8,
    reviewCount: 198,
  },
  {
    title: 'Prompt Engineering & AI Automation',
    slug: 'prompt-engineering-ai-automation',
    shortDescription: 'Automate workflows, content pipelines, and business operations using AI tools & APIs.',
    fullDescription:
      'Designed for professionals, creators, and developers who want 10x productivity. Learn systematic prompting frameworks, API automation, and custom AI assistants without getting overwhelmed.',
    category: 'AI & Automation',
    level: 'Beginner',
    price: 2499,
    originalPrice: 4999,
    duration: '4 Weeks',
    format: 'Live + Recorded',
    highlights: [
      '20+ reusable prompt templates for work & coding',
      'No-code & low-code AI workflow automation',
      'Real business case studies & live demos',
      'Certificate of Completion + lifetime updates',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: Systematic Prompting',
        topics: ['Zero-Shot, Few-Shot & Chain-of-Thought', 'Role & Constraint Design', 'Debugging Hallucinations'],
      },
      {
        moduleTitle: 'Module 2: Workflow Automation',
        topics: ['Connecting APIs & Webhooks', 'Automated Research & Reporting', 'Building Custom Knowledge Assistants'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.9,
    reviewCount: 115,
  },
  {
    title: 'Data Science & Applied Machine Learning',
    slug: 'data-science-applied-machine-learning',
    shortDescription: 'Turn raw data into predictive models using Python, Pandas, Scikit-Learn, and ML pipelines.',
    fullDescription:
      'Build a rock-solid foundation in data analysis, feature engineering, supervised and unsupervised machine learning, and model evaluation with real industry datasets.',
    category: 'Data Science',
    level: 'Intermediate',
    price: 4499,
    originalPrice: 7999,
    duration: '8 Weeks',
    format: 'Live + Recorded',
    highlights: [
      'Hands-on Python, NumPy, Pandas & Scikit-Learn',
      'End-to-end ML project from EDA to API serving',
      'Interview prep & portfolio review',
      'Verified Skillbridge Certificate',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: Python & Data Wrangling',
        topics: ['Exploratory Data Analysis (EDA)', 'Data Cleaning & Visualization', 'Statistical Foundations'],
      },
      {
        moduleTitle: 'Module 2: Core Machine Learning',
        topics: ['Regression & Classification Models', 'Tree Ensembles & XGBoost', 'Cross-Validation & Hyperparameter Tuning'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.8,
    reviewCount: 89,
  },
  {
    title: 'Python & Backend APIs for the AI Era',
    slug: 'python-backend-apis-ai-era',
    shortDescription: 'Write clean Python, build fast APIs, and integrate AI models into scalable backend services.',
    fullDescription:
      'Perfect for beginners and career-switchers. Learn Python from the ground up, work with databases, build REST APIs, and connect external AI services cleanly.',
    category: 'Programming',
    level: 'Beginner',
    price: 2999,
    originalPrice: 5499,
    duration: '6 Weeks',
    format: 'Live + Recorded',
    highlights: [
      'Zero-to-hero Python programming',
      'API design, JSON, & database integration',
      'Connecting LLM APIs in Python',
      'Lifetime access & project feedback',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: Python Core',
        topics: ['Data Structures & Functions', 'OOP & Virtual Environments', 'Working with Files & APIs'],
      },
      {
        moduleTitle: 'Module 2: Building AI-Ready Services',
        topics: ['REST APIs & Validation', 'Database Persistence', 'Integrating AI SDKs'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.9,
    reviewCount: 104,
  },
  {
    title: 'System Design & Scalable Cloud Architecture',
    slug: 'system-design-scalable-cloud-architecture',
    shortDescription: 'Design high-availability backends, caching, queues, and AI-ready microservices.',
    fullDescription:
      'Level up from writing features to architecting resilient systems. Understand load balancing, caching strategies, database indexing, async queues, and real-world system design interviews.',
    category: 'Cloud & Architecture',
    level: 'Advanced',
    price: 5499,
    originalPrice: 9999,
    duration: '6 Weeks',
    format: 'Live + Recorded',
    highlights: [
      'Real-world architecture case studies',
      'Database scaling, caching & message queues',
      'Mock system design interviews',
      'Verified Certificate & lifetime recordings',
    ],
    syllabus: [
      {
        moduleTitle: 'Module 1: Scalability Fundamentals',
        topics: ['Horizontal vs Vertical Scaling', 'CDNs, Load Balancers & Rate Limiting', 'Caching with Redis'],
      },
      {
        moduleTitle: 'Module 2: Distributed Patterns',
        topics: ['Database Sharding & Replication', 'Event-Driven Queues', 'Observability & Fault Tolerance'],
      },
    ],
    trainerName: 'Aarav Sharma',
    trainerRole: 'Lead AI & Full-Stack Architect',
    rating: 4.9,
    reviewCount: 76,
  },
];

const sampleReviews = [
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

async function seed() {
  try {
    await connectDB();
    await Course.deleteMany({});
    await Review.deleteMany({});

    const insertedCourses = await Course.insertMany(sampleCourses);
    await Review.insertMany(sampleReviews.map((r) => ({ ...r, status: 'verified' })));

    console.log(`Seeded ${insertedCourses.length} courses and ${sampleReviews.length} reviews.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
