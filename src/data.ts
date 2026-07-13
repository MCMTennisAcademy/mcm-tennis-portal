import { Coach, Student, Session, ProgressReport, CoachingHourLog } from './types';

export const INITIAL_COACHES: Coach[] = [
  { id: 'c1', name: 'Vimal Kirthi', email: 'vimal@mcmtennis.com', hourlyRate: 230, specialty: 'Director of Tennis' },
  { id: 'c2', name: 'Yannick Guba', email: 'yannick@mcmtennis.com', hourlyRate: 230, specialty: 'Head Coach' },
  { id: 'c3', name: 'Paulo Baran', email: 'paulo@mcmtennis.com', hourlyRate: 230, specialty: 'Senior Coach' },
  { id: 'c4', name: 'Karl Baran', email: 'karl@mcmtennis.com', hourlyRate: 200, specialty: 'Junior Coach' }
];

export const INITIAL_STUDENTS: Student[] = [
  { id: 's1', name: 'Emily Chen', level: 'Intermediate', age: 14, contact: 'emily.parent@gmail.com' },
  { id: 's2', name: 'Leo Novak', level: 'Beginner', age: 9, contact: 'novak.family@outlook.com' },
  { id: 's3', name: 'Sofia Rodriguez', level: 'Advanced', age: 17, contact: 'sofia.r@outlook.com' },
  { id: 's4', name: 'Ryan Patel', level: 'Intermediate', age: 12, contact: 'rpatel.tennis@gmail.com' },
  { id: 's5', name: 'Olivia Thompson', level: 'Advanced', age: 16, contact: 'thompson.olivia@gmail.com' },
  { id: 's6', name: 'Daniel Kim', level: 'Beginner', age: 32, contact: 'dkim.biz@gmail.com' }
];

// Let's create high-quality historical and future session logs around July 13, 2026 (the current local date).
// Term 1: Jan - Mar 2026
// Term 2: Apr - Jun 2026
// Term 3: Jul - Sep 2026 (Current Term)
export const INITIAL_SESSIONS: Session[] = [
  // --- Today: July 13, 2026 (Monday) ---
  {
    id: 'sess-today-1',
    coachId: 'c1',
    studentId: 's3', // Sofia Rodriguez
    date: '2026-07-13',
    timeSlot: '09:00 - 10:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Scheduled',
    feeCharged: 120,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-today-2',
    coachId: 'c2',
    studentId: 's1', // Emily Chen
    date: '2026-07-13',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Scheduled',
    feeCharged: 90,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-today-3',
    coachId: 'c3',
    studentId: 's2', // Leo Novak
    date: '2026-07-13',
    timeSlot: '15:30 - 16:30',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Scheduled',
    feeCharged: 45,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-today-4',
    coachId: 'c1',
    studentId: 's4', // Ryan Patel
    date: '2026-07-13',
    timeSlot: '17:00 - 18:30',
    durationHours: 1.5,
    lessonType: 'Semi-Private',
    status: 'Scheduled',
    feeCharged: 85,
    term: 'Term 3 (Jul-Sep)'
  },

  // --- Yesterday/Past days this week (July 12, 11, 10, etc.) ---
  {
    id: 'sess-past-1',
    coachId: 'c1',
    studentId: 's3',
    date: '2026-07-12',
    timeSlot: '10:00 - 11:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 120,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-past-2',
    coachId: 'c2',
    studentId: 's5',
    date: '2026-07-12',
    timeSlot: '14:00 - 15:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-past-3',
    coachId: 'c3',
    studentId: 's6',
    date: '2026-07-11',
    timeSlot: '09:00 - 10:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 80,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-past-4',
    coachId: 'c2',
    studentId: 's4',
    date: '2026-07-10',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-past-5',
    coachId: 'c3',
    studentId: 's2',
    date: '2026-07-10',
    timeSlot: '15:00 - 16:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 3 (Jul-Sep)'
  },

  // --- Upcoming sessions this week (July 14 - July 19) ---
  {
    id: 'sess-up-1',
    coachId: 'c2',
    studentId: 's1',
    date: '2026-07-14',
    timeSlot: '10:00 - 11:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Scheduled',
    feeCharged: 90,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-up-2',
    coachId: 'c1',
    studentId: 's5',
    date: '2026-07-15',
    timeSlot: '14:00 - 15:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Scheduled',
    feeCharged: 130,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-up-3',
    coachId: 'c3',
    studentId: 's6',
    date: '2026-07-16',
    timeSlot: '18:00 - 19:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Scheduled',
    feeCharged: 80,
    term: 'Term 3 (Jul-Sep)'
  },
  {
    id: 'sess-up-4',
    coachId: 'c2',
    studentId: 's2',
    date: '2026-07-17',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Scheduled',
    feeCharged: 45,
    term: 'Term 3 (Jul-Sep)'
  },

  // --- Historically Term 1 (Jan-Mar 2026) ---
  {
    id: 'sess-t1-1',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-01-15',
    timeSlot: '10:00 - 11:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 85,
    term: 'Term 1 (Jan-Mar)'
  },
  {
    id: 'sess-t1-2',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-01-22',
    timeSlot: '10:00 - 11:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 85,
    term: 'Term 1 (Jan-Mar)'
  },
  {
    id: 'sess-t1-3',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-02-05',
    timeSlot: '10:00 - 11:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 85,
    term: 'Term 1 (Jan-Mar)'
  },
  {
    id: 'sess-t1-4',
    coachId: 'c2',
    studentId: 's2',
    date: '2026-02-10',
    timeSlot: '15:00 - 16:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 40,
    term: 'Term 1 (Jan-Mar)'
  },
  {
    id: 'sess-t1-5',
    coachId: 'c2',
    studentId: 's2',
    date: '2026-02-17',
    timeSlot: '15:00 - 16:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 40,
    term: 'Term 1 (Jan-Mar)'
  },
  {
    id: 'sess-t1-6',
    coachId: 'c3',
    studentId: 's3',
    date: '2026-03-01',
    timeSlot: '09:00 - 10:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 110,
    term: 'Term 1 (Jan-Mar)'
  },

  // --- Historically Term 2 (Apr-Jun 2026) ---
  {
    id: 'sess-t2-1',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-04-12',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-2',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-04-19',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-3',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-05-03',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-4',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-05-17',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-5',
    coachId: 'c1',
    studentId: 's1',
    date: '2026-05-31',
    timeSlot: '11:00 - 12:00',
    durationHours: 1,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 90,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-6',
    coachId: 'c3',
    studentId: 's2',
    date: '2026-04-10',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-7',
    coachId: 'c3',
    studentId: 's2',
    date: '2026-04-24',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-8',
    coachId: 'c3',
    studentId: 's2',
    date: '2026-05-08',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-9',
    coachId: 'c3',
    studentId: 's2',
    date: '2026-05-22',
    timeSlot: '16:00 - 17:00',
    durationHours: 1,
    lessonType: 'Group',
    status: 'Completed',
    feeCharged: 45,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-10',
    coachId: 'c2',
    studentId: 's3',
    date: '2026-05-15',
    timeSlot: '09:00 - 10:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 120,
    term: 'Term 2 (Apr-Jun)'
  },
  {
    id: 'sess-t2-11',
    coachId: 'c2',
    studentId: 's3',
    date: '2026-06-12',
    timeSlot: '09:00 - 10:30',
    durationHours: 1.5,
    lessonType: 'Private',
    status: 'Completed',
    feeCharged: 120,
    term: 'Term 2 (Apr-Jun)'
  }
];

export const INITIAL_PROGRESS_REPORTS: ProgressReport[] = [
  {
    id: 'pr-1',
    studentId: 's1', // Emily Chen
    coachId: 'c2', // Sarah Jenkins
    date: '2026-07-13',
    skills: { forehand: 4, backhand: 3, volley: 3, serve: 4, footwork: 4 },
    comments: 'Emily displayed excellent form on her forehand rallies today. We focused on adding top-spin. Backhand stance needs a bit more depth in preparation, but overall showing steady progress.'
  },
  {
    id: 'pr-2',
    studentId: 's2', // Leo Novak
    coachId: 'c3', // Marcus Vance
    date: '2026-07-10',
    skills: { forehand: 2, backhand: 2, volley: 1, serve: 1, footwork: 3 },
    comments: 'Leo is working on basic grip transitions. He has great energy and lateral movement. Next session will focus on consistent ball contact for his serve.'
  },
  {
    id: 'pr-3',
    studentId: 's3', // Sofia Rodriguez
    coachId: 'c1', // Alex Mercer
    date: '2026-07-12',
    skills: { forehand: 5, backhand: 4, volley: 5, serve: 4, footwork: 5 },
    comments: 'Sofia played a fantastic high-intensity set. Volleys are crisp with great touch. Serve consistency is high; we worked on kicking the second serve to the backhand side.'
  }
];

export const INITIAL_HOUR_LOGS: CoachingHourLog[] = [
  {
    id: 'log-1',
    coachId: 'c1',
    date: '2026-07-13',
    hours: 3.0,
    description: 'Coached high performance sessions with Sofia and Ryan.',
    status: 'Pending'
  },
  {
    id: 'log-2',
    coachId: 'c2',
    date: '2026-07-13',
    hours: 1.0,
    description: 'Private lesson with Emily Chen.',
    status: 'Pending'
  },
  {
    id: 'log-3',
    coachId: 'c3',
    date: '2026-07-12',
    hours: 2.0,
    description: 'Adult foundation lessons and court management.',
    status: 'Approved'
  },
  {
    id: 'log-4',
    coachId: 'c2',
    date: '2026-07-12',
    hours: 1.0,
    description: 'Match strategy review with Olivia Thompson.',
    status: 'Approved'
  },
  {
    id: 'log-5',
    coachId: 'c1',
    date: '2026-07-12',
    hours: 1.5,
    description: 'Technical evaluation private lesson with Sofia.',
    status: 'Approved'
  }
];
