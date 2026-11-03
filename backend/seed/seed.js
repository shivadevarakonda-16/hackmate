require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Competition = require('../models/Competition');
const Team = require('../models/Team');
const Invitation = require('../models/Invitation');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27018/hackmate';

async function seedDatabase() {
  try {
    console.log('[Seed] Connecting to MongoDB at', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('[Seed] Connected successfully.');

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Competition.deleteMany({}),
      Team.deleteMany({}),
      Invitation.deleteMany({}),
    ]);
    console.log('[Seed] Collections cleared.');

    // 1. ADMIN (1 record)
    const adminUser = await User.create({
      name: 'Platform Admin',
      email: 'admin@hackmate.dev',
      password: 'Admin@123',
      role: 'admin',
      college: 'HackMate HQ',
      year: 'Masters / PhD',
      branch: 'Administration',
      bio: 'System Administrator and Hackathon Coordinator at HackMate.',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=AdminBoss',
      skills: [
        { name: 'Node.js', proficiency: 'Advanced' },
        { name: 'DevOps', proficiency: 'Advanced' },
        { name: 'MongoDB', proficiency: 'Advanced' },
      ],
      interests: ['System Architecture', 'Community Building', 'Hackathons'],
      preferredRoles: ['Platform Administrator'],
      availability: { type: 'Full-time', hoursPerWeek: 40 },
    });

    // 2. STUDENTS (30 records)
    const studentData = [
      // Primary Demo Leader
      {
        name: 'Aarav Sharma',
        email: 'aarav@hackmate.dev',
        password: 'Student@123',
        college: 'IIT Bombay',
        year: '3rd Year',
        branch: 'Computer Science',
        bio: 'Full-stack builder passionate about responsive web apps and scalable microservices. Looking for ML/Python teammates!',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Aarav',
        skills: [
          { name: 'React', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Advanced' },
          { name: 'MongoDB', proficiency: 'Intermediate' },
          { name: 'JavaScript', proficiency: 'Advanced' },
        ],
        interests: ['Artificial Intelligence', 'Full Stack Web', 'Cloud Infrastructure'],
        preferredRoles: ['Full Stack Developer', 'Team Lead'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 3 },
      },
      // Primary Demo Teammate
      {
        name: 'Priya Patel',
        email: 'priya@hackmate.dev',
        password: 'Student@123',
        college: 'BITS Pilani',
        year: '3rd Year',
        branch: 'Information Technology',
        bio: 'Design enthusiast crafting intuitive UI/UX and seamless frontends with modern design systems.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Priya',
        skills: [
          { name: 'UI/UX', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
          { name: 'CSS', proficiency: 'Advanced' },
          { name: 'Figma', proficiency: 'Advanced' },
        ],
        interests: ['Product Design', 'Human-Computer Interaction', 'AI Tools'],
        preferredRoles: ['UI/UX Designer', 'Frontend Developer'],
        availability: { type: 'Flexible', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 2 },
      },
      // Primary Demo Candidate (Matches Missing Skills: Python & Machine Learning!)
      {
        name: 'Rohan Mehta',
        email: 'rohan@hackmate.dev',
        password: 'Student@123',
        college: 'IIIT Hyderabad',
        year: '3rd Year',
        branch: 'AI & Data Science',
        bio: 'ML researcher working on deep learning models and PyTorch pipelines. Ready to join an ambitious hackathon team!',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rohan',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'PyTorch', proficiency: 'Advanced' },
          { name: 'TensorFlow', proficiency: 'Intermediate' },
          { name: 'Data Analysis', proficiency: 'Advanced' },
        ],
        interests: ['Artificial Intelligence', 'Deep Learning', 'Computer Vision'],
        preferredRoles: ['ML / AI Engineer', 'Data Scientist'],
        availability: { type: 'Weekends', hoursPerWeek: 25 },
        experience: { hackathonsAttended: 4 },
      },
      // Student 4 - Strong ML Candidate
      {
        name: 'Neha Gupta',
        email: 'neha@hackmate.dev',
        password: 'Student@123',
        college: 'IIT Delhi',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'NLP specialist building transformer pipelines and fine-tuned LLM agents.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Neha',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'NLP', proficiency: 'Advanced' },
          { name: 'FastAPI', proficiency: 'Intermediate' },
        ],
        interests: ['Artificial Intelligence', 'Natural Language Processing', 'Open Source'],
        preferredRoles: ['ML / AI Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 5 },
      },
      // Student 5 - DevOps
      {
        name: 'Ananya Iyer',
        email: 'ananya@hackmate.dev',
        password: 'Student@123',
        college: 'RVCE Bangalore',
        year: '3rd Year',
        branch: 'Computer Science',
        bio: 'DevOps & Cloud explorer. Passionate about Docker containers, Kubernetes clusters and CI/CD pipelines.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Ananya',
        skills: [
          { name: 'Docker', proficiency: 'Advanced' },
          { name: 'Kubernetes', proficiency: 'Intermediate' },
          { name: 'AWS', proficiency: 'Advanced' },
          { name: 'Linux', proficiency: 'Advanced' },
        ],
        interests: ['Cloud Architecture', 'Site Reliability', 'Distributed Systems'],
        preferredRoles: ['DevOps / Cloud Engineer'],
        availability: { type: 'Flexible', hoursPerWeek: 15 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 6 - Cyber
      {
        name: 'Vikram Singh',
        email: 'vikram@hackmate.dev',
        password: 'Student@123',
        college: 'Delhi Technological University (DTU)',
        year: '4th Year',
        branch: 'Information Technology',
        bio: 'Cybersecurity researcher interested in zero-knowledge cryptography, reverse engineering, and threat hunting.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Vikram',
        skills: [
          { name: 'Cybersecurity', proficiency: 'Advanced' },
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Cryptography', proficiency: 'Intermediate' },
          { name: 'Linux', proficiency: 'Advanced' },
        ],
        interests: ['Network Security', 'Cryptography', 'Ethical Hacking'],
        preferredRoles: ['Cybersecurity Analyst', 'Backend Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 7 - Flutter & Mobile
      {
        name: 'Sneha Rao',
        email: 'sneha@hackmate.dev',
        password: 'Student@123',
        college: 'NIT Trichy',
        year: '2nd Year',
        branch: 'Electronics & Communication',
        bio: 'Cross-platform app developer creating smooth mobile interactions with Flutter and Firebase.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sneha',
        skills: [
          { name: 'Flutter', proficiency: 'Advanced' },
          { name: 'Dart', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Intermediate' },
          { name: 'Firebase', proficiency: 'Advanced' },
        ],
        interests: ['Mobile Applications', 'HealthTech', 'Clean UI'],
        preferredRoles: ['Mobile Developer', 'Frontend Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 1 },
      },
      // Student 8 - Backend Go
      {
        name: 'Tanmay Joshi',
        email: 'tanmay@hackmate.dev',
        password: 'Student@123',
        college: 'IIT Madras',
        year: '3rd Year',
        branch: 'Computer Science',
        bio: 'High-performance backend systems enthusiast. Writing concurrent Go microservices and event brokers.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Tanmay',
        skills: [
          { name: 'Go', proficiency: 'Advanced' },
          { name: 'PostgreSQL', proficiency: 'Advanced' },
          { name: 'Docker', proficiency: 'Intermediate' },
          { name: 'Node.js', proficiency: 'Intermediate' },
        ],
        interests: ['Microservices', 'Database Internals', 'FinTech'],
        preferredRoles: ['Backend Developer', 'Systems Engineer'],
        availability: { type: 'Flexible', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 4 },
      },
      // Student 9 - Frontend
      {
        name: 'Divya Nair',
        email: 'divya@hackmate.dev',
        password: 'Student@123',
        college: 'Manipal Institute of Technology',
        year: '2nd Year',
        branch: 'Information Technology',
        bio: 'Frontend craftsman obsessed with micro-interactions, responsive CSS layouts, and performance.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Divya',
        skills: [
          { name: 'React', proficiency: 'Advanced' },
          { name: 'Next.js', proficiency: 'Intermediate' },
          { name: 'CSS', proficiency: 'Advanced' },
          { name: 'TypeScript', proficiency: 'Intermediate' },
        ],
        interests: ['Web Performance', 'Accessible Design', 'EdTech'],
        preferredRoles: ['Frontend Developer', 'UI Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 15 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 10 - ML / Data Science
      {
        name: 'Ishaan Kapoor',
        email: 'ishaan@hackmate.dev',
        password: 'Student@123',
        college: 'BITS Goa',
        year: '3rd Year',
        branch: 'Mathematics & Computing',
        bio: 'Quantitative modeling, predictive analytics and machine learning with Pandas, Scikit-Learn and Python.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Ishaan',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'Data Analysis', proficiency: 'Advanced' },
          { name: 'FastAPI', proficiency: 'Intermediate' },
        ],
        interests: ['Artificial Intelligence', 'FinTech', 'Statistical Modeling'],
        preferredRoles: ['Data Scientist', 'ML Engineer'],
        availability: { type: 'Flexible', hoursPerWeek: 22 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 11 - Full Stack
      {
        name: 'Meera Joshi',
        email: 'meera@hackmate.dev',
        password: 'Student@123',
        college: 'COEP Pune',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'Full-stack MERN developer with a passion for building clean RESTful APIs and real-time dashboards.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Meera',
        skills: [
          { name: 'React', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Advanced' },
          { name: 'MongoDB', proficiency: 'Advanced' },
          { name: 'Express.js', proficiency: 'Advanced' },
        ],
        interests: ['EdTech', 'Social Impact Tech', 'Full Stack'],
        preferredRoles: ['Full Stack Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 16 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 12 - Web3
      {
        name: 'Arjun Reddy',
        email: 'arjun@hackmate.dev',
        password: 'Student@123',
        college: 'CBIT Hyderabad',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'Smart contract engineer creating decentralized finance protocols with Solidity and Web3.js.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Arjun',
        skills: [
          { name: 'Solidity', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
          { name: 'Node.js', proficiency: 'Intermediate' },
          { name: 'Cryptography', proficiency: 'Advanced' },
        ],
        interests: ['Web3 & Cryptography', 'DeFi', 'Consensus Mechanisms'],
        preferredRoles: ['Blockchain Developer', 'Smart Contract Auditor'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 4 },
      },
      // Student 13 - UI/UX
      {
        name: 'Riya Sen',
        email: 'riya@hackmate.dev',
        password: 'Student@123',
        college: 'IIT Guwahati',
        year: '3rd Year',
        branch: 'Design',
        bio: 'Product designer focusing on human empathy, accessibility, and playful micro-animations.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Riya',
        skills: [
          { name: 'UI/UX', proficiency: 'Advanced' },
          { name: 'Figma', proficiency: 'Advanced' },
          { name: 'CSS', proficiency: 'Intermediate' },
          { name: 'Three.js', proficiency: 'Intermediate' },
        ],
        interests: ['Gamification', 'EdTech', 'User Research'],
        preferredRoles: ['UI/UX Designer'],
        availability: { type: 'Flexible', hoursPerWeek: 15 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 14 - Cloud
      {
        name: 'Siddharth Malhotra',
        email: 'siddharth@hackmate.dev',
        password: 'Student@123',
        college: 'NSUT Delhi',
        year: '4th Year',
        branch: 'Information Technology',
        bio: 'Multi-cloud engineer automating infrastructure with Terraform, AWS, and serverless architectures.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Siddharth',
        skills: [
          { name: 'AWS', proficiency: 'Advanced' },
          { name: 'Docker', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Intermediate' },
          { name: 'Kubernetes', proficiency: 'Intermediate' },
        ],
        interests: ['Cloud Architecture', 'Sustainability', 'DevOps'],
        preferredRoles: ['DevOps / Cloud Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 16 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 15 - ML / Computer Vision
      {
        name: 'Pooja Hegde',
        email: 'pooja@hackmate.dev',
        password: 'Student@123',
        college: 'SRM University',
        year: '3rd Year',
        branch: 'AI & Data Science',
        bio: 'Computer vision specialist working on real-time object tracking, OpenCV, and edge AI models.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Pooja',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'Computer Vision', proficiency: 'Advanced' },
          { name: 'PyTorch', proficiency: 'Intermediate' },
        ],
        interests: ['Artificial Intelligence', 'Healthcare', 'Robotics'],
        preferredRoles: ['ML / AI Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 22 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 16 - Java Backend
      {
        name: 'Aditya Choudhury',
        email: 'aditya@hackmate.dev',
        password: 'Student@123',
        college: 'KIIT Bhubaneswar',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'Enterprise backend developer building Spring Boot APIs with strong object-oriented principles.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Aditya',
        skills: [
          { name: 'Java', proficiency: 'Advanced' },
          { name: 'PostgreSQL', proficiency: 'Advanced' },
          { name: 'Docker', proficiency: 'Intermediate' },
          { name: 'React', proficiency: 'Beginner' },
        ],
        interests: ['FinTech', 'High Throughput Systems', 'Enterprise Tech'],
        preferredRoles: ['Backend Developer'],
        availability: { type: 'Weekdays', hoursPerWeek: 14 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 17 - Data Analyst
      {
        name: 'Shreya Ghosh',
        email: 'shreya@hackmate.dev',
        password: 'Student@123',
        college: 'Jadavpur University',
        year: '3rd Year',
        branch: 'Information Technology',
        bio: 'Data storyteller translating unstructured datasets into compelling visual dashboards.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Shreya',
        skills: [
          { name: 'Data Analysis', proficiency: 'Advanced' },
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'PostgreSQL', proficiency: 'Intermediate' },
          { name: 'FastAPI', proficiency: 'Intermediate' },
        ],
        interests: ['FinTech', 'Data Visualization', 'Sustainability'],
        preferredRoles: ['Data Analyst', 'Backend Developer'],
        availability: { type: 'Flexible', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 18 - 3D Web
      {
        name: 'Varun Nair',
        email: 'varun@hackmate.dev',
        password: 'Student@123',
        college: 'Amrita Vishwa Vidyapeetham',
        year: '2nd Year',
        branch: 'Computer Science',
        bio: 'Creative technologist building interactive 3D WebGL experiences with Three.js and shaders.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Varun',
        skills: [
          { name: 'Three.js', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Advanced' },
          { name: 'UI/UX', proficiency: 'Intermediate' },
          { name: 'JavaScript', proficiency: 'Advanced' },
        ],
        interests: ['Gamification', 'EdTech', 'Interactive 3D'],
        preferredRoles: ['Frontend Developer', 'Creative Technologist'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 19 - Frontend React
      {
        name: 'Kriti Sanon',
        email: 'kriti@hackmate.dev',
        password: 'Student@123',
        college: 'Thapar University',
        year: '3rd Year',
        branch: 'Computer Science',
        bio: 'React and TypeScript wizard passionate about state management, animations, and accessible UI.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kriti',
        skills: [
          { name: 'React', proficiency: 'Advanced' },
          { name: 'TypeScript', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Intermediate' },
          { name: 'UI/UX', proficiency: 'Intermediate' },
        ],
        interests: ['Full Stack Web', 'Design Systems', 'Healthcare'],
        preferredRoles: ['Frontend Developer'],
        availability: { type: 'Flexible', hoursPerWeek: 16 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 20 - Systems / Rust
      {
        name: 'Rahul Dravid',
        email: 'rahul@hackmate.dev',
        password: 'Student@123',
        college: 'VNIT Nagpur',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'Systems programmer writing memory-safe, blazing fast Rust micro-engines and WebAssembly modules.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rahul',
        skills: [
          { name: 'Rust', proficiency: 'Advanced' },
          { name: 'C++', proficiency: 'Advanced' },
          { name: 'Python', proficiency: 'Intermediate' },
          { name: 'Linux', proficiency: 'Advanced' },
        ],
        interests: ['Low-level Systems', 'WebAssembly', 'Cryptographic Proofs'],
        preferredRoles: ['Systems Engineer', 'Backend Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 4 },
      },
      // Student 21 - Generative AI
      {
        name: 'Natasha Rao',
        email: 'natasha@hackmate.dev',
        password: 'Student@123',
        college: 'IIIT Delhi',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'AI researcher working on generative agents, RAG architectures, and fine-tuned open weights.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Natasha',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'NLP', proficiency: 'Advanced' },
          { name: 'PyTorch', proficiency: 'Advanced' },
        ],
        interests: ['Artificial Intelligence', 'Large Language Models', 'Research'],
        preferredRoles: ['ML / AI Engineer', 'AI Researcher'],
        availability: { type: 'Weekends', hoursPerWeek: 24 },
        experience: { hackathonsAttended: 6 },
      },
      // Student 22 - IoT / Hardware
      {
        name: 'Yashwant Deshmukh',
        email: 'yashwant@hackmate.dev',
        password: 'Student@123',
        college: 'VJTI Mumbai',
        year: '3rd Year',
        branch: 'Electrical Engineering',
        bio: 'Hardware-software bridge builder connecting sensors, microcontrollers, and IoT telemetry.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Yashwant',
        skills: [
          { name: 'IoT', proficiency: 'Advanced' },
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'C++', proficiency: 'Intermediate' },
          { name: 'Data Analysis', proficiency: 'Intermediate' },
        ],
        interests: ['Sustainability', 'Clean Energy', 'Hardware Prototyping'],
        preferredRoles: ['IoT Engineer', 'Embedded Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 23 - QA
      {
        name: 'Preeti Desai',
        email: 'preeti@hackmate.dev',
        password: 'Student@123',
        college: 'DA-IICT Gandhinagar',
        year: '3rd Year',
        branch: 'Information Technology',
        bio: 'Quality engineering enthusiast writing robust end-to-end integration test suites.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Preeti',
        skills: [
          { name: 'JavaScript', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
          { name: 'Node.js', proficiency: 'Intermediate' },
          { name: 'Python', proficiency: 'Intermediate' },
        ],
        interests: ['Software Reliability', 'EdTech', 'Full Stack'],
        preferredRoles: ['QA Engineer', 'Full Stack Developer'],
        availability: { type: 'Flexible', hoursPerWeek: 15 },
        experience: { hackathonsAttended: 1 },
      },
      // Student 24 - FinTech
      {
        name: 'Kunal Shah',
        email: 'kunal@hackmate.dev',
        password: 'Student@123',
        college: 'NMIMS Mumbai',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'FinTech hacker interested in payment gateways, algorithmic execution, and algorithmic trading.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kunal',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'FastAPI', proficiency: 'Advanced' },
          { name: 'PostgreSQL', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
        ],
        interests: ['FinTech', 'Quantitative Finance', 'Financial Inclusion'],
        preferredRoles: ['Backend Developer', 'Full Stack Developer'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 5 },
      },
      // Student 25 - HealthTech
      {
        name: 'Deepa Karmakar',
        email: 'deepa@hackmate.dev',
        password: 'Student@123',
        college: 'IIT Kharagpur',
        year: '4th Year',
        branch: 'Biomedical & CS',
        bio: 'Applying computer vision and AI models to medical imaging and diagnostic assistive workflows.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Deepa',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'Flutter', proficiency: 'Intermediate' },
          { name: 'UI/UX', proficiency: 'Intermediate' },
        ],
        interests: ['Healthcare', 'Artificial Intelligence', 'Mobile Health'],
        preferredRoles: ['ML / AI Engineer', 'Bioinformatics Specialist'],
        availability: { type: 'Weekends', hoursPerWeek: 22 },
        experience: { hackathonsAttended: 4 },
      },
      // Student 26 - Full Stack
      {
        name: 'Amit Kumar',
        email: 'amit@hackmate.dev',
        password: 'Student@123',
        college: 'Jamia Millia Islamia',
        year: '3rd Year',
        branch: 'Computer Science',
        bio: 'Web architect passionate about MongoDB aggregate pipelines, Express backends, and React.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Amit',
        skills: [
          { name: 'MongoDB', proficiency: 'Advanced' },
          { name: 'Node.js', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
          { name: 'Docker', proficiency: 'Intermediate' },
        ],
        interests: ['Full Stack Web', 'Cloud Infrastructure', 'Sustainability'],
        preferredRoles: ['Full Stack Developer'],
        availability: { type: 'Flexible', hoursPerWeek: 16 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 27 - ML
      {
        name: 'Bhavya Swaminathan',
        email: 'bhavya@hackmate.dev',
        password: 'Student@123',
        college: 'SASTRA University',
        year: '3rd Year',
        branch: 'AI & Data Science',
        bio: 'Speech recognition and multimodal machine learning models using PyTorch and Hugging Face.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Bhavya',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'NLP', proficiency: 'Intermediate' },
          { name: 'FastAPI', proficiency: 'Intermediate' },
        ],
        interests: ['Artificial Intelligence', 'Multimodal AI', 'Assistive Tech'],
        preferredRoles: ['ML / AI Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 28 - Cloud Security
      {
        name: 'Nikhil Kamath',
        email: 'nikhil@hackmate.dev',
        password: 'Student@123',
        college: 'PES University Bangalore',
        year: '4th Year',
        branch: 'Information Science',
        bio: 'Cloud security architect and penetration tester ensuring zero vulnerabilities across AWS and K8s.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Nikhil',
        skills: [
          { name: 'Cybersecurity', proficiency: 'Advanced' },
          { name: 'AWS', proficiency: 'Advanced' },
          { name: 'Kubernetes', proficiency: 'Intermediate' },
          { name: 'Python', proficiency: 'Intermediate' },
        ],
        interests: ['Cloud Security', 'DevSecOps', 'Threat Intelligence'],
        preferredRoles: ['Cybersecurity Analyst', 'DevOps / Cloud Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 18 },
        experience: { hackathonsAttended: 3 },
      },
      // Student 29 - Creative Tech
      {
        name: 'Shruti Haasan',
        email: 'shruti@hackmate.dev',
        password: 'Student@123',
        college: 'Srishti Institute of Art, Design and Tech',
        year: '3rd Year',
        branch: 'New Media Design',
        bio: 'Creative technologist blending Three.js 3D models with modern UI/UX for immersive web games.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Shruti',
        skills: [
          { name: 'UI/UX', proficiency: 'Advanced' },
          { name: 'Three.js', proficiency: 'Advanced' },
          { name: 'React', proficiency: 'Intermediate' },
          { name: 'Figma', proficiency: 'Advanced' },
        ],
        interests: ['Gamification', 'Interactive Art', 'EdTech'],
        preferredRoles: ['UI/UX Designer', 'Creative Technologist'],
        availability: { type: 'Flexible', hoursPerWeek: 15 },
        experience: { hackathonsAttended: 2 },
      },
      // Student 30 - ML / Deep Learning
      {
        name: 'Kabir Verma',
        email: 'kabir@hackmate.dev',
        password: 'Student@123',
        college: 'PES University Bangalore',
        year: '4th Year',
        branch: 'Computer Science',
        bio: 'Competitive ML practitioner and Kaggle Master building neural networks and Python data pipelines.',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kabir',
        skills: [
          { name: 'Python', proficiency: 'Advanced' },
          { name: 'Machine Learning', proficiency: 'Advanced' },
          { name: 'Deep Learning', proficiency: 'Advanced' },
          { name: 'MongoDB', proficiency: 'Intermediate' },
        ],
        interests: ['Artificial Intelligence', 'Data Science', 'Automated ML'],
        preferredRoles: ['ML / AI Engineer', 'Data Scientist'],
        availability: { type: 'Weekends', hoursPerWeek: 25 },
        experience: { hackathonsAttended: 5 },
      },
    ];

    console.log(`[Seed] Creating ${studentData.length} students...`);
    const createdStudents = await User.create(studentData);
    console.log('[Seed] Students created successfully.');

    // Helper map of students by email
    const studentMap = {};
    createdStudents.forEach(s => {
      studentMap[s.email] = s;
    });

    // 3. COMPETITIONS (6 records)
    const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const competitionData = [
      {
        title: 'Smart India AI Hackathon 2026',
        description: 'Design and deploy state-of-the-art AI-powered assistive systems addressing real-world civic challenges in India. Teams will build responsive web apps powered by deep learning models.',
        organizer: 'Ministry of Education & HackMate',
        domain: 'Artificial Intelligence',
        tags: ['AI', 'Python', 'Machine Learning', 'Full Stack'],
        requiredSkills: ['React', 'Node.js', 'Python', 'Machine Learning', 'MongoDB'],
        teamSize: { min: 2, max: 4 },
        deadline: futureDate(25),
        prizePool: '₹2,50,000',
        bannerUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
      },
      {
        title: 'FinTech Disrupt 2026',
        description: 'Reimagine financial inclusion, fraud detection, and micro-investing platforms for the next billion users using robust web architectures and data intelligence.',
        organizer: 'National Payments Guild',
        domain: 'FinTech',
        tags: ['FinTech', 'Data Analysis', 'Web', 'FastAPI'],
        requiredSkills: ['React', 'Python', 'FastAPI', 'PostgreSQL', 'Data Analysis'],
        teamSize: { min: 2, max: 4 },
        deadline: futureDate(40),
        prizePool: '₹1,50,000',
        bannerUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200&auto=format&fit=crop&q=80',
      },
      {
        title: 'HealthTech Innovators 2026',
        description: 'Bridge remote diagnostic gaps through cross-platform mobile telemetry, lightweight on-device AI algorithms, and empathetic clinical design.',
        organizer: 'Health Guild India',
        domain: 'Healthcare',
        tags: ['HealthTech', 'Mobile', 'AI', 'UI/UX'],
        requiredSkills: ['Flutter', 'Node.js', 'Python', 'Machine Learning', 'UI/UX'],
        teamSize: { min: 2, max: 3 },
        deadline: futureDate(18),
        prizePool: '₹1,00,000',
        bannerUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80',
      },
      {
        title: 'Web3 & Zero-Knowledge Challenge',
        description: 'Construct decentralized verifiability protocols, zero-knowledge voting privacy pools, and tamper-proof asset distribution contracts.',
        organizer: 'Polygon & Ethereum India',
        domain: 'Web3 & Cryptography',
        tags: ['Blockchain', 'Solidity', 'Smart Contracts', 'Web3'],
        requiredSkills: ['React', 'Solidity', 'Node.js', 'Cryptography'],
        teamSize: { min: 2, max: 4 },
        deadline: futureDate(55),
        prizePool: '₹3,00,000',
        bannerUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200&auto=format&fit=crop&q=80',
      },
      {
        title: 'CleanTech Sustainability Sprint',
        description: 'Empower carbon tracking, micro-grid energy balancing, and renewable resource forecasting with IoT device telemetry and predictive analytics.',
        organizer: 'Clean Earth Alliance',
        domain: 'Sustainability',
        tags: ['IoT', 'CleanTech', 'Data Analysis', 'Green Energy'],
        requiredSkills: ['Python', 'IoT', 'React', 'Data Analysis', 'MongoDB'],
        teamSize: { min: 2, max: 4 },
        deadline: futureDate(12),
        prizePool: '₹1,20,000',
        bannerUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1200&auto=format&fit=crop&q=80',
      },
      {
        title: 'EduTech Gamification Jam',
        description: 'Transform complex STEM conceptual learning into playful, interactive 3D simulations and collaborative problem-solving games.',
        organizer: 'NextGen Academy',
        domain: 'EdTech',
        tags: ['Education', 'Gamification', 'Interactive 3D', 'UI/UX'],
        requiredSkills: ['React', 'UI/UX', 'Node.js', 'Three.js'],
        teamSize: { min: 2, max: 3 },
        deadline: futureDate(35),
        prizePool: '₹80,000',
        bannerUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&auto=format&fit=crop&q=80',
      },
    ];

    console.log(`[Seed] Creating ${competitionData.length} competitions...`);
    const createdCompetitions = await Competition.create(competitionData);
    console.log('[Seed] Competitions created successfully.');

    // Helper map of competitions by title
    const compMap = {};
    createdCompetitions.forEach(c => {
      compMap[c.title] = c;
    });

    // 4. TEAMS (8 records)
    // PRIMARY DEMO TEAM: "NeuralCoders"
    // Competition: Smart India AI Hackathon 2026 (Req: React, Node.js, Python, Machine Learning, MongoDB)
    // Members: Aarav (React, Node.js, MongoDB), Priya (UI/UX, React, CSS)
    // Missing required: Python, Machine Learning!
    const teamData = [
      {
        name: 'NeuralCoders',
        competition: compMap['Smart India AI Hackathon 2026']._id,
        leader: studentMap['aarav@hackmate.dev']._id,
        description: 'Building an intelligent multimodal civic complaints triage assistant for Indian municipalities.',
        members: [
          { user: studentMap['aarav@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['priya@hackmate.dev']._id, role: 'UI/UX Lead' },
        ],
        status: 'recruiting',
      },
      {
        name: 'FinVision',
        competition: compMap['FinTech Disrupt 2026']._id,
        leader: studentMap['kunal@hackmate.dev']._id,
        description: 'Algorithmic micro-saving engine with automated portfolio rebalancing.',
        members: [
          { user: studentMap['kunal@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['shreya@hackmate.dev']._id, role: 'Data Analyst' },
        ],
        status: 'recruiting',
      },
      {
        name: 'VitalSync',
        competition: compMap['HealthTech Innovators 2026']._id,
        leader: studentMap['sneha@hackmate.dev']._id,
        description: 'Real-time telemetry and triage mobile application for remote rural health clinics.',
        members: [
          { user: studentMap['sneha@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['deepa@hackmate.dev']._id, role: 'HealthTech AI' },
        ],
        status: 'recruiting',
      },
      {
        name: 'BlockGuardians',
        competition: compMap['Web3 & Zero-Knowledge Challenge']._id,
        leader: studentMap['arjun@hackmate.dev']._id,
        description: 'Trustless zero-knowledge payroll streaming protocol for cross-border teams.',
        members: [
          { user: studentMap['arjun@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['vikram@hackmate.dev']._id, role: 'Security Auditor' },
        ],
        status: 'recruiting',
      },
      {
        name: 'EcoGrid',
        competition: compMap['CleanTech Sustainability Sprint']._id,
        leader: studentMap['yashwant@hackmate.dev']._id,
        description: 'Smart IoT rooftop solar generation balancer with peer-to-peer carbon offset trading.',
        members: [
          { user: studentMap['yashwant@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['amit@hackmate.dev']._id, role: 'Backend Engineer' },
        ],
        status: 'recruiting',
      },
      {
        name: 'MindQuest',
        competition: compMap['EduTech Gamification Jam']._id,
        leader: studentMap['varun@hackmate.dev']._id,
        description: 'Interactive 3D molecular biology gamified sandbox for secondary school students.',
        members: [
          { user: studentMap['varun@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['riya@hackmate.dev']._id, role: 'Design Lead' },
        ],
        status: 'recruiting',
      },
      {
        name: 'DeepPulse',
        competition: compMap['Smart India AI Hackathon 2026']._id,
        leader: studentMap['neha@hackmate.dev']._id,
        description: 'Conversational vernacular voice bot for grievance resolution in public services.',
        members: [
          { user: studentMap['neha@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['kabir@hackmate.dev']._id, role: 'ML Engineer' },
        ],
        status: 'recruiting',
      },
      {
        name: 'QuantumShift',
        competition: compMap['FinTech Disrupt 2026']._id,
        leader: studentMap['tanmay@hackmate.dev']._id,
        description: 'High-frequency fraud signal detector running on concurrent event streaming.',
        members: [
          { user: studentMap['tanmay@hackmate.dev']._id, role: 'Leader' },
          { user: studentMap['ishaan@hackmate.dev']._id, role: 'Quant Analyst' },
        ],
        status: 'recruiting',
      },
    ];

    console.log(`[Seed] Creating ${teamData.length} teams...`);
    const createdTeams = await Team.create(teamData);
    console.log('[Seed] Teams created successfully.');

    // Helper map of teams by name
    const teamNameMap = {};
    createdTeams.forEach(t => {
      teamNameMap[t.name] = t;
    });

    // 5. INVITATIONS (5 records with mixed statuses)
    const invitationData = [
      // 1. Pending invite sent from BlockGuardians to Divya Nair
      {
        team: teamNameMap['BlockGuardians']._id,
        competition: compMap['Web3 & Zero-Knowledge Challenge']._id,
        inviter: studentMap['arjun@hackmate.dev']._id,
        invitee: studentMap['divya@hackmate.dev']._id,
        status: 'pending',
        message: 'Hey Divya, we need a strong React developer to build the frontend dashboard for BlockGuardians!',
      },
      // 2. Accepted invite on EcoGrid by Ananya Iyer
      {
        team: teamNameMap['EcoGrid']._id,
        competition: compMap['CleanTech Sustainability Sprint']._id,
        inviter: studentMap['yashwant@hackmate.dev']._id,
        invitee: studentMap['ananya@hackmate.dev']._id,
        status: 'accepted',
        message: 'Hi Ananya, your cloud & docker skills would be amazing for EcoGrid!',
        respondedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      // 3. Rejected invite on FinVision by Kriti Sanon
      {
        team: teamNameMap['FinVision']._id,
        competition: compMap['FinTech Disrupt 2026']._id,
        inviter: studentMap['kunal@hackmate.dev']._id,
        invitee: studentMap['kriti@hackmate.dev']._id,
        status: 'rejected',
        message: 'Hi Kriti, join FinVision for the frontend client!',
        respondedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      // 4. Pending invite on MindQuest to Shruti Haasan
      {
        team: teamNameMap['MindQuest']._id,
        competition: compMap['EduTech Gamification Jam']._id,
        inviter: studentMap['varun@hackmate.dev']._id,
        invitee: studentMap['shruti@hackmate.dev']._id,
        status: 'pending',
        message: 'Shruti, your 3D modeling and creative tech background would make MindQuest stand out!',
      },
      // 5. Accepted invite on VitalSync by Meera Joshi
      {
        team: teamNameMap['VitalSync']._id,
        competition: compMap['HealthTech Innovators 2026']._id,
        inviter: studentMap['sneha@hackmate.dev']._id,
        invitee: studentMap['meera@hackmate.dev']._id,
        status: 'accepted',
        message: 'Meera, would love your backend expertise on VitalSync!',
        respondedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ];

    console.log(`[Seed] Creating ${invitationData.length} invitations...`);
    await Invitation.create(invitationData);
    console.log('[Seed] Invitations created successfully.');

    const totalRecords =
      1 +
      studentData.length +
      competitionData.length +
      teamData.length +
      invitationData.length;

    console.log('\n================================================================');
    console.log(`🎉 SEEDING COMPLETED: ${totalRecords} TOTAL RECORDS INSERTED`);
    console.log('================================================================');
    console.log('📌 DEMO CREDENTIALS:');
    console.log('----------------------------------------------------------------');
    console.log('1. ADMIN ACCOUNT:');
    console.log('   Email:    admin@hackmate.dev');
    console.log('   Password: Admin@123');
    console.log('   Role:     admin');
    console.log('');
    console.log('2. DEMO STUDENT (Team Leader with Missing Skills):');
    console.log('   Email:    aarav@hackmate.dev');
    console.log('   Password: Student@123');
    console.log('   Team:     NeuralCoders (in Smart India AI Hackathon 2026)');
    console.log('   Skills:   React, Node.js, MongoDB (Missing: Python, Machine Learning)');
    console.log('');
    console.log('3. DEMO CANDIDATE (ML / Python Expert to be invited):');
    console.log('   Email:    rohan@hackmate.dev');
    console.log('   Password: Student@123');
    console.log('   Skills:   Python, Machine Learning, PyTorch, Data Analysis');
    console.log('================================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]', error);
    process.exit(1);
  }
}

seedDatabase();
