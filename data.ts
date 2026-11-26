import { Project, Experience, Education, SkillCategory } from './types';

export const personalInfo = {
  name: "Janaka Prasad",
  role: "Software Engineer (Full Stack)",
  tagline: "Building scalable, innovative, and high-performance software solutions.",
  email: "contactjpmails@gmail.com",
  phone: "+94 71 3031383",
  location: "Salpilwaththa, Katupotha, Sri Lanka, 60350",
  linkedin: "https://linkedin.com/in/janaka-prasad",
  github: "https://github.com/janakaprasadq",
  about: "Results-driven Software Engineer with strong experience in Java, Python, and JavaScript. Proficient in designing and implementing RESTful APIs, scalable backend systems, and data-driven applications using MySQL and MongoDB. Holds a BSc in Electronics and Information Technology with proven skills in Git, Jira, and Agile collaboration."
};

export const skills: SkillCategory[] = [
  {
    name: "Languages",
    skills: ["Java", "JavaScript", "TypeScript", "Python", "C/C++", "SQL"]
  },
  {
    name: "Frontend",
    skills: ["React", "Angular", "Next.js", "Tailwind CSS", "Bootstrap", "HTML5", "CSS3"]
  },
  {
    name: "Backend",
    skills: ["Node.js", "Express.js", "Java EE", "NestJS", "Spring Boot", "FastAPI"]
  },
  {
    name: "Database & Cloud",
    skills: ["MySQL", "MongoDB", "PostgreSQL", "Firebase"]
  },
  {
    name: "Tools & DevOps",
    skills: ["AWS", "Git", "Jira", "Confluence", "Gerrit", "Docker", "Adobe Creative Suite"]
  }
];

export const experiences: Experience[] = [
  {
    id: "zebra",
    role: "Software Engineer Intern",
    company: "Zebra Technologies",
    period: "Jan 2025 - Jul 2025",
    description: [
      "Contributed to Android Open Source Project (AOSP) framework-level customization and development using Java.",
      "Actively participated in Agile/Scrum ceremonies, including daily stand-ups, sprint planning, and retrospectives.",
      "Collaborated with cross-functional engineering teams to analyze requirements, debug system issues, and implement robust software enhancements.",
      "Utilized Jira for task management, Confluence for documentation, and Git/Gerrit for version control."
    ]
  }
];

export const education: Education[] = [
  {
    degree: "BSc (Honours) in Electronics and Information Technology",
    institution: "University of Colombo — Sri Lanka",
    period: "Apr 2021 - Apr 2025",
    details: "Second Class Honours"
  },
  {
    degree: "G.C.E. Advanced Level Examination (Physical Science Stream) ( 2019 )",
    institution: "Maliyadewa Adarsha M.V — Kurunegala, Sri Lanka",
    period: "Jan 2009 - Aug 2017",
    details: "Chemistry (B), Combined Maths (C), Physics (C)"
  },
  {
    degree: "G.C.E. Ordinary Level Examination ( 2014 )",
    institution: "Maliyadewa Adarsha M.V — Kurunegala, Sri Lanka",
    period: "Jan 2009 - Aug 2017",
    details: "Mathematics (A), Science (A), Sinhala (A), History (A), ICT (A), Buddhism (A), Geography (A), Art (A), English (B)"
  }
];

export const projects: Project[] = [
  {
    id: "ecommerce-mern",
    title: "Vibewear – Apparel E-Commerce & Custom DTF Printing Platform",
    category: "Full Stack",
    description: "Commercial apparel storefront and custom DTF printing & sticker service platform built with Next.js, Supabase, and Tailwind CSS.",
    longDescription: "Architected and launched the 2026 Vibewear digital commerce platform using Next.js, TypeScript, Tailwind CSS, and Supabase (Auth, PostgreSQL, and Storage). Beyond standard streetwear e-commerce with cart, order tracking, and an admin catalog dashboard, the platform integrates custom Direct-to-Film (DTF) printing, embroidery, and sticker application service workflows for both retail and B2B clients.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Nodemailer"],
    imageUrl: "/images/vibewear-cover.png",
    features: ["Apparel E-Commerce Storefront", "Custom DTF & Embroidery Services", "Supabase Auth & Storage", "Admin Order & Catalog Dashboard"],
    liveDemoUrl: "https://vibewear.lk/",
    githubUrl: "https://github.com/janakaprasadq/Vibewear-New-2026.git",
    gallery: [
      "/images/vibewear-cover.png",
      "/images/vibewear-dtf.png",
      "/images/ecommerce.png"
    ]
  },
  {
    id: "pos-system",
    title: "Point of Sale (POS) System",
    category: "Full Stack",
    description: "Ongoing client project featuring inventory and order management.",
    longDescription: "Developing a comprehensive POS system designed for retail efficiency. Features include inventory tracking, order processing, and customer management modules.",
    techStack: ["Spring Boot", "React.js", "MySQL"],
    imageUrl: "/images/pos1.png",
    features: ["Inventory Management", "Order Processing", "Customer CRM", "Reporting"],
    gallery: [
      "/images/pos1.png",
      "/images/pos2.png", // Using other images as placeholders for now
      "/images/pos3.png",
      "/images/pos4.png"
    ]
  },
  {
    id: "movie-console",
    title: "Movie Rating & Purchase App",
    category: "Backend",
    description: "Java console application for movie reviews with CRUD operations.",
    longDescription: "A Java console-based application designed for an academic project. It facilitates purchasing and reviewing movies using Hibernate ORM for data persistence and includes algorithms for average rating calculations.",
    techStack: ["Java", "Hibernate ORM"],
    imageUrl: "/images/movie.png",
    features: ["CRUD Operations", "Rating Calculation", "Console Interface", "Data Persistence"]
  },
  {
    id: "photo-landing",
    title: "Photography Landing Page",
    category: "Frontend",
    description: "Responsive landing website with email integration.",
    longDescription: "Designed a highly responsive landing website for a photography portfolio. Includes a contact form with email integration via Nodemailer and WhatsApp chat support.",
    techStack: ["React.js", "Node.js", "Bootstrap", "Nodemailer"],
    imageUrl: "/images/graphershot.png",
    features: ["Responsive Design", "Email Integration", "WhatsApp Support"]
  },
  {
    id: "parcel-api",
    title: "Parcel Management API",
    category: "Backend",
    description: "FastAPI backend for tracking numbers and chatbot integration.",
    longDescription: "Developed a high-performance Python FastAPI backend to extract tracking numbers and fetch parcel location data, specifically designed to integrate with a chatbot service.",
    techStack: ["Python", "FastAPI"],
    imageUrl: "/images/parcel.png",
    features: ["Tracking extraction", "Chatbot Integration", "FastAPI Performance"]
  },
  {
    id: "tourism-web",
    title: "Tourism Website",
    category: "Frontend",
    description: "React-based tourism platform with SEO optimization.",
    longDescription: "Developed a React-based tourism platform featuring destination articles and responsive UI to enhance user engagement. Focused on content presentation, SEO optimization, and smooth navigation.",
    techStack: ["React.js", "HTML", "CSS", "JavaScript"],
    imageUrl: "/images/tourism.png",
    features: ["SEO Optimization", "Content Management", "Responsive UI"],
    liveDemoUrl: "https://visit-srilanka-eight.vercel.app/"
  },
  {
    id: "software-company",
    title: "Voxicore Solutions – Software Company Website",
    category: "Full Stack",
    description: "Modern corporate website and service showcase for Voxicore Solutions built with Next.js 16, React 19, and Tailwind CSS v4.",
    longDescription: "Designed and engineered the official corporate web platform for Voxicore Solutions using Next.js 16, React 19, and Tailwind CSS v4. The site presents software engineering services, enterprise product offerings, and interactive inquiry workflows powered by Nodemailer, with SEO-optimized metadata and responsive layouts across all viewports.",
    techStack: ["Next.js 16", "React 19", "Tailwind CSS v4", "Nodemailer", "Lucide Icons"],
    imageUrl: "/images/voxicore.png",
    features: ["Corporate Service Showcase", "Automated Inquiry Mailing", "SEO Optimization", "Responsive UI"],
    liveDemoUrl: "https://www.voxicore.com/",
    githubUrl: "https://github.com/janakaprasadq/voxicore-solutions.git",
    gallery: [
      "/images/voxicore.png",
      "/images/voxicore1.png"
    ]
  },
  {
    id: "photo-landing-2",
    title: "Photography Landing Page",
    category: "Frontend",
    description: "This is a landing page for a photography portfolio",
    longDescription: "Developed a visually engaging, fully responsive photography portfolio landing site optimized for performance and user experience.",
    techStack: ["React.js", "Node.js", "Bootstrap", "Nodemailer"],
    imageUrl: "/images/luminaluxe.png",
    features: ["Responsive Design"],
    liveDemoUrl: "https://lumina-luxe.netlify.app/"
  },

  {
    id: "coffee-landing",
    title: "Lumina-luxe Coffee Landing Page",
    category: "Frontend",
    description: "This is a landing page for a coffee shop",
    longDescription: "A clean, responsive landing page for a coffee shop that highlights its offerings with inviting visuals and easy navigation, designed to engage visitors and showcase the brand’s warm, cozy vibe.",
    techStack: ["React.js", "Node.js", "Bootstrap", "Nodemailer"],
    imageUrl: "/images/lumina.png",
    features: ["Responsive Design"],
    liveDemoUrl: "https://lumina-luxe.netlify.app/"
  }, {
    id: "hotel-landing",
    title: "LuxeStay Hotel Landing Page",
    category: "Frontend",
    description: "Luxury hotel landing page design.",
    longDescription: "Created elegant luxury hotel landing page showcasing amenities, bookings, immersive visuals, enhancing guest engagement online.",
    techStack: ["React.js", "Node.js", "Bootstrap", "Nodemailer"],
    imageUrl: "/images/luxstay.png",
    features: ["Responsive Design"],
    liveDemoUrl: "https://luxstayluxuryhotel.netlify.app/"
  },
  {
    id: "payroll-system",
    title: "Payroll Management System",
    category: "Full Stack",
    description: "A desktop application for managing employee salaries and attendance.",
    longDescription: "Designed and developed a robust desktop-based Payroll Management System using Java and JavaFX. The application streamlines employee management, automates salary calculations based on attendance and allowances, and generates detailed payslips. It utilizes SQLite for efficient, lightweight local data storage.",
    techStack: ["Java", "JavaFx", "SQLite"],
    imageUrl: "/images/payroll1.png",
    features: ["Employee Management", "Salary Automation", "Payslip Generation"],
    gallery: [
      "/images/payroll1.png",
      "/images/payroll2.png",
      "/images/payroll3.png",
      "/images/payroll4.png"
    ]
  },
  {
    id: "invoice-generator",
    title: "Invoice Generator",
    category: "Full Stack",
    description: "A desktop application for generating invoices.",
    longDescription: "Designed and developed a robust desktop-based Invoice Generator using Java and JavaFX. The application streamlines employee management, automates salary calculations based on attendance and allowances, and generates detailed payslips. It utilizes SQLite for efficient, lightweight local data storage.",
    techStack: ["Java", "JavaFx", "SQLite"],
    imageUrl: "/images/invoice1.png",
    features: ["Client Management", "Invoice History", "Invoice Generation"],
    gallery: [
      "/images/invoice1.png",
      "/images/invoice2.png",
      "/images/invoice3.png",
      "/images/invoice4.png"
    ]
  },
  {
    id: "nool-tailor-app",
    title: "Nool – Offline-First Tailor Shop Mobile App",
    category: "Mobile",
    description: "Local-first React Native (Expo) mobile app for Sri Lankan tailor shops with measurements, order tracking, clothes rental, and PDF billing.",
    longDescription: "Built Nool, an offline-first mobile application tailored for Sri Lankan tailoring businesses using Expo SDK, Expo Router, NativeWind v4, and expo-sqlite in WAL mode. Tailors can manage customer profiles, custom garment measurements (saree blouse, shirt, trousers, frock), order due dates with push notifications, clothes rental inventory, and shareable branded PDF bills—with optional Supabase cloud backup.",
    techStack: ["React Native", "Expo", "Expo Router", "NativeWind", "expo-sqlite", "Supabase", "TypeScript"],
    imageUrl: "/images/nool-cover.png",
    features: ["Offline-First SQLite (WAL)", "Garment Measurement Profiles", "PDF Bill Generation & Sharing", "Order Due-Date Notifications", "Clothes Rental Module"],
    githubUrl: "https://github.com/janakaprasadq/Tailor-Shop.git",
    gallery: [
      "/images/nool-cover.png",
      "/images/nool-mockup.png"
    ]
  },
  {
    id: "medflow-clinic-os",
    title: "MedFlow Clinic OS – Offline-First EMR & Pharmacy System",
    category: "Desktop",
    description: "Electron & Spring Boot desktop EMR and pharmacy inventory system featuring 60-second consultations, FEFO batching, and allergy safety interlocks.",
    longDescription: "Engineered MedFlow Clinic OS, a production-grade offline-first Electronic Medical Record (EMR) and Pharmacy Management System for GP clinics and dispensaries. Packaged as an Electron 31 desktop application bundling a Spring Boot 3.3 (Java 21) backend and React 18 frontend, it supports 3-column 60-second doctor consultations, FEFO pharmacy batch allocation, allergy safety interlocks, 80mm/58mm thermal printing, and an offline-to-cloud transactional outbox sync engine.",
    techStack: ["Electron", "React 18", "Tailwind CSS", "Spring Boot 3", "Java 21", "SQLite", "PostgreSQL"],
    imageUrl: "/images/medflow-cover.png",
    features: ["60-Second Consultation Workspace", "FEFO Pharmacy Batch Engine", "Allergy Safety Interlock", "Thermal Receipt & Dosage Stickers", "Transactional Outbox Cloud Sync"],
    gallery: [
      "/images/medflow-cover.png",
      "/images/medflow-2.png"
    ]
  },
  {
    id: "voxicounter-pos",
    title: "VoxiCounter POS – Hybrid Offline-First & Cloud Retail Platform",
    category: "Full Stack",
    description: "Multi-tier retail POS ecosystem combining a JavaFX offline terminal, Spring Boot cloud sync API, and React web admin portal.",
    longDescription: "Built VoxiCounter POS, a hybrid offline-first retail Point of Sale and multi-branch cloud management ecosystem. Cashiers operate with zero downtime on a Java 21 / JavaFX 21 desktop terminal backed by SQLite (WAL mode) and RSA-2048 hardware-locked licensing, while background daemons perform two-way synchronization with a multi-tenant Spring Boot 3 Cloud API and a React 18 + Vite web admin dashboard.",
    techStack: ["Java 21", "JavaFX 21", "Spring Boot 3", "React 18", "Vite", "Tailwind CSS", "SQLite", "PostgreSQL"],
    imageUrl: "/images/voxicounter-cover.png",
    features: ["Offline JavaFX Checkout Terminal", "Two-Way Cloud Sync Daemons", "Multi-Branch Web Admin Portal", "Remote Terminal Revocation", "58mm/80mm Thermal Printing"],
    githubUrl: "https://github.com/janakaprasadq/VoxiCounter-POS.git",
    gallery: [
      "/images/voxicounter-cover.png",
      "/images/voxicounter-icons.png"
    ]
  },
  {
    id: "gbcsl-platform",
    title: "GBCSL – Green Building Council Digital Platform",
    category: "Full Stack",
    description: "Enterprise digital transformation platform for the Green Building Council of Sri Lanka with Next.js, NestJS, Prisma, and Supabase.",
    longDescription: "Engineered a unified Turborepo monorepo platform for the Green Building Council of Sri Lanka (GBCSL), transitioning building certification, product directory, CPD education, and committee workflows from manual processes to a modern web ecosystem. Powered by Next.js 16, React 19, NestJS, Prisma, and hybrid Supabase Auth + RBAC.",
    techStack: ["Next.js 16", "React 19", "NestJS", "Prisma", "Supabase", "PostgreSQL", "Tailwind CSS", "Turborepo"],
    imageUrl: "/images/gbcsl-cover.jpg",
    features: ["Hybrid Supabase + NestJS RBAC", "Building Certification Workflows", "Course & Event Enrollment", "Role-Based Analytics & News CMS"],
    gallery: [
      "/images/gbcsl-cover.jpg",
      "/images/gbcsl-2.png"
    ]
  },
  {
    id: "carelix-nursing",
    title: "Carelix Nursing – Home Healthcare & Nursing Services Website",
    category: "Frontend",
    description: "SEO-optimized healthcare and home nursing services web platform built with Next.js, Tailwind CSS, Resend, and JSON-LD structured data.",
    longDescription: "Designed and developed the web presence for Carelix Nursing, a home healthcare and post-surgery nursing provider in Kuala Lumpur & Selangor. Built with Next.js, React, and Tailwind CSS, the site features interactive service showcases (home nursing, physiotherapy, post-surgery care, specialist therapy), Resend-powered inquiry emails, and technical SEO with LocalBusiness & HealthcareService JSON-LD schemas.",
    techStack: ["Next.js", "React", "Tailwind CSS", "Resend", "JSON-LD SEO"],
    imageUrl: "/images/carelix-cover.png",
    features: ["Interactive Healthcare Service Showcase", "LocalBusiness & HealthcareService JSON-LD", "OpenGraph & Social Rich Previews", "Resend Email Inquiry Integration"],
    gallery: [
      "/images/carelix-cover.png",
      "/images/carelix-services.png"
    ]
  },
];
