import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Layers, 
  Users, 
  Calendar, 
  TrendingUp, 
  ShieldCheck, 
  UserCheck, 
  LogOut, 
  HelpCircle,
  Clock,
  ClipboardList,
  ChevronRight,
  Info
} from 'lucide-react';
import { 
  INITIAL_COACHES, 
  INITIAL_STUDENTS, 
  INITIAL_SESSIONS, 
  INITIAL_PROGRESS_REPORTS, 
  INITIAL_HOUR_LOGS 
} from './data';
import { Coach, Student, Session, ProgressReport, CoachingHourLog, UserRole, SessionStatus } from './types';
import ManagerDashboard from './components/ManagerDashboard';
import CoachDashboard from './components/CoachDashboard';
import { McmCrestLogo, YonexLogo } from './components/Logos';

export default function App() {
  // --- LOCAL PERSISTENCE STATE ENGINE ---
  const [coaches, setCoaches] = useState<Coach[]>(() => {
    const saved = localStorage.getItem('mcm_coaches');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Coach[];
        // Sync cached coaches with latest INITIAL_COACHES to apply new hourly rates and details (VK @ 230, YG @ 230, PB @ 230, KB @ 200)
        return parsed.map(c => {
          const matching = INITIAL_COACHES.find(ic => ic.id === c.id);
          if (matching) {
            return { 
              ...c, 
              hourlyRate: matching.hourlyRate, 
              specialty: matching.specialty, 
              name: matching.name 
            };
          }
          return c;
        });
      } catch (e) {
        return INITIAL_COACHES;
      }
    }
    return INITIAL_COACHES;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('mcm_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem('mcm_sessions');
    return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
  });

  const [progressReports, setProgressReports] = useState<ProgressReport[]>(() => {
    const saved = localStorage.getItem('mcm_progress_reports');
    return saved ? JSON.parse(saved) : INITIAL_PROGRESS_REPORTS;
  });

  const [hourLogs, setHourLogs] = useState<CoachingHourLog[]>(() => {
    const saved = localStorage.getItem('mcm_hour_logs');
    return saved ? JSON.parse(saved) : INITIAL_HOUR_LOGS;
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('mcm_coaches', JSON.stringify(coaches));
  }, [coaches]);

  useEffect(() => {
    localStorage.setItem('mcm_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('mcm_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('mcm_progress_reports', JSON.stringify(progressReports));
  }, [progressReports]);

  useEffect(() => {
    localStorage.setItem('mcm_hour_logs', JSON.stringify(hourLogs));
  }, [hourLogs]);


  // --- ROLE AND ACCESS STATE ---
  const [userRole, setUserRole] = useState<UserRole>('Manager');
  const [activeCoachId, setActiveCoachId] = useState<string>('c1'); // Default Coach Alex

  // --- ACTIONS & STATS DISPATCHERS ---

  // Manager adds a new session
  const handleAddSession = (newSession: Session) => {
    setSessions(prev => [newSession, ...prev]);
  };

  // Manager updates session status (Scheduled -> Completed / Cancelled)
  const handleUpdateSessionStatus = (sessionId: string, status: SessionStatus) => {
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status } : s));
  };

  // Manager approves a coach's hour log
  const handleApproveHourLog = (logId: string) => {
    setHourLogs(prev => prev.map(log => log.id === logId ? { ...log, status: 'Approved' } : log));
  };

  // Manager rejects/deletes a coach's hour log
  const handleDeleteHourLog = (logId: string) => {
    setHourLogs(prev => prev.filter(log => log.id !== logId));
  };

  // Manager registers a new student
  const handleAddStudent = (newStudent: Student) => {
    setStudents(prev => [...prev, newStudent]);
  };

  // Coach logs their working hours
  const handleAddHourLog = (newLog: CoachingHourLog) => {
    setHourLogs(prev => [newLog, ...prev]);
  };

  // Coach files a student progress evaluation
  const handleAddProgressReport = (newReport: ProgressReport) => {
    setProgressReports(prev => [newReport, ...prev]);
  };

  // Reset demo state helper (for debugging or starting fresh)
  const handleResetData = () => {
    if (window.confirm("Are you sure you want to restore default academy logs? All custom bookings, timesheets, and students will reset.")) {
      localStorage.removeItem('mcm_coaches');
      localStorage.removeItem('mcm_students');
      localStorage.removeItem('mcm_sessions');
      localStorage.removeItem('mcm_progress_reports');
      localStorage.removeItem('mcm_hour_logs');
      setCoaches(INITIAL_COACHES);
      setStudents(INITIAL_STUDENTS);
      setSessions(INITIAL_SESSIONS);
      setProgressReports(INITIAL_PROGRESS_REPORTS);
      setHourLogs(INITIAL_HOUR_LOGS);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      {/* Upper Status Bar & Quick Control Notice */}
      <div className="bg-mcm-blue text-slate-300 text-[11px] py-2 px-4 flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-mcm-blue-dark font-medium">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-mcm-gold" />
          <span>Internal Team Use Only &bull; Secured Portal for <strong className="text-white">MCM Tennis Academy Team</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400">System Time: <strong className="text-white font-mono">July 13, 2026</strong></span>
          <button 
            onClick={handleResetData}
            className="text-[10px] bg-mcm-blue-light hover:bg-mcm-blue-hover border border-mcm-blue-dark hover:border-mcm-gold text-slate-300 hover:text-mcm-gold px-2 py-0.5 rounded transition-all cursor-pointer"
          >
            Reset Logs
          </button>
        </div>
      </div>

      {/* Main Academy Header & Switchboard */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-4">
            <div className="shrink-0 flex items-center">
              <McmCrestLogo className="w-12 h-13 drop-shadow-sm" />
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-[9px] text-mcm-gold font-extrabold tracking-widest uppercase leading-none">Marlborough College Malaysia</p>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 mt-1">MCM Tennis Academy</h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                <p className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase">Coaching Operations & Revenue Portal (MYR)</p>
                <span className="text-slate-300 hidden sm:inline">|</span>
                <div className="flex items-center gap-1.5 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/50">
                  <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Partner</span>
                  <YonexLogo className="h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="hidden lg:flex items-center gap-6 border-l border-slate-200 pl-6 py-1">
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Coaches</span>
              <p className="text-sm font-extrabold font-mono text-slate-800 mt-0.5">{coaches.length}</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Students</span>
              <p className="text-sm font-extrabold font-mono text-slate-800 mt-0.5">{students.length}</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Sess. Logged</span>
              <p className="text-sm font-extrabold font-mono text-mcm-blue mt-0.5 bg-mcm-blue-bg border border-mcm-blue-light/10 px-1.5 py-0.5 rounded">
                {sessions.filter(s => s.status === 'Completed').length}
              </p>
            </div>
          </div>

          {/* TEAM ROLE SWITCHER (Manager vs Coach Switchboard) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60 gap-1">
            <button
              onClick={() => setUserRole('Manager')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                userRole === 'Manager'
                  ? 'bg-mcm-blue text-white shadow-sm border border-mcm-blue-dark'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="role-btn-manager"
            >
              <UserCheck className={`w-3.5 h-3.5 ${userRole === 'Manager' ? 'text-mcm-gold' : 'text-slate-400'}`} />
              Manager View
            </button>
            <button
              onClick={() => setUserRole('Coach')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                userRole === 'Coach'
                  ? 'bg-mcm-blue text-white shadow-sm border border-mcm-blue-dark'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="role-btn-coach"
            >
              <Users className={`w-3.5 h-3.5 ${userRole === 'Coach' ? 'text-mcm-gold' : 'text-slate-400'}`} />
              Coach View
            </button>
          </div>

        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto py-6 px-4 md:px-6 space-y-6">
        
        {/* Context-aware helper alert */}
        <div className="bg-mcm-blue text-slate-100 border-l-4 border-mcm-gold p-4 rounded-r-2xl shadow-sm flex items-start gap-3">
          <Info className="w-5 h-5 text-mcm-gold mt-0.5 shrink-0" />
          <div className="text-xs leading-relaxed space-y-1">
            <p>
              {userRole === 'Manager' ? (
                <span>
                  <strong>Manager Control Active:</strong> Full-spectrum revenue dashboard, timesheets, and multi-term student tracking. Switch to <strong className="text-mcm-gold">Coach View</strong> above to log coaching slots or post skill levels!
                </span>
              ) : (
                <span>
                  <strong>Coach Mode Active:</strong> Viewing internal timesheets and class rosters as <strong className="text-mcm-gold">{coaches.find(c => c.id === activeCoachId)?.name}</strong>. Submit training hours and term evaluations below.
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Dynamic Dashboard Ingress */}
        {userRole === 'Manager' ? (
          <ManagerDashboard
            coaches={coaches}
            students={students}
            sessions={sessions}
            hourLogs={hourLogs}
            progressReports={progressReports}
            onAddSession={handleAddSession}
            onUpdateSessionStatus={handleUpdateSessionStatus}
            onApproveHourLog={handleApproveHourLog}
            onDeleteHourLog={handleDeleteHourLog}
            onAddStudent={handleAddStudent}
          />
        ) : (
          <CoachDashboard
            coaches={coaches}
            students={students}
            sessions={sessions}
            hourLogs={hourLogs}
            progressReports={progressReports}
            activeCoachId={activeCoachId}
            onSetActiveCoach={setActiveCoachId}
            onAddHourLog={handleAddHourLog}
            onAddProgressReport={handleAddProgressReport}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <div>
            <p className="font-bold text-slate-600">MCM Tennis Academy Team Platform &bull; v1.2</p>
            <p className="mt-1">Secured database with auto-save active. Admin controls apply.</p>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-900 transition-colors cursor-pointer">Internal Wiki</span>
            <span>&bull;</span>
            <span className="hover:text-slate-900 transition-colors cursor-pointer">Court Operations</span>
            <span>&bull;</span>
            <span className="hover:text-slate-900 transition-colors cursor-pointer">Support Hotline</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
