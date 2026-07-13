export type UserRole = 'Manager' | 'Coach';

export interface Coach {
  id: string;
  name: string;
  email: string;
  hourlyRate: number;
  specialty: string;
}

export interface Student {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  age: number;
  contact: string;
}

export type LessonType = 'Private' | 'Group' | 'Semi-Private';
export type SessionStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export interface Session {
  id: string;
  coachId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "14:00"
  durationHours: number;
  lessonType: LessonType;
  status: SessionStatus;
  feeCharged: number; // Revenue generated
  term: string; // e.g. 'Term 3 (Jul-Sep)'
}

export interface ProgressReport {
  id: string;
  studentId: string;
  coachId: string;
  date: string;
  skills: {
    forehand: number; // 1-5
    backhand: number; // 1-5
    volley: number; // 1-5
    serve: number; // 1-5
    footwork: number; // 1-5
  };
  comments: string;
}

export interface CoachingHourLog {
  id: string;
  coachId: string;
  date: string;
  hours: number;
  description: string;
  status: 'Approved' | 'Pending';
}
