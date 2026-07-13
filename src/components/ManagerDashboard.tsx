import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Plus, 
  User, 
  BookOpen, 
  Filter, 
  Search, 
  Award, 
  X,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { Coach, Student, Session, ProgressReport, CoachingHourLog, LessonType, SessionStatus } from '../types';

interface ManagerDashboardProps {
  coaches: Coach[];
  students: Student[];
  sessions: Session[];
  hourLogs: CoachingHourLog[];
  progressReports: ProgressReport[];
  onAddSession: (newSession: Session) => void;
  onUpdateSessionStatus: (sessionId: string, status: SessionStatus) => void;
  onApproveHourLog: (logId: string) => void;
  onDeleteHourLog: (logId: string) => void;
  onAddStudent: (newStudent: Student) => void;
}

export default function ManagerDashboard({
  coaches,
  students,
  sessions,
  hourLogs,
  progressReports,
  onAddSession,
  onUpdateSessionStatus,
  onApproveHourLog,
  onDeleteHourLog,
  onAddStudent
}: ManagerDashboardProps) {
  // Current Selected Term for Student Tracking
  const [selectedTerm, setSelectedTerm] = useState<string>('Term 3 (Jul-Sep)');
  // Search query for student list
  const [studentSearch, setStudentSearch] = useState('');
  
  // Modal/Drawer state for student session drilldown
  const [selectedDrilldownStudent, setSelectedDrilldownStudent] = useState<Student | null>(null);
  
  // Booking Form State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [newSessionForm, setNewSessionForm] = useState({
    coachId: coaches[0]?.id || '',
    studentId: students[0]?.id || '',
    date: '2026-07-13',
    timeSlot: '09:00 - 10:00',
    durationHours: 1,
    lessonType: 'Private' as LessonType,
    feeCharged: 90,
    term: 'Term 3 (Jul-Sep)'
  });

  // Student Add State
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    level: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
    age: 10,
    contact: ''
  });

  // Active sub-tab in Manager view
  const [activeTab, setActiveTab] = useState<'analytics' | 'students' | 'scheduler' | 'hour-logs'>('analytics');

  // --- REVENUE CALCULATIONS ---
  // Note: Current date is July 13, 2026 (Monday).
  const currentDateStr = '2026-07-13';
  const currentDate = new Date(currentDateStr);

  const revenueStats = useMemo(() => {
    let dailyCompleted = 0;
    let dailyScheduled = 0;
    let weeklyCompleted = 0;
    let weeklyScheduled = 0;
    let monthlyCompleted = 0;
    let monthlyScheduled = 0;

    // Helper to get week number
    const getWeekNumber = (d: Date) => {
      const dateCopy = new Date(d.getTime());
      dateCopy.setHours(0, 0, 0, 0);
      // Monday is first day of week
      dateCopy.setDate(dateCopy.getDate() + 3 - (dateCopy.getDay() + 6) % 7);
      const week1 = new Date(dateCopy.getFullYear(), 0, 4);
      return 1 + Math.round(((dateCopy.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    };

    const currentWeekNum = getWeekNumber(currentDate);
    const currentMonth = currentDate.getMonth(); // July (6)
    const currentYear = currentDate.getFullYear(); // 2026

    sessions.forEach(session => {
      const sDate = new Date(session.date);
      const isSameDay = session.date === currentDateStr;
      
      const isSameWeek = getWeekNumber(sDate) === currentWeekNum && sDate.getFullYear() === currentYear;
      const isSameMonth = sDate.getMonth() === currentMonth && sDate.getFullYear() === currentYear;

      if (isSameDay) {
        if (session.status === 'Completed') {
          dailyCompleted += session.feeCharged;
        } else if (session.status === 'Scheduled') {
          dailyScheduled += session.feeCharged;
        }
      }

      if (isSameWeek) {
        if (session.status === 'Completed') {
          weeklyCompleted += session.feeCharged;
        } else if (session.status === 'Scheduled') {
          weeklyScheduled += session.feeCharged;
        }
      }

      if (isSameMonth) {
        if (session.status === 'Completed') {
          monthlyCompleted += session.feeCharged;
        } else if (session.status === 'Scheduled') {
          monthlyScheduled += session.feeCharged;
        }
      }
    });

    return {
      daily: { completed: dailyCompleted, total: dailyCompleted + dailyScheduled },
      weekly: { completed: weeklyCompleted, total: weeklyCompleted + weeklyScheduled },
      monthly: { completed: monthlyCompleted, total: monthlyCompleted + monthlyScheduled }
    };
  }, [sessions]);

  // --- REVENUE BY COACH ---
  const coachRevenue = useMemo(() => {
    const data: Record<string, { name: string; amount: number; sessionsCount: number }> = {};
    coaches.forEach(c => {
      data[c.id] = { name: c.name, amount: 0, sessionsCount: 0 };
    });

    sessions.forEach(s => {
      if ((s.status === 'Completed' || s.status === 'Scheduled') && data[s.coachId]) {
        data[s.coachId].amount += s.feeCharged;
        data[s.coachId].sessionsCount += 1;
      }
    });

    return Object.values(data);
  }, [sessions, coaches]);

  // --- REVENUE BY LESSON TYPE ---
  const lessonTypeRevenue = useMemo(() => {
    const data: Record<string, { type: string; amount: number; sessionsCount: number; color: string }> = {
      'Private': { type: 'Private Lesson', amount: 0, sessionsCount: 0, color: 'bg-emerald-600' },
      'Group': { type: 'Group Class', amount: 0, sessionsCount: 0, color: 'bg-lime-500' },
      'Semi-Private': { type: 'Semi-Private Lesson', amount: 0, sessionsCount: 0, color: 'bg-teal-500' }
    };

    sessions.forEach(s => {
      if ((s.status === 'Completed' || s.status === 'Scheduled') && data[s.lessonType]) {
        data[s.lessonType].amount += s.feeCharged;
        data[s.lessonType].sessionsCount += 1;
      }
    });

    return Object.values(data);
  }, [sessions]);

  // --- STUDENT TERM SESSION HISTORY ---
  const studentTermStats = useMemo(() => {
    return students.map(student => {
      // Find sessions for this student in this term
      const studentTermSessions = sessions.filter(
        s => s.studentId === student.id && s.term === selectedTerm
      );
      
      const completedCount = studentTermSessions.filter(s => s.status === 'Completed').length;
      const scheduledCount = studentTermSessions.filter(s => s.status === 'Scheduled').length;
      const totalCount = studentTermSessions.length;
      const totalFees = studentTermSessions.reduce((sum, s) => sum + s.feeCharged, 0);

      return {
        student,
        completedCount,
        scheduledCount,
        totalCount,
        totalFees,
        sessions: studentTermSessions
      };
    }).filter(row => 
      row.student.name.toLowerCase().includes(studentSearch.toLowerCase())
    );
  }, [students, sessions, selectedTerm, studentSearch]);

  // --- DRILL DOWN SESSIONS FOR SELECTED STUDENT ---
  const drilldownSessions = useMemo(() => {
    if (!selectedDrilldownStudent) return [];
    return sessions.filter(
      s => s.studentId === selectedDrilldownStudent.id && s.term === selectedTerm
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [selectedDrilldownStudent, sessions, selectedTerm]);

  // Handle form submission for session booking
  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `sess-${Date.now()}`;
    onAddSession({
      id,
      coachId: newSessionForm.coachId,
      studentId: newSessionForm.studentId,
      date: newSessionForm.date,
      timeSlot: newSessionForm.timeSlot,
      durationHours: Number(newSessionForm.durationHours),
      lessonType: newSessionForm.lessonType,
      status: 'Scheduled',
      feeCharged: Number(newSessionForm.feeCharged),
      term: newSessionForm.term
    });
    setIsBookingOpen(false);
  };

  // Handle student add submission
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentForm.name.trim()) return;
    const id = `s-${Date.now()}`;
    onAddStudent({
      id,
      name: newStudentForm.name,
      level: newStudentForm.level,
      age: Number(newStudentForm.age),
      contact: newStudentForm.contact
    });
    setIsAddStudentOpen(false);
    setNewStudentForm({
      name: '',
      level: 'Beginner',
      age: 10,
      contact: ''
    });
  };

  // List of terms
  const termsList = [
    'Term 1 (Jan-Mar)',
    'Term 2 (Apr-Jun)',
    'Term 3 (Jul-Sep)',
    'Term 4 (Oct-Dec)'
  ];

  return (
    <div className="space-y-6">
      {/* Upper Navigation Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'analytics'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-gold-bg/40'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-mcm-gold-light/40'
          }`}
          id="tab-manager-analytics"
        >
          <TrendingUp className={`w-4 h-4 ${activeTab === 'analytics' ? 'text-mcm-blue' : 'text-slate-500'}`} />
          Revenue Analytics
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'students'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-gold-bg/40'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-mcm-gold-light/40'
          }`}
          id="tab-manager-students"
        >
          <Users className={`w-4 h-4 ${activeTab === 'students' ? 'text-mcm-blue' : 'text-slate-500'}`} />
          Student Term Sessions
        </button>
        <button
          onClick={() => setActiveTab('scheduler')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'scheduler'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-gold-bg/40'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-mcm-gold-light/40'
          }`}
          id="tab-manager-scheduler"
        >
          <Calendar className={`w-4 h-4 ${activeTab === 'scheduler' ? 'text-mcm-blue' : 'text-slate-500'}`} />
          Master Schedule
        </button>
        <button
          onClick={() => setActiveTab('hour-logs')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'hour-logs'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-gold-bg/40'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-mcm-gold-light/40'
          }`}
          id="tab-manager-hours"
        >
          <Clock className={`w-4 h-4 ${activeTab === 'hour-logs' ? 'text-mcm-blue' : 'text-slate-500'}`} />
          Coaching Log Approvals
          {hourLogs.filter(l => l.status === 'Pending').length > 0 && (
            <span className="bg-mcm-blue text-mcm-gold text-[10px] px-2 py-0.5 rounded-full font-bold ml-1">
              {hourLogs.filter(l => l.status === 'Pending').length}
            </span>
          )}
        </button>
      </div>

      {/* RENDER CONTENT BASED ON ACTIVE SUBTAB */}

      {/* 1. ANALYTICS SUBTAB */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Main Financial KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Daily Revenue Widget */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Revenue</p>
                  <h3 className="text-3xl font-extrabold font-mono mt-1 text-slate-900">
                    RM{revenueStats.daily.total}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-mcm-gold animate-pulse"></span>
                    <span className="font-mono">RM{revenueStats.daily.completed} completed today</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-100 rounded-xl text-slate-900 border border-slate-200">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Ref: Mon July 13, 2026</span>
                <span className="text-slate-900 font-bold font-mono">
                  {revenueStats.daily.total > 0 ? Math.round((revenueStats.daily.completed / revenueStats.daily.total) * 100) : 0}% Completed
                </span>
              </div>
            </div>

            {/* Weekly Revenue Widget */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Weekly Revenue</p>
                  <h3 className="text-3xl font-extrabold font-mono mt-1 text-slate-900">
                    RM{revenueStats.weekly.total}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-mcm-gold animate-pulse"></span>
                    <span className="font-mono">RM{revenueStats.weekly.completed} completed</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-100 rounded-xl text-slate-900 border border-slate-200">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Week of July 13 - 19</span>
                <span className="text-slate-900 font-bold font-mono">
                  {revenueStats.weekly.total > 0 ? Math.round((revenueStats.weekly.completed / revenueStats.weekly.total) * 100) : 0}% Completed
                </span>
              </div>
            </div>

            {/* Monthly Revenue Widget */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Monthly Revenue</p>
                  <h3 className="text-3xl font-extrabold font-mono mt-1 text-slate-900">
                    RM{revenueStats.monthly.total}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-mcm-gold animate-pulse"></span>
                    <span className="font-mono">RM{revenueStats.monthly.completed} completed</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-100 rounded-xl text-slate-900 border border-slate-200">
                  <Calendar className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Month of July 2026</span>
                <span className="text-slate-900 font-bold font-mono">
                  {revenueStats.monthly.total > 0 ? Math.round((revenueStats.monthly.completed / revenueStats.monthly.total) * 100) : 0}% Completed
                </span>
              </div>
            </div>
          </div>

          {/* Revenue Breakdowns: Double Panel (By Coach & By Lesson Type) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue By Coach Bar Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
                Total Revenue Generated by Coach
              </h4>
              <p className="text-xs text-slate-400 mb-6">Based on all current term scheduled & completed sessions.</p>
              
              <div className="space-y-5">
                {coachRevenue.map((cRev) => {
                  const maxAmt = Math.max(...coachRevenue.map(c => c.amount), 1);
                  const widthPercent = (cRev.amount / maxAmt) * 100;

                  return (
                    <div key={cRev.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800">{cRev.name}</span>
                        <div className="space-x-2">
                          <span className="text-slate-400 font-medium">({cRev.sessionsCount} sessions)</span>
                          <span className="font-mono font-bold text-slate-955">RM{cRev.amount}</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div 
                          className="bg-mcm-blue h-full rounded-full transition-all duration-500" 
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Revenue By Lesson Type */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
                Revenue & Popularity by Lesson Type
              </h4>
              <p className="text-xs text-slate-400 mb-6">Visual breakdown of program categories by revenue.</p>

              <div className="space-y-5">
                {lessonTypeRevenue.map((typeRev) => {
                  const maxAmt = Math.max(...lessonTypeRevenue.map(t => t.amount), 1);
                  const widthPercent = (typeRev.amount / maxAmt) * 100;

                  return (
                    <div key={typeRev.type} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800">{typeRev.type}</span>
                        <div className="space-x-2">
                          <span className="text-slate-400 font-medium">({typeRev.sessionsCount} sessions)</span>
                          <span className="font-mono font-bold text-slate-955">RM{typeRev.amount}</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div 
                          className="bg-mcm-gold h-full rounded-full transition-all duration-500" 
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Metrics & Highlights */}
          <div className="bg-mcm-blue text-slate-100 p-6 rounded-2xl border border-mcm-blue-dark flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-mcm-blue-dark border border-mcm-blue-light text-mcm-gold rounded-xl">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">MCM Tennis High Performance Spotlight</h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Private high-performance training accounts for over 65% of current term revenue. Term-over-term session volume is pacing 14% higher.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('scheduler')}
              className="px-4 py-2 bg-mcm-blue-light hover:bg-mcm-blue-hover border border-mcm-blue-dark hover:border-mcm-gold text-mcm-gold rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Book New Session
            </button>
          </div>
        </div>
      )}

      {/* 2. STUDENT TERM SESSIONS SUBTAB */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Student Sessions Tracking</h3>
                <p className="text-xs text-slate-400 mt-1">Select a Term to instantly analyze how many sessions each student completed or has scheduled.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setIsAddStudentOpen(true)}
                  className="px-3.5 py-1.5 bg-mcm-blue text-mcm-gold hover:bg-mcm-blue-light border border-mcm-blue-dark rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Student
                </button>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="border border-slate-250 text-xs rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-semibold focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  >
                    {termsList.map(term => (
                      <option key={term} value={term}>{term}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </span>
              <input
                type="text"
                placeholder="Search students by name..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-slate-900"
              />
            </div>

            {/* Student Term Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-400 uppercase font-bold">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Age / Level</th>
                    <th className="py-3 px-4 text-center">Completed Sessions</th>
                    <th className="py-3 px-4 text-center">Scheduled Sessions</th>
                    <th className="py-3 px-4 text-center">Total Sessions (Term)</th>
                    <th className="py-3 px-4 text-right">Term Billing Value</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-750">
                  {studentTermStats.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No students found for {selectedTerm}. Try adding a session or checking another term.
                      </td>
                    </tr>
                  ) : (
                    studentTermStats.map(({ student, completedCount, scheduledCount, totalCount, totalFees }) => (
                      <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">{student.name}</td>
                        <td className="py-3 px-4">
                          <span className="text-slate-500">{student.age} yrs</span>
                          <span className="mx-1.5 text-slate-300">|</span>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            student.level === 'Advanced' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                            student.level === 'Intermediate' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {student.level}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-mono bg-mcm-blue text-mcm-gold font-bold px-2.5 py-0.5 rounded-sm border border-mcm-blue-dark/50">
                            {completedCount}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-mono bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-sm border border-slate-200">
                            {scheduledCount}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-bold font-mono text-slate-900">
                          {totalCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-950">
                          RM{totalFees}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setSelectedDrilldownStudent(student)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-extrabold transition-all text-[11px] border border-slate-250 cursor-pointer"
                          >
                            <ClipboardList className="w-3.5 h-3.5 text-slate-700" />
                            Drill Down
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. MASTER SCHEDULER SUBTAB */}
      {activeTab === 'scheduler' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Master Schedule Controls</h3>
                <p className="text-xs text-slate-400 mt-1">Directly oversee academy-wide schedules and log completed/cancelled sessions.</p>
              </div>
              <button
                onClick={() => setIsBookingOpen(true)}
                className="px-4 py-2 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs border border-mcm-blue-dark cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Book New Lesson
              </button>
            </div>

            {/* List of current scheduled / completed sessions */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-400 uppercase font-bold">
                    <th className="py-3 px-4">Date / Time</th>
                    <th className="py-3 px-4">Coach</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Program Type</th>
                    <th className="py-3 px-4 text-right">Fee</th>
                    <th className="py-3 px-4">Term</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Change Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-705">
                  {sessions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(session => {
                    const coachName = coaches.find(c => c.id === session.coachId)?.name || 'Unknown';
                    const studentObj = students.find(s => s.id === session.studentId);
                    const studentName = studentObj?.name || 'Unknown';

                    return (
                      <tr key={session.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 font-mono">{session.date}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{session.timeSlot}</div>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-805">{coachName}</td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900">{studentName}</span>
                          {studentObj && (
                            <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 rounded px-1.5 py-0.5 ml-2 uppercase font-bold">
                              {studentObj.level}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-sm text-[10px] font-bold bg-mcm-blue text-mcm-gold border border-mcm-blue-dark">
                            {session.lessonType}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">RM{session.feeCharged}</td>
                        <td className="py-3 px-4 text-slate-400 font-semibold">{session.term}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            session.status === 'Completed' ? 'bg-mcm-blue text-mcm-gold border border-mcm-blue-dark' :
                            session.status === 'Cancelled' ? 'bg-red-50 text-red-700 border border-red-100' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {session.status === 'Completed' && <CheckCircle className="w-3 h-3" />}
                            {session.status === 'Cancelled' && <XCircle className="w-3 h-3" />}
                            {session.status === 'Scheduled' && <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>}
                            {session.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {session.status === 'Scheduled' ? (
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => onUpdateSessionStatus(session.id, 'Completed')}
                                className="px-2.5 py-1 bg-mcm-blue hover:bg-mcm-blue-hover text-mcm-gold rounded text-[10px] font-extrabold transition-all border border-mcm-blue-dark cursor-pointer"
                              >
                                Mark Done
                              </button>
                              <button
                                onClick={() => onUpdateSessionStatus(session.id, 'Cancelled')}
                                className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-650 rounded text-[10px] font-bold transition-all border border-red-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px]">No Actions</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. COACH HOUR LOGS APPROVAL */}
      {activeTab === 'hour-logs' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Coach Timesheet Approvals</h3>
              <p className="text-xs text-slate-400 mt-1">Review hours submitted by coaches and approve them to process coach payments.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-400 uppercase font-bold">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Coach</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-center">Hours Logged</th>
                    <th className="py-3 px-4 text-right">Coach Pay (Est.)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {hourLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">No timesheet submissions found.</td>
                    </tr>
                  ) : (
                    hourLogs.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(log => {
                      const coach = coaches.find(c => c.id === log.coachId);
                      const coachName = coach?.name || 'Unknown Coach';
                      const hourlyRate = coach?.hourlyRate || 0;
                      const calculatedPay = log.hours * hourlyRate;

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium">{log.date}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{coachName}</td>
                          <td className="py-3 px-4 text-slate-500 max-w-xs truncate" title={log.description}>{log.description}</td>
                          <td className="py-3 px-4 text-center font-bold font-mono text-slate-900">{log.hours} hrs</td>
                          <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-955">RM{calculatedPay}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              log.status === 'Approved' ? 'bg-mcm-gold-bg text-mcm-gold-dark border border-mcm-gold-light/45' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {log.status === 'Pending' ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => onApproveHourLog(log.id)}
                                  className="px-3 py-1 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold rounded-lg text-[10px] font-extrabold transition-all shadow-sm border border-mcm-blue-dark cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => onDeleteHourLog(log.id)}
                                  className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-650 rounded-lg text-[10px] font-bold transition-all border border-red-150 cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => onDeleteHourLog(log.id)}
                                className="px-3 py-1 text-red-650 hover:text-red-750 font-bold transition-all text-[10px] cursor-pointer"
                              >
                                Remove record
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- DRILLDOWN MODAL FOR STUDENT TERM SESSIONS --- */}
      {selectedDrilldownStudent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-6 relative border border-slate-200 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedDrilldownStudent(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="p-3 bg-mcm-blue text-mcm-gold rounded-xl border border-mcm-blue-dark">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedDrilldownStudent.name}'s Session History
                </h3>
                <p className="text-xs text-slate-400">
                  Detailed session logs for <span className="font-bold text-slate-900">{selectedTerm}</span>
                </p>
              </div>
            </div>

            {/* Micro Stats row for Modal */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-150 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Completed</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {drilldownSessions.filter(s => s.status === 'Completed').length}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Scheduled</span>
                <p className="text-base font-extrabold text-slate-600 mt-0.5">
                  {drilldownSessions.filter(s => s.status === 'Scheduled').length}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Program Value</span>
                <p className="text-base font-extrabold text-slate-950 mt-0.5">
                  RM{drilldownSessions.reduce((sum, s) => sum + s.feeCharged, 0)}
                </p>
              </div>
            </div>

            {/* List of sessions drilldown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Sessions List</h4>
              {drilldownSessions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-lg">
                  No registered sessions found for this student in {selectedTerm}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                  {drilldownSessions.map(sess => {
                    const coachName = coaches.find(c => c.id === sess.coachId)?.name || 'Unknown';
                    return (
                      <div key={sess.id} className="py-3 flex justify-between items-center text-xs">
                        <div>
                          <div className="font-bold text-slate-800">{sess.date} <span className="text-[11px] font-normal text-slate-400">({sess.timeSlot})</span></div>
                          <div className="text-slate-500 mt-0.5">Coach: <span className="font-semibold text-slate-700">{coachName}</span> &bull; {sess.lessonType}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-700">RM{sess.feeCharged}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sess.status === 'Completed' ? 'bg-mcm-blue text-mcm-gold border border-mcm-blue-dark' :
                            sess.status === 'Cancelled' ? 'bg-red-50 text-red-600 border border-red-100' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {sess.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Progress Notes drilldown */}
            <div className="space-y-3 pt-3 border-t border-slate-150">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Term Progress Notes</h4>
              {progressReports.filter(pr => pr.studentId === selectedDrilldownStudent.id).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-lg">
                  No skill progress reports filed yet for this student.
                </p>
              ) : (
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {progressReports
                    .filter(pr => pr.studentId === selectedDrilldownStudent.id)
                    .map(pr => {
                      const cName = coaches.find(c => c.id === pr.coachId)?.name || 'Coach';
                      return (
                        <div key={pr.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-900">Filed by {cName}</span>
                            <span className="text-slate-400 font-mono">{pr.date}</span>
                          </div>
                          
                          {/* Radial ratings or simple scores */}
                          <div className="flex flex-wrap gap-2 text-[10px] text-slate-800">
                            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-sm font-semibold">Forehand: {pr.skills.forehand}/5</span>
                            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-sm font-semibold">Backhand: {pr.skills.backhand}/5</span>
                            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-sm font-semibold">Volley: {pr.skills.volley}/5</span>
                            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-sm font-semibold">Serve: {pr.skills.serve}/5</span>
                            <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-sm font-semibold">Footwork: {pr.skills.footwork}/5</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed italic">
                            "{pr.comments}"
                          </p>
                        </div>
                      );
                    })
                  }
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedDrilldownStudent(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD STUDENT MODAL --- */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 relative border border-slate-250">
            <button
              onClick={() => setIsAddStudentOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-mcm-blue text-mcm-gold rounded-xl border border-mcm-blue-dark">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Add New Student</h3>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Benjamin Chang"
                  value={newStudentForm.name}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Level</label>
                  <select
                    value={newStudentForm.level}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, level: e.target.value as any })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900 bg-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Age</label>
                  <input
                    type="number"
                    min={4}
                    max={99}
                    required
                    value={newStudentForm.age}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, age: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Parent / Guardian Contact Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. contact@domain.com"
                  value={newStudentForm.contact}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, contact: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                />
              </div>

              <div className="pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold font-bold rounded-lg transition-colors shadow-sm cursor-pointer border border-mcm-blue-dark"
                >
                  Register Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- BOOK SESSION MODAL --- */}
      {isBookingOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 relative border border-slate-250">
            <button
              onClick={() => setIsBookingOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-mcm-blue text-mcm-gold rounded-xl border border-mcm-blue-dark">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Schedule Tennis Lesson</h3>
            </div>

            <form onSubmit={handleBookSession} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Coach Assignee</label>
                  <select
                    value={newSessionForm.coachId}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, coachId: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900 bg-white"
                  >
                    {coaches.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Student Name</label>
                  <select
                    value={newSessionForm.studentId}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, studentId: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900 bg-white"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.level})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Date</label>
                  <input
                    type="date"
                    required
                    value={newSessionForm.date}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, date: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Time Slot</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:00 - 11:30"
                    value={newSessionForm.timeSlot}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, timeSlot: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="8"
                    required
                    value={newSessionForm.durationHours}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, durationHours: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Program Fee</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newSessionForm.feeCharged}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, feeCharged: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Academic Term</label>
                  <select
                    value={newSessionForm.term}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, term: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-slate-900 bg-white"
                  >
                    {termsList.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Lesson Category</label>
                <div className="flex gap-4 pt-1.5 text-slate-800">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="lessonType"
                      value="Private"
                      checked={newSessionForm.lessonType === 'Private'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, lessonType: 'Private' })}
                      className="text-slate-900 accent-slate-900 focus:ring-slate-900"
                    />
                    Private Lesson
                  </label>
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="lessonType"
                      value="Group"
                      checked={newSessionForm.lessonType === 'Group'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, lessonType: 'Group' })}
                      className="text-slate-900 accent-slate-900 focus:ring-slate-900"
                    />
                    Group Class
                  </label>
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="lessonType"
                      value="Semi-Private"
                      checked={newSessionForm.lessonType === 'Semi-Private'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, lessonType: 'Semi-Private' })}
                      className="text-slate-900 accent-slate-900 focus:ring-slate-900"
                    />
                    Semi-Private
                  </label>
                </div>
              </div>

              <div className="pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsBookingOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold font-bold rounded-lg transition-colors shadow-sm cursor-pointer border border-mcm-blue-dark"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
