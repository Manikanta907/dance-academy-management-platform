import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const forceReset = process.argv.includes('--force') || process.env.SEED_FORCE === 'true';
  const existingUsers = await prisma.user.count();

  if (existingUsers > 0 && !forceReset) {
    console.log(`ℹ️ Database already has ${existingUsers} users. Skipping destructive seed to preserve existing students & live records.`);
    return;
  }

  console.log('🌱 Starting comprehensive database seeding (JavaScript)...');

  // Clean existing data in reverse order of foreign keys
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.event.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.performanceEvaluation.deleteMany();
  await prisma.learningResource.deleteMany();
  await prisma.studentMembership.deleteMany();
  await prisma.membershipPlan.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.classSession.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.course.deleteMany();
  await prisma.classroom.deleteMany();
  await prisma.danceCategory.deleteMany();
  await prisma.instructor.deleteMany();
  await prisma.student.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const commonPasswordHash = await bcrypt.hash('Password@123', salt);
  const adminPasswordHash = await bcrypt.hash('neelaadmin@1234', salt);
  const instructorPasswordHash = await bcrypt.hash('babi@1234', salt);

  // 1. Create Users & Profiles
  // Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: 'neela@gmail.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    },
  });

  // Instructors
  const instructor1User = await prisma.user.create({
    data: {
      email: 'babi@gmail.com',
      passwordHash: instructorPasswordHash,
      role: 'INSTRUCTOR',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    },
  });
  const instructor1 = await prisma.instructor.create({
    data: {
      instructorId: 'INS-2026-001',
      userId: instructor1User.id,
      fullName: 'Babi',
      email: instructor1User.email,
      phone: '+1 (555) 234-5678',
      specialization: 'Contemporary & Ballet',
      experienceYears: 9,
      bio: 'Lead dance master and choreographer with international accolades in contemporary lyrical and classical ballet.',
      profileImage: instructor1User.avatar,
    },
  });

  const instructor2User = await prisma.user.create({
    data: {
      email: 'marcus.vance.dance@gmail.com',
      passwordHash: commonPasswordHash,
      role: 'INSTRUCTOR',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
  });
  const instructor2 = await prisma.instructor.create({
    data: {
      instructorId: 'INS-2026-002',
      userId: instructor2User.id,
      fullName: 'Marcus Vance',
      email: instructor2User.email,
      phone: '+1 (555) 345-6789',
      specialization: 'Urban Hip-Hop & Popping',
      experienceYears: 7,
      bio: 'Street dance battle world finalist and choreographer for global tour artists, specializing in isolations, tutting, and floorwork.',
      profileImage: instructor2User.avatar,
    },
  });

  const instructor3User = await prisma.user.create({
    data: {
      email: 'priya.sharma.dance@gmail.com',
      passwordHash: commonPasswordHash,
      role: 'INSTRUCTOR',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    },
  });
  const instructor3 = await prisma.instructor.create({
    data: {
      instructorId: 'INS-2026-003',
      userId: instructor3User.id,
      fullName: 'Priya Sharma',
      email: instructor3User.email,
      phone: '+1 (555) 456-7890',
      specialization: 'Bollywood & Classical Kathak',
      experienceYears: 11,
      bio: 'Sangeet Natak Akademi honored exponent with dual mastery in classical Indian mudras and high-octane Bollywood cinematic choreography.',
      profileImage: instructor3User.avatar,
    },
  });

  // Students
  const student1User = await prisma.user.create({
    data: {
      email: 'student.aria@gmail.com',
      passwordHash: commonPasswordHash,
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    },
  });
  const student1 = await prisma.student.create({
    data: {
      studentId: 'STU-2026-001',
      userId: student1User.id,
      fullName: 'Aria Montgomery',
      email: student1User.email,
      phone: '+1 (555) 987-6543',
      dateOfBirth: new Date('2003-05-14'),
      gender: 'Female',
      address: '742 Evergreen Terrace, San Francisco, CA',
      emergencyContact: 'Ella Montgomery (+1 555-888-1212)',
      profileImage: student1User.avatar,
    },
  });

  const student2User = await prisma.user.create({
    data: {
      email: 'liam.chen.dance@gmail.com',
      passwordHash: commonPasswordHash,
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    },
  });
  const student2 = await prisma.student.create({
    data: {
      studentId: 'STU-2026-002',
      userId: student2User.id,
      fullName: 'Liam Chen',
      email: student2User.email,
      phone: '+1 (555) 876-5432',
      dateOfBirth: new Date('2002-11-20'),
      gender: 'Male',
      address: '120 Market Street, San Francisco, CA',
      emergencyContact: 'David Chen (+1 555-777-2323)',
      profileImage: student2User.avatar,
    },
  });

  const student3User = await prisma.user.create({
    data: {
      email: 'sophia.taylor.dance@gmail.com',
      passwordHash: commonPasswordHash,
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    },
  });
  const student3 = await prisma.student.create({
    data: {
      studentId: 'STU-2026-003',
      userId: student3User.id,
      fullName: 'Sophia Taylor',
      email: student3User.email,
      phone: '+1 (555) 765-4321',
      dateOfBirth: new Date('2004-03-08'),
      gender: 'Female',
      address: '350 Mission Blvd, Oakland, CA',
      emergencyContact: 'Sarah Taylor (+1 555-666-3434)',
      profileImage: student3User.avatar,
    },
  });

  // 2. Dance Categories
  const categoriesData = [
    { name: 'Hip-Hop', slug: 'hip-hop', description: 'Energetic street dance styles including breaking, popping, and locking.', image: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80' },
    { name: 'Contemporary', slug: 'contemporary', description: 'Expressive movement fusing elements of lyrical, jazz, and modern dance.', image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80' },
    { name: 'Ballet', slug: 'ballet', description: 'Classical foundational dance emphasizing posture, grace, turnout, and precision.', image: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80' },
    { name: 'Salsa', slug: 'salsa', description: 'Vibrant Latin partner dance featuring intricate footwork, turns, and rhythmic hips.', image: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=800&q=80' },
    { name: 'Jazz', slug: 'jazz', description: 'High-energy theatrical movement with quick turns, leaps, and rhythmic musicality.', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80' },
    { name: 'Bollywood', slug: 'bollywood', description: 'Joyful fusion of Indian cinematic styles, folk Bhangra, and modern commercial choreography.', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80' },
    { name: 'Classical', slug: 'classical', description: 'Traditional classical arts preserving sacred hand gestures, rhythms, and abhinaya.', image: 'https://images.unsplash.com/photo-1610484826967-09c5720778c7?auto=format&fit=crop&w=800&q=80' },
    { name: 'Freestyle', slug: 'freestyle', description: 'Improvisational dance exploring individual body grooves, musicality, and rhythm.', image: 'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=800&q=80' },
    { name: 'Zumba', slug: 'zumba', description: 'Cardio dance workout set to upbeat international Latin rhythms for total fitness.', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80' },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.danceCategory.create({ data: cat });
  }

  // 3. Classrooms / Studios
  const studioA = await prisma.classroom.create({
    data: {
      roomNumber: 'ROOM-101',
      name: 'Grand Mirror Hall (Studio A)',
      capacity: 35,
      facilities: 'Sprung wood flooring, surround acoustic audio, dual wall mirrors, LED ambient lighting',
    },
  });

  const studioB = await prisma.classroom.create({
    data: {
      roomNumber: 'ROOM-102',
      name: 'Urban Loft (Studio B)',
      capacity: 25,
      facilities: 'Harlequin vinyl floor, boom sound system, industrial staging lights, ballet barres',
    },
  });

  const studioC = await prisma.classroom.create({
    data: {
      roomNumber: 'ROOM-103',
      name: 'Rhythm Chamber (Studio C)',
      capacity: 20,
      facilities: 'Soundproofed acoustics, live percussion set, video recording mirrors, climate control',
    },
  });

  // 4. Courses
  const course1 = await prisma.course.create({
    data: {
      courseCode: 'CRS-HIP-01',
      title: 'Urban Hip-Hop Mastery',
      description: 'Master foundational bounces, popping isolations, syncopated footwork, and fluid choreography sets.',
      categoryId: categories['hip-hop'].id,
      instructorId: instructor2.id,
      difficultyLevel: 'INTERMEDIATE',
      durationWeeks: 10,
      fee: 299.00,
      capacity: 25,
      thumbnail: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80',
      status: 'ACTIVE',
    },
  });

  const course2 = await prisma.course.create({
    data: {
      courseCode: 'CRS-CON-01',
      title: 'Lyrical Contemporary & Flow',
      description: 'Explore emotional expression through floor transitions, contraction-release techniques, and graceful storytelling.',
      categoryId: categories['contemporary'].id,
      instructorId: instructor1.id,
      difficultyLevel: 'ALL_LEVELS',
      durationWeeks: 8,
      fee: 260.00,
      capacity: 20,
      thumbnail: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
      status: 'ACTIVE',
    },
  });

  const course3 = await prisma.course.create({
    data: {
      courseCode: 'CRS-BAL-01',
      title: 'Classical Ballet Foundations',
      description: 'Refine posture, turnout, barre disciplines, and center combinations designed to build poise and core stability.',
      categoryId: categories['ballet'].id,
      instructorId: instructor1.id,
      difficultyLevel: 'BEGINNER',
      durationWeeks: 12,
      fee: 340.00,
      capacity: 18,
      thumbnail: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80',
      status: 'ACTIVE',
    },
  });

  const course4 = await prisma.course.create({
    data: {
      courseCode: 'CRS-BOL-01',
      title: 'Bollywood Cinematic Fusion',
      description: 'Experience theatrical joy with Bollywood hit rhythms, folk expressions, expressive mudras, and cinematic formations.',
      categoryId: categories['bollywood'].id,
      instructorId: instructor3.id,
      difficultyLevel: 'ALL_LEVELS',
      durationWeeks: 8,
      fee: 240.00,
      capacity: 30,
      thumbnail: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
      status: 'ACTIVE',
    },
  });

  const course5 = await prisma.course.create({
    data: {
      courseCode: 'CRS-SAL-01',
      title: 'Sensational Salsa & Bachata',
      description: 'Dynamic partner dancing, cuban turn patterns, rhythm timing, cross-body leads, and musicality styling.',
      categoryId: categories['salsa'].id,
      instructorId: instructor2.id,
      difficultyLevel: 'BEGINNER',
      durationWeeks: 6,
      fee: 220.00,
      capacity: 24,
      thumbnail: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=800&q=80',
      status: 'ACTIVE',
    },
  });

  // 5. Batches
  const batch1 = await prisma.batch.create({
    data: {
      batchCode: 'BAT-HIP-MORN',
      name: 'Hip-Hop Morning Crew',
      courseId: course1.id,
      instructorId: instructor2.id,
      classroomId: studioB.id,
      startDate: new Date('2026-11-01'),
      endDate: new Date('2027-01-15'),
      maxCapacity: 25,
      currentCount: 3,
      status: 'ONGOING',
    },
  });

  const batch2 = await prisma.batch.create({
    data: {
      batchCode: 'BAT-CON-EVE',
      name: 'Contemporary Evening Collective',
      courseId: course2.id,
      instructorId: instructor1.id,
      classroomId: studioA.id,
      startDate: new Date('2026-11-05'),
      endDate: new Date('2027-01-08'),
      maxCapacity: 20,
      currentCount: 2,
      status: 'ONGOING',
    },
  });

  const batch3 = await prisma.batch.create({
    data: {
      batchCode: 'BAT-BOL-WKND',
      name: 'Bollywood Weekend Blast',
      courseId: course4.id,
      instructorId: instructor3.id,
      classroomId: studioA.id,
      startDate: new Date('2026-11-10'),
      endDate: new Date('2027-01-05'),
      maxCapacity: 30,
      currentCount: 2,
      status: 'ONGOING',
    },
  });

  // 6. Enrollments
  await prisma.enrollment.createMany({
    data: [
      { enrollmentNumber: 'ENR-2026-001', studentId: student1.id, courseId: course1.id, batchId: batch1.id, status: 'ACTIVE' },
      { enrollmentNumber: 'ENR-2026-002', studentId: student1.id, courseId: course2.id, batchId: batch2.id, status: 'ACTIVE' },
      { enrollmentNumber: 'ENR-2026-003', studentId: student2.id, courseId: course1.id, batchId: batch1.id, status: 'ACTIVE' },
      { enrollmentNumber: 'ENR-2026-004', studentId: student2.id, courseId: course4.id, batchId: batch3.id, status: 'ACTIVE' },
      { enrollmentNumber: 'ENR-2026-005', studentId: student3.id, courseId: course1.id, batchId: batch1.id, status: 'ACTIVE' },
      { enrollmentNumber: 'ENR-2026-006', studentId: student3.id, courseId: course2.id, batchId: batch2.id, status: 'ACTIVE' },
    ],
  });

  // 7. Class Sessions & QR Codes
  const today = new Date();
  const session1 = await prisma.classSession.create({
    data: {
      batchId: batch1.id,
      instructorId: instructor2.id,
      classroomId: studioB.id,
      title: 'Popping Isolations & Wave Dynamics',
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 30, 0),
      status: 'SCHEDULED',
      qrToken: 'QR-TOKEN-HIPHOP-101-SECURE-2026',
      qrExpiresAt: new Date(today.getTime() + 1000 * 60 * 120),
    },
  });

  const session2 = await prisma.classSession.create({
    data: {
      batchId: batch2.id,
      instructorId: instructor1.id,
      classroomId: studioA.id,
      title: 'Lyrical Ground Transitions & Arch Formations',
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 0, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 30, 0),
      status: 'SCHEDULED',
      qrToken: 'QR-TOKEN-CONTEMP-202-SECURE-2026',
      qrExpiresAt: new Date(today.getTime() + 1000 * 60 * 180),
    },
  });

  // Past completed session for attendance stats
  const pastDate = new Date(today.getTime() - 1000 * 60 * 60 * 24 * 3);
  const sessionPast = await prisma.classSession.create({
    data: {
      batchId: batch1.id,
      instructorId: instructor2.id,
      classroomId: studioB.id,
      title: 'Rhythm Foundations & 8-Count Cadence',
      startTime: new Date(pastDate.getFullYear(), pastDate.getMonth(), pastDate.getDate(), 10, 0, 0),
      endTime: new Date(pastDate.getFullYear(), pastDate.getMonth(), pastDate.getDate(), 11, 30, 0),
      status: 'COMPLETED',
    },
  });

  // 8. Attendance Records
  await prisma.attendance.createMany({
    data: [
      { classSessionId: sessionPast.id, studentId: student1.id, status: 'PRESENT', markedVia: 'QR', remarks: 'Punctual with great energy' },
      { classSessionId: sessionPast.id, studentId: student2.id, status: 'PRESENT', markedVia: 'MANUAL', remarks: 'Excellent groove control' },
      { classSessionId: sessionPast.id, studentId: student3.id, status: 'LATE', markedVia: 'MANUAL', remarks: 'Joined 10 mins into warm-up' },
    ],
  });

  // 9. Payments
  await prisma.payment.createMany({
    data: [
      { receiptNumber: 'REC-2026-0001', studentId: student1.id, courseId: course1.id, amount: 299.00, discount: 0, netAmount: 299.00, paymentMethod: 'UPI', status: 'PAID', transactionRef: 'UPI/98712365412' },
      { receiptNumber: 'REC-2026-0002', studentId: student1.id, courseId: course2.id, amount: 260.00, discount: 20.00, netAmount: 240.00, paymentMethod: 'CARD', status: 'PAID', transactionRef: 'CARD/4242-XXXX-7890' },
      { receiptNumber: 'REC-2026-0003', studentId: student2.id, courseId: course1.id, amount: 299.00, discount: 0, netAmount: 299.00, paymentMethod: 'BANK_TRANSFER', status: 'PAID', transactionRef: 'NEFT/HDFC0098711' },
      { receiptNumber: 'REC-2026-0004', studentId: student3.id, courseId: course1.id, amount: 299.00, discount: 29.00, netAmount: 270.00, paymentMethod: 'UPI', status: 'PAID', transactionRef: 'UPI/87623419902' },
      { receiptNumber: 'REC-2026-0005', studentId: student2.id, courseId: course4.id, amount: 240.00, discount: 0, netAmount: 240.00, paymentMethod: 'CASH', status: 'PENDING', notes: 'Cash pending counter confirmation' },
    ],
  });

  // 10. Membership Plans & Student Memberships
  const planSilver = await prisma.membershipPlan.create({
    data: {
      name: 'Silver Access Pass (Monthly)',
      durationMonths: 1,
      price: 149.00,
      benefits: 'Unlimited practice studio access during off-peak hours, 1 complimentary weekend workshop ticket, 10% merchandise discount.',
    },
  });

  const planGold = await prisma.membershipPlan.create({
    data: {
      name: 'Gold Elite Pass (Quarterly)',
      durationMonths: 3,
      price: 399.00,
      benefits: 'Full studio access anytime, free masterclass entry, digital video library access, 1-on-1 monthly choreography review.',
    },
  });

  const planDiamond = await prisma.membershipPlan.create({
    data: {
      name: 'Diamond Pro Pass (Annual)',
      durationMonths: 12,
      price: 1299.00,
      benefits: 'All-inclusive academy access, priority showcase casting, personalized performance coach, backstage VIP pass to all annual competitions.',
    },
  });

  await prisma.studentMembership.create({
    data: {
      studentId: student1.id,
      planId: planGold.id,
      startDate: new Date('2026-10-01'),
      endDate: new Date('2027-01-01'),
      status: 'ACTIVE',
    },
  });

  await prisma.studentMembership.create({
    data: {
      studentId: student2.id,
      planId: planSilver.id,
      startDate: new Date('2026-11-01'),
      endDate: new Date('2026-12-01'),
      status: 'ACTIVE',
    },
  });

  // 11. Learning Resources (Video Tutorials)
  await prisma.learningResource.createMany({
    data: [
      {
        courseId: course1.id,
        title: 'Mastering the 8-Count Hip-Hop Bounce',
        description: 'Detailed mechanical breakdown of ankle flexion, knee drop, and center-of-gravity stabilization for effortless street grooves.',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        durationMinutes: 18,
      },
      {
        courseId: course1.id,
        title: 'Pop & Lock Chest Isolations and Arm Hits',
        description: 'Progressive drills to generate crisp muscular tension pops without losing musical tempo.',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        durationMinutes: 24,
      },
      {
        courseId: course2.id,
        title: 'Floorwork Transitions & Seamless Weight Shift',
        description: 'How to slip in and out of the floor safely using spiraling momentum rather than raw shoulder impact.',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        durationMinutes: 22,
      },
      {
        courseId: course4.id,
        title: 'Bollywood Cinematic Facial Expressions & Hand Mudras',
        description: 'Syncing your navarasas (emotional states) with swift classical hastas to deliver captivating stage presence.',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        durationMinutes: 15,
      },
    ],
  });

  // 12. Performance Evaluations
  await prisma.performanceEvaluation.createMany({
    data: [
      {
        studentId: student1.id,
        courseId: course1.id,
        instructorId: instructor2.id,
        rhythmScore: 92,
        techniqueScore: 88,
        expressionScore: 95,
        overallScore: 92,
        feedbackNotes: 'Aria possesses exceptional stage charisma and picks up intricate polyrhythms with intuitive grace. Keep sharpening wrist snaps.',
      },
      {
        studentId: student2.id,
        courseId: course1.id,
        instructorId: instructor2.id,
        rhythmScore: 85,
        techniqueScore: 90,
        expressionScore: 82,
        overallScore: 86,
        feedbackNotes: 'Liam has rock-solid technique and explosive power in ground stunts. Expanding facial expression will elevate his routines.',
      },
    ],
  });

  // 13. Achievements & Badges
  await prisma.achievement.createMany({
    data: [
      { studentId: student1.id, title: 'Rhythm Prodigy', description: 'Awarded for maintaining 95%+ precision across 10 rhythmic masterclasses.', badgeType: 'PLATINUM', icon: 'Flame' },
      { studentId: student1.id, title: 'Iron Attendance', description: 'Zero missed classes across 30 consecutive training days.', badgeType: 'GOLD', icon: 'ShieldCheck' },
      { studentId: student1.id, title: 'Stage Luminary', description: 'Starred as principal lead in the Academy Spring Showcase.', badgeType: 'DIAMOND', icon: 'Trophy' },
      { studentId: student2.id, title: 'Power Hit Champion', description: 'Executed flawless popping isolations during internal battles.', badgeType: 'GOLD', icon: 'Zap' },
      { studentId: student3.id, title: 'Rising Star', description: 'Demonstrated fastest technical progression in beginner contemporary.', badgeType: 'SILVER', icon: 'Sparkles' },
    ],
  });

  // 14. Certificates
  await prisma.certificate.create({
    data: {
      certificateNumber: 'CERT-2026-CON-8841',
      studentId: student1.id,
      courseId: course2.id,
      title: 'Advanced Certificate in Contemporary Lyrical Dance',
      issueDate: new Date('2026-10-15'),
      pdfUrl: '/certificates/CERT-2026-CON-8841.pdf',
    },
  });

  // 15. Events & Competitions
  const event1 = await prisma.event.create({
    data: {
      title: 'Annual Winter Showcase & Gala 2026',
      eventType: 'Showcase',
      description: 'The premier annual performance celebrating students, faculty solos, and special guest choreographers from across the nation.',
      eventDate: new Date('2026-12-20T18:00:00Z'),
      venue: 'Metropolitan Arts Auditorium, Main Stage',
      capacity: 450,
      fee: 25.00,
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
      status: 'UPCOMING',
    },
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'All-Styles Underground Street Dance Battle',
      eventType: 'Competition',
      description: '1v1 and 2v2 open style tournament judged by world renowned battle pioneers. Trophy, cash prize, and talent agency scouting.',
      eventDate: new Date('2027-01-14T15:00:00Z'),
      venue: 'Studio A Grand Arena',
      capacity: 150,
      fee: 15.00,
      image: 'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=800&q=80',
      status: 'UPCOMING',
    },
  });

  await prisma.eventRegistration.createMany({
    data: [
      { eventId: event1.id, studentId: student1.id, status: 'CONFIRMED' },
      { eventId: event1.id, studentId: student2.id, status: 'CONFIRMED' },
      { eventId: event2.id, studentId: student2.id, status: 'CONFIRMED' },
    ],
  });

  // 16. Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: 'Masterclass with Paris Broadway Guest Artist announced!',
        content: 'We are thrilled to welcome international guest instructor Jean-Paul Laurent for an exclusive 3-day Commercial Jazz Workshop next month.',
        targetRole: 'ALL',
        priority: 'HIGH',
      },
      {
        title: 'Studio A Audio & Lighting Upgrade Completed',
        content: 'New acoustic spatial speaker system and responsive atmospheric LED lighting are now live in Studio A. Enjoy enhanced rehearsal acoustics!',
        targetRole: 'ALL',
        priority: 'MEDIUM',
      },
      {
        title: 'Mid-Term Choreography Evaluations are Open',
        content: 'Instructors please submit your batch skill assessments and progress comments before Friday 6:00 PM.',
        targetRole: 'INSTRUCTOR',
        priority: 'URGENT',
      },
    ],
  });

  // 17. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: student1User.id,
        title: 'Class Reminder',
        message: 'Your Popping Isolations & Wave Dynamics session starts at 10:00 AM in Studio B.',
        category: 'SCHEDULE',
        isRead: false,
        link: '/student/timetable',
      },
      {
        userId: student1User.id,
        title: 'New Evaluation Available',
        message: 'Instructor Marcus Vance submitted your performance feedback for Urban Hip-Hop.',
        category: 'ACADEMIC',
        isRead: false,
        link: '/student/achievements',
      },
      {
        userId: instructor2User.id,
        title: 'New Student Enrollment',
        message: 'Aria Montgomery and Sophia Taylor joined your Hip-Hop Morning Crew batch.',
        category: 'ENROLLMENT',
        isRead: false,
        link: '/instructor/batches',
      },
      {
        userId: adminUser.id,
        title: 'New Payment Received',
        message: 'Payment of $299.00 received via UPI from Aria Montgomery (REC-2026-0001).',
        category: 'FINANCE',
        isRead: false,
        link: '/admin/payments',
      },
    ],
  });

  console.log('✅ Seeding completed successfully (JavaScript)!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
