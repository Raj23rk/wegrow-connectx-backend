import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Brand } from '../models/Brand.js';
import { Channel } from '../models/Channel.js';
import { Message } from '../models/Message.js';
import { Chat } from '../models/Chat.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { FileAsset } from '../models/FileAsset.js';
import { Activity } from '../models/Activity.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const seed = async () => {
  await connectDB();
  console.log('[Seed] Clearing existing WeGrow ConnectX collections...');

  await Promise.all([
    User.deleteMany({}),
    Brand.deleteMany({}),
    Channel.deleteMany({}),
    Message.deleteMany({}),
    Chat.deleteMany({}),
    CalendarEvent.deleteMany({}),
    FileAsset.deleteMany({}),
    Activity.deleteMany({})
  ]);

  console.log('[Seed] Creating Brands...');
  const brands = await Brand.insertMany([
    {
      id: 'wegrow',
      name: 'WeGrow',
      short: 'WG',
      color: '#2F7D4F',
      description: 'Unified ecosystem, enterprise management and cross-brand platform'
    },
    {
      id: 'skillcampus',
      name: 'SkillCampus',
      short: 'SC',
      color: '#3A47C4',
      description: 'Technical upskilling, industry bootcamps and student career enablement'
    },
    {
      id: 'bschool',
      name: 'BSchool',
      short: 'BS',
      color: '#8E2C3C',
      description: 'Executive management, leadership excellence and business education'
    }
  ]);

  console.log('[Seed] Creating Users...');
  const adminUser = await User.create({
    name: 'ConnectX Admin',
    email: 'admin@wegrow.in',
    password: 'Admin@123',
    title: 'Platform Administrator',
    department: 'Management',
    empId: 'WG-0001',
    phone: '9000000000',
    branch: 'WeGrow Corporate HQ',
    baseSalary: 150000,
    dateOfJoining: '2025-01-01',
    staffRole: 'ADMIN',
    brands: ['wegrow', 'skillcampus', 'bschool'],
    role: 'admin',
    color: '#0A2A8C',
    status: 'available',
    statusMessage: 'System operational'
  });

  const staffData = [
    // Sivakasi Branch
    {
      name: 'Ashokkumar M',
      email: 'ak45ashokkumar@gmail.com',
      password: 'WG@Aka5#Rx93',
      phone: '9025977171',
      role: 'admin',
      staffRole: 'ADMIN',
      title: 'Incharger',
      department: 'Campus Administration',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 19000,
      dateOfJoining: '2026-05-20',
      empId: 'WG-EMP-001',
      brands: ['bschool', 'wegrow'],
      color: '#0A2A8C',
      status: 'available',
      statusMessage: 'Incharge - Sivakasi Campus 3.0'
    },
    {
      name: 'DEVIPRIYA S',
      email: 'devisudalai2003@gmail.com',
      password: 'WG@Dev8!Mx39',
      phone: '7708406689',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Operations',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 19000,
      dateOfJoining: '2026-01-08',
      empId: 'WG-EMP-002',
      brands: ['bschool', 'wegrow'],
      color: '#9C27B0',
      status: 'available',
      statusMessage: 'Active at Sivakasi B-School Desk'
    },
    {
      name: 'Dr.Lakshmipriya',
      email: 'lakshmipriya@psr.edu.in',
      empId: 'WG26002',
      password: 'WG@Lak5$Rt39',
      phone: '6383039802',
      role: 'admin',
      staffRole: 'GM',
      title: 'General Manager / Management',
      department: 'Executive Management',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 47904,
      dateOfJoining: '2026-01-01',
      brands: ['wegrow', 'skillcampus', 'bschool'],
      color: '#2E7D32',
      status: 'available',
      statusMessage: 'General Management & Strategy'
    },
    {
      name: 'GOPINATH C',
      email: 'srisaigopi31@gmail.com',
      password: '12345678',
      phone: '9344722769',
      role: 'admin',
      staffRole: 'HR_MANAGER',
      title: 'HR Manager',
      department: 'Human Resources',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 23000,
      dateOfJoining: '2026-09-07',
      empId: 'WG-EMP-004',
      brands: ['wegrow', 'bschool', 'skillcampus'],
      color: '#C2185B',
      status: 'available',
      statusMessage: 'HR & Personnel Desk'
    },
    {
      name: 'Ajith kumar',
      email: 'ajithkumar.bba.anjac@gmail.com',
      password: 'WG@Aji4#Qx82',
      phone: '7598951588',
      role: 'admin',
      staffRole: 'MANAGER',
      title: 'Manager',
      department: 'Campus Management',
      branch: 'WeGrow Skill Campus – Sivakasi Branch 1.0',
      baseSalary: 25000,
      dateOfJoining: '2025-12-26',
      empId: 'WG-EMP-005',
      brands: ['skillcampus', 'wegrow'],
      color: '#1565C0',
      status: 'available',
      statusMessage: 'Skill Campus 1.0 Manager Desk'
    },
    {
      name: 'LAKSHMIPRIYA S',
      email: 'lakshmipriya.srbe@gmail.com',
      password: 'WG@Lak4!Qz71',
      phone: '7639109843',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Operations',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 19000,
      dateOfJoining: '2026-05-07',
      empId: 'WG-EMP-006',
      brands: ['bschool', 'wegrow'],
      color: '#00897B',
      status: 'available',
      statusMessage: 'B-School Operations'
    },
    {
      name: 'Mareeswaran J',
      email: 'jsmareeswaran47@gmail.com',
      password: 'WG@Jsm3$Qn67',
      phone: '6385817055',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Marketing Staff',
      department: 'Marketing & Outreach',
      branch: 'WeGrow Skill Campus – Sivakasi Branch 1.0',
      baseSalary: 14000,
      dateOfJoining: '2026-09-16',
      empId: 'WG-EMP-007',
      brands: ['skillcampus', 'wegrow'],
      color: '#E65100',
      status: 'available',
      statusMessage: 'Outreach & Student Enrollments'
    },
    {
      name: 'MUTHUSELVI P',
      email: 'muthuselvip04@gmail.com',
      password: 'WG@Mut9$Kr26',
      phone: '9597845037',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Operations',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 14000,
      dateOfJoining: '2026-05-16',
      empId: 'WG-EMP-008',
      brands: ['bschool', 'wegrow'],
      color: '#8E24AA',
      status: 'available',
      statusMessage: 'Active at B-School 3.0'
    },
    {
      name: 'NANDHAKUMAR E',
      email: 'nandhakumar19052005@gmail.com',
      password: 'WG@Nan3!Vz76',
      phone: '6369840813',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Operations Support',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 5000,
      dateOfJoining: '2026-01-01',
      empId: 'WG-EMP-009',
      brands: ['bschool', 'wegrow'],
      color: '#546E7A',
      status: 'available',
      statusMessage: 'Support & Assistance'
    },
    {
      name: 'Dr.Pandiselvam P',
      email: 'pandiselvam.pps@gmail.com',
      password: 'selvaoct10',
      phone: '6381543243',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Faculty Member',
      department: 'Faculty & Research',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 8000,
      dateOfJoining: '2026-09-28',
      empId: 'WG-EMP-010',
      brands: ['bschool', 'wegrow'],
      color: '#3949AB',
      status: 'available',
      statusMessage: 'Academic Lectures & Research'
    },
    {
      name: 'RAJAVALLI K',
      email: 'mkrv0617@gmail.com',
      password: 'MkRv@0617',
      phone: '6382976368',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Operations',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 13000,
      dateOfJoining: '2026-08-31',
      empId: 'WG-EMP-011',
      brands: ['bschool', 'wegrow'],
      color: '#D81B60',
      status: 'available',
      statusMessage: 'Campus Coordination'
    },
    {
      name: 'Rajkumar A',
      email: 'kumarrk23dev@gmail.com',
      password: 'Raj@2310',
      phone: '6380629995',
      role: 'admin',
      staffRole: 'MANAGER',
      title: 'Manager - Software Developer',
      department: 'Engineering & Technology',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 23000,
      dateOfJoining: '2026-07-13',
      empId: 'WG-EMP-012',
      brands: ['wegrow', 'skillcampus', 'bschool'],
      color: '#1E88E5',
      status: 'available',
      statusMessage: 'Full-Stack Developer & Tech Lead'
    },
    {
      name: 'SHIEK ABDULLA M',
      email: 'www.shiekabdulla78@gmail.com',
      empId: 'WG-EMP-022',
      password: 'WG@Shi5#Qx72',
      phone: '9094511116',
      role: 'admin',
      staffRole: 'ADMIN',
      title: 'Incharger',
      department: 'Operations & Management',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 23750,
      dateOfJoining: '2026-01-01',
      brands: ['bschool', 'wegrow'],
      color: '#43A047',
      status: 'available',
      statusMessage: 'Branch Incharger - B-School'
    },
    {
      name: 'SUBHASHINI S',
      email: 'sgssubhashini@gmail.com',
      password: 'WG@Sgs5#Wp84',
      phone: '9843128769',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Incharger - Enrollment',
      department: 'Admissions & Enrollment',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 14000,
      dateOfJoining: '2026-07-01',
      empId: 'WG-EMP-014',
      brands: ['bschool', 'wegrow'],
      color: '#FB8C00',
      status: 'available',
      statusMessage: 'Student Admissions Desk'
    },
    {
      name: 'Dr.Thavabalan P',
      email: 'dr.thavabalan@gmail.com',
      empId: 'WG26001',
      password: 'WG@Tha7!Nx58',
      phone: '9952337331',
      role: 'admin',
      staffRole: 'MD',
      title: 'Managing Director',
      department: 'Executive Leadership',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 143043,
      dateOfJoining: '2026-01-01',
      brands: ['wegrow', 'skillcampus', 'bschool'],
      color: '#6A1B9A',
      status: 'available',
      statusMessage: 'Managing Director - WeGrow Ecosystem'
    },
    {
      name: 'Vijayakumar M',
      email: 'vijay909232@gmail.com',
      empId: 'WG-EMP-023',
      password: 'Vijay@2004',
      phone: '9092322803',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Software Developer',
      department: 'Engineering & Technology',
      branch: 'WeGrow B School – Sivakasi Branch 3.0',
      baseSalary: 19000,
      dateOfJoining: '2026-10-01',
      brands: ['wegrow', 'skillcampus', 'bschool'],
      color: '#039BE5',
      status: 'available',
      statusMessage: 'Building WeGrow ConnectX'
    },
    {
      name: 'RAGUL B',
      email: 'euginrahul@gmail.com',
      empId: 'WG-EMP-024',
      password: 'WG@Eug4#Rx82',
      phone: '7010619201',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Video Editor',
      department: 'Media & Content Creative',
      branch: 'WeGrow Skill Campus – Sivakasi Branch 1.0',
      baseSalary: 12000,
      dateOfJoining: '2026-10-05',
      brands: ['skillcampus', 'wegrow'],
      color: '#7CB342',
      status: 'available',
      statusMessage: 'Video Production & Editing'
    },

    // Srivilliputhur Branch
    {
      name: 'GEETHA B',
      email: 'geethagurumoorthy93@gmail.com',
      password: 'WG@Gee6!Xp58',
      phone: '9344671317',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Branch Operations',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 12000,
      dateOfJoining: '2026-07-10',
      empId: 'WG-EMP-018',
      brands: ['skillcampus', 'wegrow'],
      color: '#F4511E',
      status: 'available',
      statusMessage: 'Srivilliputhur Branch 2.0'
    },
    {
      name: 'PRABHAKARAN',
      email: 'prabhu1996prabha@gmail.com',
      password: 'WG@Pra9#Tk54',
      phone: '9080118824',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Branch Operations',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 5500,
      dateOfJoining: '2026-09-03',
      empId: 'WG-EMP-019',
      brands: ['skillcampus', 'wegrow'],
      color: '#6D4C41',
      status: 'available',
      statusMessage: 'Branch 2.0 Operations'
    },
    {
      name: 'SUJATHA',
      email: 'sujac1991@gmail.com',
      password: 'WG@Suj4!Nx82',
      phone: '9080150362',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Branch Operations',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 10000,
      dateOfJoining: '2026-07-13',
      empId: 'WG-EMP-020',
      brands: ['skillcampus', 'wegrow'],
      color: '#00ACC1',
      status: 'available',
      statusMessage: 'Srivilliputhur Campus'
    },
    {
      name: 'UMARANI M.s',
      email: 'umarajofficial@gmail.com',
      password: 'WG@Uma8#Lp47',
      phone: '7010750916',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Branch Operations',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 19000,
      dateOfJoining: '2026-06-15',
      empId: 'WG-EMP-021',
      brands: ['skillcampus', 'wegrow'],
      color: '#C0CA33',
      status: 'available',
      statusMessage: 'Skill Campus 2.0 Desk'
    },
    {
      name: 'VIGNESH A',
      email: 'mfvat.vicky@gmail.com',
      password: 'WG@Mfv7#Rt42',
      phone: '6374545878',
      role: 'admin',
      staffRole: 'MANAGER',
      title: 'Branch Manager',
      department: 'Branch Management',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 20000,
      dateOfJoining: '2025-12-22',
      empId: 'WG-EMP-022B',
      brands: ['skillcampus', 'wegrow'],
      color: '#3949AB',
      status: 'available',
      statusMessage: 'Branch Manager - Srivilliputhur 2.0'
    },
    {
      name: 'NAVEEN M',
      email: 'navenn919@gmail.com',
      password: 'WG@Nav6$Qr31',
      phone: '9345758711',
      role: 'member',
      staffRole: 'EMPLOYEE',
      title: 'Staff',
      department: 'Branch Operations',
      branch: 'WeGrow Skill Campus – Srivilliputhur Branch 2.0',
      baseSalary: 12000,
      dateOfJoining: '2026-06-16',
      empId: 'WG-EMP-023B',
      brands: ['skillcampus', 'wegrow'],
      color: '#5E35B1',
      status: 'available',
      statusMessage: 'Srivilliputhur 2.0 Operations'
    }
  ];

  const createdUsers = [adminUser];
  for (const s of staffData) {
    const user = await User.create(s);
    createdUsers.push(user);
  }

  const userMap = {};
  createdUsers.forEach(u => {
    userMap[u.email] = u;
  });

  console.log(`[Seed] Seeded ${createdUsers.length} staff members into database.`);

  console.log('[Seed] Creating Channels...');
  const channelData = [
    // WeGrow Ecosystem
    {
      id: 'wegrow-announcements',
      brandId: 'wegrow',
      name: 'announcements',
      topic: 'Official WeGrow updates, policy announcements and company-wide news',
      isAnnounce: true
    },
    {
      id: 'wegrow-general',
      brandId: 'wegrow',
      name: 'general',
      topic: 'Team updates, discussions and cross-branch collaboration'
    },
    {
      id: 'wegrow-tech-engineering',
      brandId: 'wegrow',
      name: 'tech-engineering',
      topic: 'Software development, ConnectX features and IT infrastructure'
    },
    {
      id: 'wegrow-hr-personnel',
      brandId: 'wegrow',
      name: 'hr-personnel',
      topic: 'HR policies, employee onboarding, attendance and leave'
    },

    // BSchool Channels
    {
      id: 'bschool-announcements',
      brandId: 'bschool',
      name: 'announcements',
      topic: 'B-School Sivakasi 3.0 academic schedules, executive notices and workshops',
      isAnnounce: true
    },
    {
      id: 'bschool-general',
      brandId: 'bschool',
      name: 'general',
      topic: 'B-School faculty and staff coordination'
    },
    {
      id: 'bschool-admissions',
      brandId: 'bschool',
      name: 'admissions',
      topic: 'Candidate registrations, enrollment verification and fee tracking'
    },

    // SkillCampus Channels
    {
      id: 'skillcampus-announcements',
      brandId: 'skillcampus',
      name: 'announcements',
      topic: 'SkillCampus Sivakasi 1.0 & Srivilliputhur 2.0 announcements and drives',
      isAnnounce: true
    },
    {
      id: 'skillcampus-general',
      brandId: 'skillcampus',
      name: 'general',
      topic: 'Trainer coordination, classroom logistics and student projects'
    },
    {
      id: 'skillcampus-media-video',
      brandId: 'skillcampus',
      name: 'media-creatives',
      topic: 'Video editing, course materials and digital content production'
    }
  ];

  const channels = [];
  for (const c of channelData) {
    const ch = await Channel.create({
      ...c,
      createdBy: adminUser._id,
      members: createdUsers.map(u => u._id)
    });
    channels.push(ch);
  }

  console.log('[Seed] Creating Channel Posts & Threaded Discussions...');
  // Post 1: Welcome to WeGrow ConnectX by Dr. Thavabalan MD
  const welcomePost = await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['dr.thavabalan@gmail.com']._id,
    subject: 'Welcome to WeGrow ConnectX Unified Workspace! 🚀',
    text: 'Dear Team,\n\nWelcome to **WeGrow ConnectX**, our dedicated internal platform connecting our entire team across:\n- **WeGrow B School – Sivakasi Branch 3.0**\n- **WeGrow Skill Campus – Sivakasi Branch 1.0**\n- **WeGrow Skill Campus – Srivilliputhur Branch 2.0**\n\nAll staff members now have centralized access to team channels, direct 1:1 chat, meetings, and shared resources.\n\nLet’s work together to achieve our 2026 milestones!\n\nBest regards,\n**Dr. P. Thavabalan**\nManaging Director',
    isImportant: true,
    reactions: [
      { emoji: '🎉', users: [userMap['lakshmipriya@psr.edu.in']._id, userMap['ak45ashokkumar@gmail.com']._id, userMap['kumarrk23dev@gmail.com']._id] },
      { emoji: '🙏', users: [userMap['srisaigopi31@gmail.com']._id, userMap['www.shiekabdulla78@gmail.com']._id, userMap['vijay909232@gmail.com']._id] }
    ],
    replyCount: 3,
    lastReplyAt: new Date(Date.now() - 3600000)
  });

  // Replies to Welcome Post
  await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['lakshmipriya@psr.edu.in']._id,
    parentMessageId: welcomePost._id,
    text: 'Thank you Sir! This unified system will streamline our cross-branch communication immensely.'
  });

  await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['ak45ashokkumar@gmail.com']._id,
    parentMessageId: welcomePost._id,
    text: 'Sivakasi B-School team is completely set up and ready on ConnectX.'
  });

  await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['srisaigopi31@gmail.com']._id,
    parentMessageId: welcomePost._id,
    text: 'HR team is available for any credential or onboarding queries.'
  });

  // Post 2: Tech Engineering
  const techPost = await Message.create({
    channelId: 'wegrow-tech-engineering',
    sender: userMap['kumarrk23dev@gmail.com']._id,
    subject: 'WeGrow ConnectX Full-Stack Platform Deployment Notes',
    text: 'Hi Vijay (@Vijayakumar M) and team,\n\nWe have completed the deployment of our React 18 + Vite frontend and Node.js WebSocket backend!\n\nKey capabilities active:\n1. ⚡ Real-time messaging with Socket.io\n2. 👥 Complete company staff directory with branch details\n3. 📅 Interactive calendar with Google Meet & Zoom links\n4. 🔒 256-bit encrypted role-based permissions\n\nPlease test the direct chat and channel reactions.',
    isImportant: false,
    reactions: [
      { emoji: '🔥', users: [userMap['vijay909232@gmail.com']._id, userMap['dr.thavabalan@gmail.com']._id] },
      { emoji: '💻', users: [userMap['euginrahul@gmail.com']._id] }
    ],
    replyCount: 1,
    lastReplyAt: new Date(Date.now() - 7200000)
  });

  await Message.create({
    channelId: 'wegrow-tech-engineering',
    sender: userMap['vijay909232@gmail.com']._id,
    parentMessageId: techPost._id,
    text: 'Understood Rajkumar! Testing all endpoints and socket events right now. Everything is lightning fast!'
  });

  // Post 3: SkillCampus Creative Video Work
  await Message.create({
    channelId: 'skillcampus-media-video',
    sender: userMap['euginrahul@gmail.com']._id,
    subject: 'SkillCampus Promotional Video & Student Testimonials Update',
    text: 'Hi Ajith sir (@Ajith kumar),\n\nThe new promo video for Sivakasi Skill Campus 1.0 has been edited in 4K with student testimonials. Review link is ready for marketing team review.',
    isImportant: false,
    reactions: [
      { emoji: '🎬', users: [userMap['ajithkumar.bba.anjac@gmail.com']._id, userMap['jsmareeswaran47@gmail.com']._id] }
    ]
  });

  // Post 4: BSchool Admissions
  await Message.create({
    channelId: 'bschool-admissions',
    sender: userMap['sgssubhashini@gmail.com']._id,
    subject: 'Weekly Enrollment Report - Sivakasi B-School 3.0',
    text: 'Good afternoon,\n\nWe have verified 28 new student admissions this week for the upcoming management batch. Document verification is in progress.',
    isImportant: false,
    reactions: [
      { emoji: '👍', users: [userMap['lakshmipriya@psr.edu.in']._id, userMap['www.shiekabdulla78@gmail.com']._id] }
    ]
  });

  console.log('[Seed] Creating Direct & Group Chats...');
  // Chat 1: Dr. Thavabalan & Dr. Lakshmipriya (Executive)
  const chat1 = await Chat.create({
    type: 'direct',
    participants: [userMap['dr.thavabalan@gmail.com']._id, userMap['lakshmipriya@psr.edu.in']._id],
    lastMessage: {
      text: 'Yes Sir, the Sivakasi and Srivilliputhur operational reports are ready.',
      sender: userMap['lakshmipriya@psr.edu.in']._id,
      timestamp: new Date(Date.now() - 1800000)
    }
  });

  await Message.create({
    chatId: chat1._id,
    sender: userMap['dr.thavabalan@gmail.com']._id,
    text: 'Good morning Dr. Lakshmipriya, how are the branch reviews progressing for this quarter?'
  });
  await Message.create({
    chatId: chat1._id,
    sender: userMap['lakshmipriya@psr.edu.in']._id,
    text: 'Good morning Sir! Both Sivakasi B-School and SkillCampus branches are meeting their student enrollment targets.'
  });
  await Message.create({
    chatId: chat1._id,
    sender: userMap['lakshmipriya@psr.edu.in']._id,
    text: 'Yes Sir, the Sivakasi and Srivilliputhur operational reports are ready.'
  });

  // Chat 2: Rajkumar & Vijayakumar (Tech Team)
  const chat2 = await Chat.create({
    type: 'direct',
    participants: [userMap['kumarrk23dev@gmail.com']._id, userMap['vijay909232@gmail.com']._id],
    lastMessage: {
      text: 'Sounds great Rajkumar! I am pushing the latest changes now.',
      sender: userMap['vijay909232@gmail.com']._id,
      timestamp: new Date(Date.now() - 3600000)
    }
  });

  await Message.create({
    chatId: chat2._id,
    sender: userMap['kumarrk23dev@gmail.com']._id,
    text: 'Vijay, please make sure all staff members are verified in MongoDB with their actual phone numbers.'
  });
  await Message.create({
    chatId: chat2._id,
    sender: userMap['vijay909232@gmail.com']._id,
    text: 'Done! All 23 staff details with branch affiliations are completely verified.'
  });
  await Message.create({
    chatId: chat2._id,
    sender: userMap['vijay909232@gmail.com']._id,
    text: 'Sounds great Rajkumar! I am pushing the latest changes now.'
  });

  // Chat 3: Ashokkumar & Shiek Abdulla (Sivakasi Inchargers)
  const chat3 = await Chat.create({
    type: 'direct',
    participants: [userMap['ak45ashokkumar@gmail.com']._id, userMap['www.shiekabdulla78@gmail.com']._id],
    lastMessage: {
      text: 'Classroom schedules for tomorrow are updated on the board.',
      sender: userMap['ak45ashokkumar@gmail.com']._id,
      timestamp: new Date(Date.now() - 5400000)
    }
  });

  await Message.create({
    chatId: chat3._id,
    sender: userMap['www.shiekabdulla78@gmail.com']._id,
    text: 'Hi Ashokkumar, are the classroom facilities prepared for the guest lecture?'
  });
  await Message.create({
    chatId: chat3._id,
    sender: userMap['ak45ashokkumar@gmail.com']._id,
    text: 'Classroom schedules for tomorrow are updated on the board.'
  });

  console.log('[Seed] Creating Calendar Meetings...');
  const now = new Date();
  const startMeeting1 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0);
  const endMeeting1 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0, 0);

  const startMeeting2 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 30, 0);
  const endMeeting2 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 30, 0);

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 0, 0);
  const endTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);

  await CalendarEvent.create({
    title: 'WeGrow Executive Leadership & Branch Inchargers Sync',
    description: 'Quarterly review covering Sivakasi B-School 3.0, Skill Campus 1.0 and Srivilliputhur 2.0 operations.',
    start: startMeeting1,
    end: endMeeting1,
    location: 'WeGrow B-School Boardroom & ConnectX Meet',
    meetingLink: 'https://meet.wegrow.in/executive-sync',
    brandId: 'wegrow',
    organizer: userMap['dr.thavabalan@gmail.com']._id,
    attendees: [
      { user: userMap['dr.thavabalan@gmail.com']._id, status: 'accepted' },
      { user: userMap['lakshmipriya@psr.edu.in']._id, status: 'accepted' },
      { user: userMap['ak45ashokkumar@gmail.com']._id, status: 'accepted' },
      { user: userMap['www.shiekabdulla78@gmail.com']._id, status: 'accepted' },
      { user: userMap['srisaigopi31@gmail.com']._id, status: 'accepted' },
      { user: userMap['kumarrk23dev@gmail.com']._id, status: 'accepted' }
    ]
  });

  await CalendarEvent.create({
    title: 'Software Development & ConnectX Architecture Review',
    description: 'Sprint planning and technical roadmap review with the engineering team.',
    start: startMeeting2,
    end: endMeeting2,
    location: 'Tech Lab / Virtual Room',
    meetingLink: 'https://meet.wegrow.in/tech-sync',
    brandId: 'wegrow',
    organizer: userMap['kumarrk23dev@gmail.com']._id,
    attendees: [
      { user: userMap['kumarrk23dev@gmail.com']._id, status: 'accepted' },
      { user: userMap['vijay909232@gmail.com']._id, status: 'accepted' },
      { user: userMap['euginrahul@gmail.com']._id, status: 'accepted' }
    ]
  });

  await CalendarEvent.create({
    title: 'SkillCampus Srivilliputhur 2.0 & Sivakasi 1.0 Planning Sync',
    description: 'Branch logistics, course schedules and student placement coordination.',
    start: tomorrow,
    end: endTomorrow,
    location: 'ConnectX Conference Room',
    meetingLink: 'https://meet.wegrow.in/skillcampus-planning',
    brandId: 'skillcampus',
    organizer: userMap['ajithkumar.bba.anjac@gmail.com']._id,
    attendees: [
      { user: userMap['ajithkumar.bba.anjac@gmail.com']._id, status: 'accepted' },
      { user: userMap['mfvat.vicky@gmail.com']._id, status: 'accepted' },
      { user: userMap['jsmareeswaran47@gmail.com']._id, status: 'accepted' }
    ]
  });

  console.log('[Seed] Creating Files...');
  await FileAsset.create({
    name: 'WeGrow_Staff_Directory_2026.pdf',
    size: 2150000,
    type: 'application/pdf',
    url: '/uploads/WeGrow_Staff_Directory_2026.pdf',
    brandId: 'wegrow',
    uploader: userMap['dr.thavabalan@gmail.com']._id
  });

  await FileAsset.create({
    name: 'BSchool_Sivakasi_Academic_Calendar.pdf',
    size: 3400000,
    type: 'application/pdf',
    url: '/uploads/BSchool_Sivakasi_Academic_Calendar.pdf',
    brandId: 'bschool',
    uploader: userMap['lakshmipriya@psr.edu.in']._id
  });

  await FileAsset.create({
    name: 'SkillCampus_Course_Catalog_2026.pdf',
    size: 4200000,
    type: 'application/pdf',
    url: '/uploads/SkillCampus_Course_Catalog_2026.pdf',
    brandId: 'skillcampus',
    uploader: userMap['ajithkumar.bba.anjac@gmail.com']._id
  });

  console.log('[Seed] Creating Activities...');
  await Activity.create({
    userId: userMap['lakshmipriya@psr.edu.in']._id,
    actor: userMap['dr.thavabalan@gmail.com']._id,
    type: 'announcement',
    title: 'Managing Director posted a new announcement',
    body: 'Welcome to WeGrow ConnectX Unified Workspace!',
    link: { app: 'teams', targetId: 'wegrow-announcements' }
  });

  await Activity.create({
    userId: userMap['vijay909232@gmail.com']._id,
    actor: userMap['kumarrk23dev@gmail.com']._id,
    type: 'reply',
    title: 'Rajkumar tagged you in tech-engineering',
    body: 'WeGrow ConnectX Full-Stack Platform Deployment Notes',
    link: { app: 'teams', targetId: 'wegrow-tech-engineering' }
  });

  console.log('[Seed] ✅ Database seeding completed successfully with all company staff!');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
