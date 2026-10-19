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
    brands: ['wegrow', 'skillcampus', 'bschool'],
    role: 'admin',
    color: '#0A2A8C',
    status: 'available',
    statusMessage: 'System operational'
  });

  const demoUsers = [
    {
      name: 'Priya Raghavan',
      email: 'priya@wegrow.in',
      password: 'Demo@123',
      title: 'HR Manager',
      department: 'Human Resources',
      empId: 'WG-1001',
      brands: ['wegrow', 'skillcampus', 'bschool'],
      color: '#C2185B',
      status: 'available',
      statusMessage: 'Payroll queries answered till 5 PM'
    },
    {
      name: 'Arjun Mehta',
      email: 'arjun@wegrow.in',
      password: 'Demo@123',
      title: 'Head of Operations',
      department: 'Operations',
      empId: 'WG-1002',
      brands: ['wegrow', 'skillcampus'],
      color: '#1565C0',
      status: 'busy',
      statusMessage: 'Back-to-back reviews today'
    },
    {
      name: 'Kavya Subramanian',
      email: 'kavya@skillcampus.in',
      password: 'Demo@123',
      title: 'Lead Trainer, Data Analytics',
      department: 'Academics',
      empId: 'SC-2011',
      brands: ['skillcampus'],
      color: '#6A1B9A',
      status: 'available',
      statusMessage: 'Preparing Python & SQL labs'
    },
    {
      name: 'Rahul Nair',
      email: 'rahul@bschool.in',
      password: 'Demo@123',
      title: 'Admissions Counsellor',
      department: 'Admissions',
      empId: 'BS-3004',
      brands: ['bschool'],
      color: '#2E7D32',
      status: 'away',
      statusMessage: 'On call with candidates'
    },
    {
      name: 'Meera Iyer',
      email: 'meera@bschool.in',
      password: 'Demo@123',
      title: 'Program Director',
      department: 'BSchool',
      empId: 'BS-3001',
      brands: ['bschool', 'wegrow'],
      color: '#AD1457',
      status: 'dnd',
      statusMessage: 'Presenting to the board until 4 PM'
    },
    {
      name: 'Vikram Singh',
      email: 'vikram@skillcampus.in',
      password: 'Demo@123',
      title: 'Placement Officer',
      department: 'Career Services',
      empId: 'SC-2020',
      brands: ['skillcampus', 'bschool'],
      color: '#EF6C00',
      status: 'brb',
      statusMessage: 'Short coffee break'
    },
    {
      name: 'Ananya Krishnan',
      email: 'ananya@wegrow.in',
      password: 'Demo@123',
      title: 'Marketing Lead',
      department: 'Marketing',
      empId: 'WG-1010',
      brands: ['wegrow', 'skillcampus'],
      color: '#D81B60',
      status: 'available',
      statusMessage: 'ConnectX Campaign launch this week!'
    }
  ];

  const createdUsers = [adminUser];
  for (const u of demoUsers) {
    const user = await User.create(u);
    createdUsers.push(user);
  }

  const userMap = {};
  createdUsers.forEach(u => {
    userMap[u.email] = u;
  });

  console.log('[Seed] Creating Channels...');
  const channelData = [
    // WeGrow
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
      topic: 'Team updates, discussions and cross-brand collaboration'
    },
    {
      id: 'wegrow-operations',
      brandId: 'wegrow',
      name: 'operations',
      topic: 'Facilities, vendor coordination and logistics'
    },
    {
      id: 'wegrow-hr-helpdesk',
      brandId: 'wegrow',
      name: 'hr-helpdesk',
      topic: 'Benefits, leave, appraisals and HR inquiries'
    },
    // SkillCampus
    {
      id: 'skillcampus-announcements',
      brandId: 'skillcampus',
      name: 'announcements',
      topic: 'SkillCampus batch updates, hackathons and masterclasses',
      isAnnounce: true
    },
    {
      id: 'skillcampus-general',
      brandId: 'skillcampus',
      name: 'general',
      topic: 'Trainer coordination, curriculum feedback and peer sync'
    },
    {
      id: 'skillcampus-placements',
      brandId: 'skillcampus',
      name: 'placements',
      topic: 'Corporate hiring drives, interviews and job postings'
    },
    // BSchool
    {
      id: 'bschool-announcements',
      brandId: 'bschool',
      name: 'announcements',
      topic: 'Leadership lectures, term schedules and executive briefings',
      isAnnounce: true
    },
    {
      id: 'bschool-general',
      brandId: 'bschool',
      name: 'general',
      topic: 'Academic discussions, case studies and campus life'
    },
    {
      id: 'bschool-admissions',
      brandId: 'bschool',
      name: 'admissions',
      topic: 'Cohort interview schedules, candidate verification and scholarships'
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
  // Post 1: Welcome to WeGrow ConnectX
  const welcomePost = await Message.create({
    channelId: 'wegrow-announcements',
    sender: adminUser._id,
    subject: 'Welcome to WeGrow ConnectX Unified Workspace! 🚀',
    text: 'We are thrilled to launch **WeGrow ConnectX** across WeGrow, SkillCampus, and BSchool!\n\nThis unified hub brings our teams together with:\n- 💬 Instant chats & team channels\n- 📅 Smart calendar with direct meeting links\n- 📁 Centralized file repository\n- 👥 Unified employee directory\n\nPlease review the updated guidelines in the Files section.',
    isImportant: true,
    reactions: [
      { emoji: '🎉', users: [userMap['priya@wegrow.in']._id, userMap['arjun@wegrow.in']._id, userMap['ananya@wegrow.in']._id] },
      { emoji: '🚀', users: [userMap['kavya@skillcampus.in']._id, userMap['meera@bschool.in']._id] }
    ],
    replyCount: 2,
    lastReplyAt: new Date(Date.now() - 3600000)
  });

  // Replies to Welcome Post
  await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['priya@wegrow.in']._id,
    parentMessageId: welcomePost._id,
    text: 'Congratulations team! HR will host quick orientation sessions today and tomorrow.'
  });

  await Message.create({
    channelId: 'wegrow-announcements',
    sender: userMap['arjun@wegrow.in']._id,
    parentMessageId: welcomePost._id,
    text: 'The cross-brand access makes daily operational reviews so much faster. Kudos!'
  });

  // Post 2: General Discussion
  const opsPost = await Message.create({
    channelId: 'wegrow-general',
    sender: userMap['arjun@wegrow.in']._id,
    subject: 'Q4 Quarterly Business Review (QBR) Schedule',
    text: 'Hey everyone, please verify your department dashboards before our QBR sync on Thursday.\n\nMake sure to review:\n1. Active enrollment metrics\n2. Placement targets\n3. Operating budgets',
    isImportant: false,
    reactions: [
      { emoji: '👍', users: [userMap['ananya@wegrow.in']._id, userMap['priya@wegrow.in']._id] }
    ],
    replyCount: 1,
    lastReplyAt: new Date(Date.now() - 7200000)
  });

  await Message.create({
    channelId: 'wegrow-general',
    sender: userMap['ananya@wegrow.in']._id,
    parentMessageId: opsPost._id,
    text: 'Marketing metrics deck is ready and uploaded to Files.'
  });

  // Post 3: SkillCampus Placements
  const placementPost = await Message.create({
    channelId: 'skillcampus-placements',
    sender: userMap['vikram@skillcampus.in']._id,
    subject: 'Mega Tech Hiring Drive: 15+ Top Recruiters Next Week',
    text: 'Delighted to announce our upcoming Mega Placement Week! We have confirmed 15+ tier-1 product and consulting companies for AI, Cloud and Full-Stack roles.\n\nTrainers, please complete the final mock technical rounds by Friday.',
    isImportant: true,
    reactions: [
      { emoji: '🔥', users: [userMap['kavya@skillcampus.in']._id, userMap['arjun@wegrow.in']._id] },
      { emoji: '👏', users: [userMap['meera@bschool.in']._id] }
    ]
  });

  // Post 4: BSchool Admissions
  await Message.create({
    channelId: 'bschool-admissions',
    sender: userMap['rahul@bschool.in']._id,
    subject: 'Executive MBA Round 2 Interview Panelists Needed',
    text: 'We have over 120 shortlisted candidates for the Executive MBA Spring Batch. Faculty members interested in joining the evaluation panels, please reply with your available slots.',
    isImportant: false
  });

  console.log('[Seed] Creating Direct & Group Chats...');
  // Chat 1: Priya & Arjun (Direct)
  const chat1 = await Chat.create({
    type: 'direct',
    participants: [userMap['priya@wegrow.in']._id, userMap['arjun@wegrow.in']._id],
    lastMessage: {
      text: 'Thanks Arjun, I sent over the revised vendor onboarding contract.',
      sender: userMap['priya@wegrow.in']._id,
      timestamp: new Date(Date.now() - 1800000)
    }
  });

  await Message.create({
    chatId: chat1._id,
    sender: userMap['arjun@wegrow.in']._id,
    text: 'Hi Priya, do we have the final headcount for the Bangalore campus expansion?'
  });
  await Message.create({
    chatId: chat1._id,
    sender: userMap['priya@wegrow.in']._id,
    text: 'Yes! Total 42 new positions approved by leadership.'
  });
  await Message.create({
    chatId: chat1._id,
    sender: userMap['priya@wegrow.in']._id,
    text: 'Thanks Arjun, I sent over the revised vendor onboarding contract.'
  });

  // Chat 2: Kavya & Vikram (SkillCampus Placement Prep)
  const chat2 = await Chat.create({
    type: 'direct',
    participants: [userMap['kavya@skillcampus.in']._id, userMap['vikram@skillcampus.in']._id],
    lastMessage: {
      text: 'All 85 students have completed the System Design assessment.',
      sender: userMap['kavya@skillcampus.in']._id,
      timestamp: new Date(Date.now() - 5400000)
    }
  });

  await Message.create({
    chatId: chat2._id,
    sender: userMap['vikram@skillcampus.in']._id,
    text: 'Hey Kavya, how are the Data Analytics batch candidates doing on SQL tests?'
  });
  await Message.create({
    chatId: chat2._id,
    sender: userMap['kavya@skillcampus.in']._id,
    text: 'All 85 students have completed the System Design assessment.'
  });

  console.log('[Seed] Creating Calendar Meetings...');
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0);
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0, 0);

  const startMeeting2 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0, 0);
  const endMeeting2 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0, 0);

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 30, 0);
  const endTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 30, 0);

  await CalendarEvent.create({
    title: 'WeGrow All-Hands Townhall & ConnectX Demo',
    description: 'Quarterly townhall reviewing company milestones and celebrating team achievements.',
    start: startOfDay,
    end: endOfDay,
    location: 'Auditorium & ConnectX Meet Room 1',
    meetingLink: 'https://meet.wegrow.in/townhall-q4',
    brandId: 'all',
    organizer: adminUser._id,
    attendees: [
      { user: adminUser._id, status: 'accepted' },
      { user: userMap['priya@wegrow.in']._id, status: 'accepted' },
      { user: userMap['arjun@wegrow.in']._id, status: 'accepted' },
      { user: userMap['kavya@skillcampus.in']._id, status: 'accepted' },
      { user: userMap['meera@bschool.in']._id, status: 'accepted' }
    ]
  });

  await CalendarEvent.create({
    title: 'Executive MBA Admissions Panel Review',
    description: 'Final shortlisting session for Cohort 2026-27 applicants.',
    start: startMeeting2,
    end: endMeeting2,
    location: 'BSchool Boardroom A',
    meetingLink: 'https://meet.wegrow.in/bschool-admissions',
    brandId: 'bschool',
    organizer: userMap['meera@bschool.in']._id,
    attendees: [
      { user: userMap['meera@bschool.in']._id, status: 'accepted' },
      { user: userMap['rahul@bschool.in']._id, status: 'accepted' },
      { user: userMap['arjun@wegrow.in']._id, status: 'tentative' }
    ]
  });

  await CalendarEvent.create({
    title: 'SkillCampus Recruiter Sync: Tech Hiring Week',
    description: 'Alignment meeting with corporate relations team and placement officers.',
    start: tomorrow,
    end: endTomorrow,
    location: 'ConnectX Virtual Room',
    meetingLink: 'https://meet.wegrow.in/skillcampus-placements',
    brandId: 'skillcampus',
    organizer: userMap['vikram@skillcampus.in']._id,
    attendees: [
      { user: userMap['vikram@skillcampus.in']._id, status: 'accepted' },
      { user: userMap['kavya@skillcampus.in']._id, status: 'accepted' },
      { user: userMap['ananya@wegrow.in']._id, status: 'pending' }
    ]
  });

  console.log('[Seed] Creating Files...');
  await FileAsset.create({
    name: 'WeGrow_Employee_Handbook_2026.pdf',
    size: 2450000,
    type: 'application/pdf',
    url: '/uploads/sample_handbook.pdf',
    brandId: 'wegrow',
    uploader: userMap['priya@wegrow.in']._id
  });

  await FileAsset.create({
    name: 'ConnectX_Brand_Guidelines_v2.pdf',
    size: 4800000,
    type: 'application/pdf',
    url: '/uploads/sample_brand_guide.pdf',
    brandId: 'shared',
    uploader: userMap['ananya@wegrow.in']._id
  });

  await FileAsset.create({
    name: 'SkillCampus_Placement_Brochure.docx',
    size: 1850000,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    url: '/uploads/sample_brochure.docx',
    brandId: 'skillcampus',
    uploader: userMap['vikram@skillcampus.in']._id
  });

  console.log('[Seed] Creating Activities...');
  await Activity.create({
    userId: userMap['priya@wegrow.in']._id,
    actor: adminUser._id,
    type: 'announcement',
    title: 'Welcome to WeGrow ConnectX!',
    body: 'Check out the new announcements channel and set up your profile.',
    link: { app: 'teams', targetId: 'wegrow-announcements' }
  });

  await Activity.create({
    userId: userMap['arjun@wegrow.in']._id,
    actor: userMap['ananya@wegrow.in']._id,
    type: 'reply',
    title: 'Ananya replied to your QBR post',
    body: 'Marketing metrics deck is ready and uploaded to Files.',
    link: { app: 'teams', targetId: 'wegrow-general' }
  });

  console.log('[Seed] ✅ Database seeding completed successfully!');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
