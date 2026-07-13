import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  ClipboardList, 
  BookOpen, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Check, 
  Star, 
  User, 
  Activity,
  UserCheck,
  Flame
} from 'lucide-react';
import { Coach, Student, Session, ProgressReport, CoachingHourLog } from '../types';

interface CoachDashboardProps {
  coaches: Coach[];
  students: Student[];
  sessions: Session[];
  hourLogs: CoachingHourLog[];
  progressReports: ProgressReport[];
  activeCoachId: string;
  onSetActiveCoach: (coachId: string) => void;
  onAddHourLog: (newLog: CoachingHourLog) => void;
  onAddProgressReport: (newReport: ProgressReport) => void;
}

export default function CoachDashboard({
  coaches,
  students,
  sessions,
  hourLogs,
  progressReports,
  activeCoachId,
  onSetActiveCoach,
  onAddHourLog,
  onAddProgressReport
}: CoachDashboardProps) {
  // Calendar View mode: 'day' | 'week' | 'month'
  const [calendarMode, setCalendarMode] = useState<'day' | 'week' | 'month'>('day');
  // Selected date in calendar (starts with Today July 13, 2026)
  const [selectedDate, setSelectedDate] = useState<string>('2026-07-13');

  // Sub-tabs in coach view: 'schedule' | 'log-hours' | 'progress-reports'
  const [activeSubTab, setActiveSubTab] = useState<'schedule' | 'log-hours' | 'progress-reports'>('schedule');

  // Active Coach Object
  const currentCoach = useMemo(() => {
    return coaches.find(c => c.id === activeCoachId) || coaches[0];
  }, [coaches, activeCoachId]);

  // --- COACH CALENDAR / SCHEDULES ---
  // Filter sessions for current coach
  const coachSessions = useMemo(() => {
    return sessions.filter(s => s.coachId === currentCoach.id);
  }, [sessions, currentCoach]);

  // Daily Sessions
  const dailySessions = useMemo(() => {
    return coachSessions.filter(s => s.date === selectedDate)
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
  }, [coachSessions, selectedDate]);

  // Weekly Sessions (around current selected date)
  const weeklySessionsByDay = useMemo(() => {
    const startOfWeek = new Date(selectedDate);
    // Align to Monday
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); 
    startOfWeek.setDate(diff);

    const days: { dateStr: string; label: string; sessions: Session[] }[] = [];
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dStr = d.toISOString().split('T')[0];
      const sDateSessions = coachSessions.filter(s => s.date === dStr)
        .sort((a,b) => a.timeSlot.localeCompare(b.timeSlot));
      
      days.push({
        dateStr: dStr,
        label: `${weekdays[i]} ${d.getDate()}`,
        sessions: sDateSessions
      });
    }
    return days;
  }, [coachSessions, selectedDate]);

  // Monthly Calendar representation (specifically July 2026 for demonstration)
  const monthDays = useMemo(() => {
    // Let's draw July 2026
    // July 1st, 2026 is a Wednesday.
    // Days in July: 31
    const totalDays = 31;
    const startOffset = 2; // Wednesday (0: Sun, 1: Mon, 2: Tue, 3: Wed... wait, if Sun is 0, Mon is 1, Tue is 2, Wed is 3)
    // Wait, let's construct standard calendar grid
    const daysArr: { dayNumber: number; dateStr: string; hasSessions: boolean; isCurrentSelected: boolean }[] = [];
    
    for (let i = 1; i <= totalDays; i++) {
      const dayStr = `2026-07-${i < 10 ? '0' + i : i}`;
      const daySessions = coachSessions.filter(s => s.date === dayStr);
      daysArr.push({
        dayNumber: i,
        dateStr: dayStr,
        hasSessions: daySessions.length > 0,
        isCurrentSelected: selectedDate === dayStr
      });
    }
    return { days: daysArr, offset: 3 }; // Wed offset is 3
  }, [coachSessions, selectedDate]);

  // Navigation functions for calendar
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  // --- COACHING HOUR LOGS FORM STATE ---
  const [hoursForm, setHoursForm] = useState({
    date: '2026-07-13',
    hours: 1.5,
    description: ''
  });
  const [hoursLoggedSuccess, setHoursLoggedSuccess] = useState(false);

  const handleSubmitHours = (e: React.FormEvent) => {
    e.preventDefault();
    if (hoursForm.hours <= 0) return;
    
    const id = `log-${Date.now()}`;
    onAddHourLog({
      id,
      coachId: currentCoach.id,
      date: hoursForm.date,
      hours: Number(hoursForm.hours),
      description: hoursForm.description,
      status: 'Pending'
    });

    setHoursForm({
      date: '2026-07-13',
      hours: 1.5,
      description: ''
    });
    setHoursLoggedSuccess(true);
    setTimeout(() => setHoursLoggedSuccess(false), 3000);
  };

  // --- STUDENT PROGRESS REPORT FORM STATE ---
  const [progressForm, setProgressForm] = useState({
    studentId: students[0]?.id || '',
    date: '2026-07-13',
    forehand: 3,
    backhand: 3,
    volley: 3,
    serve: 3,
    footwork: 3,
    comments: ''
  });
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleSubmitProgress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressForm.studentId) return;

    const id = `pr-${Date.now()}`;
    onAddProgressReport({
      id,
      studentId: progressForm.studentId,
      coachId: currentCoach.id,
      date: progressForm.date,
      skills: {
        forehand: progressForm.forehand,
        backhand: progressForm.backhand,
        volley: progressForm.volley,
        serve: progressForm.serve,
        footwork: progressForm.footwork
      },
      comments: progressForm.comments
    });

    setProgressForm({
      studentId: students[0]?.id || '',
      date: '2026-07-13',
      forehand: 3,
      backhand: 3,
      volley: 3,
      serve: 3,
      footwork: 3,
      comments: ''
    });
    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 3000);
  };

  // List of previously submitted progress reports by THIS coach
  const coachSubmittedReports = useMemo(() => {
    return progressReports.filter(pr => pr.coachId === currentCoach.id)
      .sort((a,b) => b.date.localeCompare(a.date));
  }, [progressReports, currentCoach]);

  // List of previously logged hours by THIS coach
  const coachHoursHistory = useMemo(() => {
    return hourLogs.filter(h => h.coachId === currentCoach.id)
      .sort((a,b) => b.date.localeCompare(a.date));
  }, [hourLogs, currentCoach]);

  return (
    <div className="space-y-6">
      {/* Coach Selector & Profile Highlights */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-mcm-blue text-mcm-gold rounded-full flex items-center justify-center font-bold text-lg shadow-sm border-2 border-mcm-blue-dark">
            {currentCoach.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">{currentCoach.name}</h3>
              <span className="bg-slate-100 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200">
                {currentCoach.specialty}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Logged in as Academy Coach &bull; Rate: <span className="font-mono font-bold text-slate-700">RM{currentCoach.hourlyRate}/hr</span></p>
          </div>
        </div>

        {/* Quick simulation switcher for testing as different coaches */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Switch Coach Profile:</span>
          <select
            value={currentCoach.id}
            onChange={(e) => onSetActiveCoach(e.target.value)}
            className="border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-semibold focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
          >
            {coaches.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveSubTab('schedule')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'schedule'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-blue-bg/20'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-slate-300'
          }`}
          id="tab-coach-schedule"
        >
          <Calendar className="w-4 h-4 text-mcm-blue" />
          My Schedules
        </button>
        <button
          onClick={() => setActiveSubTab('log-hours')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'log-hours'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-blue-bg/20'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-slate-300'
          }`}
          id="tab-coach-hours"
        >
          <Clock className="w-4 h-4 text-mcm-blue" />
          Log Coaching Hours
          {coachHoursHistory.filter(h => h.status === 'Pending').length > 0 && (
            <span className="bg-mcm-blue text-mcm-gold text-[10px] px-2 py-0.5 rounded-full font-bold ml-1">
              {coachHoursHistory.filter(h => h.status === 'Pending').length} Pending
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('progress-reports')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeSubTab === 'progress-reports'
              ? 'border-mcm-gold text-mcm-blue bg-mcm-blue-bg/20'
              : 'border-transparent text-slate-500 hover:text-mcm-blue hover:border-slate-300'
          }`}
          id="tab-coach-reports"
        >
          <ClipboardList className="w-4 h-4 text-slate-800" />
          Log Progress Reports
        </button>
      </div>

      {/* CONTENT PANELS */}

      {/* 1. SCHEDULE SUBTAB */}
      {activeSubTab === 'schedule' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
            {/* Calendar Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevDay}
                  className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold text-gray-800 font-mono">
                  {selectedDate === '2026-07-13' ? 'Today, July 13, 2026' : selectedDate}
                </span>
                <button
                  onClick={handleNextDay}
                  className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                {selectedDate !== '2026-07-13' && (
                  <button
                    onClick={() => setSelectedDate('2026-07-13')}
                    className="text-[10px] text-slate-800 hover:text-lime-600 hover:underline font-bold"
                  >
                    Back to Today
                  </button>
                )}
              </div>

              {/* Day, Week, Month Toggles */}
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => setCalendarMode('day')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    calendarMode === 'day' ? 'bg-mcm-blue text-white shadow-xs' : 'text-slate-500 hover:text-mcm-blue'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setCalendarMode('week')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    calendarMode === 'week' ? 'bg-mcm-blue text-white shadow-xs' : 'text-slate-500 hover:text-mcm-blue'
                  }`}
                >
                  Weekly
                </button>
                <button
                  onClick={() => setCalendarMode('month')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    calendarMode === 'month' ? 'bg-mcm-blue text-white shadow-xs' : 'text-slate-500 hover:text-mcm-blue'
                  }`}
                >
                  Monthly Grid
                </button>
              </div>
            </div>

            {/* A. DAILY VIEW */}
            {calendarMode === 'day' && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Sessions Scheduled for {selectedDate}</h4>
                {dailySessions.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-250 rounded-xl text-slate-400 space-y-2">
                    <Activity className="w-8 h-8 mx-auto text-slate-300 animate-pulse" />
                    <p className="text-xs">No tennis lessons scheduled for you on this day.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dailySessions.map(session => {
                      const student = students.find(s => s.id === session.studentId);
                      return (
                        <div key={session.id} className="p-4 rounded-xl border border-slate-150 bg-slate-50/50 flex items-center justify-between gap-4 hover:border-slate-300 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-mcm-blue text-mcm-gold rounded-lg font-mono text-center min-w-[70px] border border-mcm-blue-dark shadow-xs">
                              <span className="block text-[9px] uppercase font-bold tracking-wider leading-none text-slate-400">Time</span>
                              <span className="text-[11px] font-extrabold mt-1 block whitespace-nowrap">{session.timeSlot.split(' - ')[0]}</span>
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-slate-900">
                                Lesson with {student?.name || 'Unknown student'}
                              </h5>
                              <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                                <span className="font-bold text-slate-800">{session.lessonType}</span>
                                <span>&bull;</span>
                                <span>Duration: {session.durationHours} hrs</span>
                                <span>&bull;</span>
                                <span className="font-mono text-[10px] font-medium bg-slate-100 rounded-sm px-1.5 text-slate-600">{session.term}</span>
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              session.status === 'Completed' ? 'bg-mcm-blue text-mcm-gold border border-mcm-blue-dark' :
                              session.status === 'Cancelled' ? 'bg-red-550/10 text-red-700' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {session.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* B. WEEKLY VIEW */}
            {calendarMode === 'week' && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Weekly Matrix &bull; Mon to Sun</h4>
                <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                  {weeklySessionsByDay.map(dayObj => {
                    const isToday = dayObj.dateStr === '2026-07-13';
                    const isSelected = dayObj.dateStr === selectedDate;

                    return (
                      <div 
                        key={dayObj.dateStr} 
                        onClick={() => setSelectedDate(dayObj.dateStr)}
                        className={`p-3 rounded-xl border cursor-pointer min-h-[140px] flex flex-col justify-between transition-all ${
                          isSelected ? 'border-mcm-blue bg-slate-100/50 shadow-sm border-t-4 border-t-mcm-gold' :
                          isToday ? 'border-mcm-gold bg-mcm-gold-bg/30' :
                          'border-slate-150 hover:border-slate-300 bg-slate-50/5'
                        }`}
                      >
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className={`text-[11px] font-bold ${isSelected ? 'text-slate-900' : 'text-slate-750'}`}>{dayObj.label}</span>
                          {isToday && <span className="w-1.5 h-1.5 rounded-full bg-mcm-gold animate-ping" title="Today"></span>}
                        </div>

                        <div className="flex-1 py-2 space-y-1.5 overflow-y-auto max-h-24">
                          {dayObj.sessions.length === 0 ? (
                            <span className="text-[10px] text-slate-300 italic block mt-2">No items</span>
                          ) : (
                            dayObj.sessions.map(s => {
                              const sName = students.find(stud => stud.id === s.studentId)?.name || 'Student';
                              return (
                                <div key={s.id} className="bg-mcm-blue text-slate-100 border-l-2 border-mcm-gold p-1 rounded-xs text-[9px] font-medium leading-tight">
                                  <span className="font-bold block truncate text-mcm-gold">{s.timeSlot.split(' - ')[0]}</span>
                                  <span className="truncate block text-slate-300">{sName}</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* C. MONTHLY VIEW */}
            {calendarMode === 'month' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-150 pb-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Monthly Overview &bull; July 2026</h4>
                  <span className="text-xs text-slate-500 italic">Click any day to inspect lessons</span>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-slate-400 uppercase">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {/* Empty offsets for calendar layout */}
                  {Array.from({ length: monthDays.offset }).map((_, idx) => (
                    <div key={`offset-${idx}`} className="p-2 border border-transparent min-h-[45px]"></div>
                  ))}

                  {monthDays.days.map(dayObj => {
                    const isToday = dayObj.dateStr === '2026-07-13';
                    const isSelected = dayObj.dateStr === selectedDate;

                    return (
                      <div
                        key={dayObj.dateStr}
                        onClick={() => setSelectedDate(dayObj.dateStr)}
                        className={`p-2 border rounded-lg min-h-[50px] cursor-pointer flex flex-col justify-between transition-all ${
                          isSelected ? 'border-mcm-blue bg-slate-100 text-slate-900 font-extrabold border-t-4 border-t-mcm-gold' :
                          isToday ? 'border-mcm-gold bg-mcm-gold-bg/25 text-slate-900 font-extrabold' :
                          'border-slate-100 hover:border-slate-200 bg-slate-50/5 text-slate-700'
                        }`}
                      >
                        <span className="text-xs font-mono">{dayObj.dayNumber}</span>
                        <div className="flex justify-center gap-0.5">
                          {dayObj.hasSessions && (
                            <span className="w-1.5 h-1.5 bg-mcm-gold rounded-full animate-bounce"></span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. LOG HOURS SUBTAB */}
      {activeSubTab === 'log-hours' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hour Logging Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-1">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-800" />
              File Timesheet hours
            </h3>
            <p className="text-xs text-slate-400">Log hours worked directly for admin approval. Status will show as Pending.</p>

            {hoursLoggedSuccess && (
              <div className="p-3 bg-mcm-blue border border-mcm-blue-dark text-mcm-gold rounded-xl text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 bg-mcm-gold text-mcm-blue rounded-full p-0.5" />
                Coaching hours submitted successfully! Pending manager review.
              </div>
            )}

            <form onSubmit={handleSubmitHours} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Date Worked</label>
                <input
                  type="date"
                  required
                  value={hoursForm.date}
                  onChange={(e) => setHoursForm({ ...hoursForm, date: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Coaching Hours Logged</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="12"
                  required
                  value={hoursForm.hours}
                  onChange={(e) => setHoursForm({ ...hoursForm, hours: Number(e.target.value) })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Session / Task Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Conducted Term 3 high performance training, adult group foundational class, cleaned ball baskets"
                  value={hoursForm.description}
                  onChange={(e) => setHoursForm({ ...hoursForm, description: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold font-extrabold rounded-lg transition-colors shadow-sm border border-mcm-blue-dark cursor-pointer"
              >
                Submit Hours
              </button>
            </form>
          </div>

          {/* Hour Logs History list */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-2">
            <h3 className="text-base font-bold text-slate-900">My Timesheet History</h3>
            <p className="text-xs text-slate-400">History of your logged hours and their current payout approval status.</p>

            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 text-center">Hours</th>
                    <th className="py-2.5 px-3 text-right">Rate</th>
                    <th className="py-2.5 px-3 text-right">Value</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {coachHoursHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400">No logged hours found.</td>
                    </tr>
                  ) : (
                    coachHoursHistory.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-950">{log.date}</td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate" title={log.description}>{log.description}</td>
                        <td className="py-2.5 px-3 text-center font-bold font-mono">{log.hours}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-400">RM{currentCoach.hourlyRate}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-extrabold text-slate-900">RM{log.hours * currentCoach.hourlyRate}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            log.status === 'Approved' ? 'bg-mcm-gold-bg text-mcm-gold-dark border border-mcm-gold-light/45' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {log.status}
                          </span>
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

      {/* 3. PROGRESS REPORTS SUBTAB */}
      {activeSubTab === 'progress-reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Logger Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-5 h-fit">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-slate-800" />
              Real-time Progress Report
            </h3>
            <p className="text-xs text-slate-400">Evaluate a student's skills on the court. Reports are updated and persistent instantly.</p>

            {reportSuccess && (
              <div className="p-3 bg-mcm-blue border border-mcm-blue-dark text-mcm-gold rounded-xl text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 bg-mcm-gold text-mcm-blue rounded-full p-0.5" />
                Progress report filed successfully!
              </div>
            )}

            <form onSubmit={handleSubmitProgress} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Select Student</label>
                  <select
                    value={progressForm.studentId}
                    onChange={(e) => setProgressForm({ ...progressForm, studentId: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue bg-white"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.level})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">Date of Assessment</label>
                  <input
                    type="date"
                    required
                    value={progressForm.date}
                    onChange={(e) => setProgressForm({ ...progressForm, date: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                  />
                </div>
              </div>

              {/* Skill Ratings (1-5 range with visual description) */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Stroke & Movement Ratings (1-5)</h4>
                
                {[
                  { key: 'forehand', label: 'Forehand Drive' },
                  { key: 'backhand', label: 'Backhand Rally' },
                  { key: 'volley', label: 'Volleys / Overhead' },
                  { key: 'serve', label: 'Serve Consistency' },
                  { key: 'footwork', label: 'Lateral Footwork' }
                ].map(skill => (
                  <div key={skill.key} className="space-y-1">
                    <div className="flex justify-between font-bold text-slate-600">
                      <span>{skill.label}</span>
                      <span className="text-slate-950">{(progressForm as any)[skill.key]}/5</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={(progressForm as any)[skill.key]}
                        onChange={(e) => setProgressForm({ ...progressForm, [skill.key]: Number(e.target.value) })}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-mcm-blue"
                      />
                      <div className="flex gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${
                              i < (progressForm as any)[skill.key] ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 block">Coaching Comments & Next Steps</label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. High focus on lateral agility drill. Ball connection is looking cleaner. Target for next week: topspin backhand follow-through."
                  value={progressForm.comments}
                  onChange={(e) => setProgressForm({ ...progressForm, comments: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:outline-hidden focus:ring-1 focus:ring-mcm-blue"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-mcm-blue hover:bg-mcm-blue-light text-mcm-gold font-extrabold rounded-lg transition-colors shadow-sm cursor-pointer border border-mcm-blue-dark"
              >
                Log Progress Report
              </button>
            </form>
          </div>

          {/* History of Submitted Reports by this coach */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-7">
            <h3 className="text-base font-bold text-slate-900">My Filed Progress Reports</h3>
            <p className="text-xs text-slate-400">These reports are saved in real-time and visible immediately to the team manager in drill-down reports.</p>

            <div className="space-y-4 overflow-y-auto max-h-[550px] pr-1">
              {coachSubmittedReports.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">You haven't filed any progress reports yet.</p>
              ) : (
                coachSubmittedReports.map(report => {
                  const studentName = students.find(s => s.id === report.studentId)?.name || 'Unknown Student';
                  return (
                    <div key={report.id} className="p-4 rounded-xl border border-slate-150 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-slate-950">{studentName} Progress Evaluation</h4>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{report.date}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-end max-w-xs">
                          {Object.entries(report.skills).map(([key, value]) => (
                            <span key={key} className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-sm text-[9px] uppercase tracking-wider border border-slate-200">
                              {key}: {value}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 italic leading-relaxed border-t border-slate-150 pt-2.5">
                        "{report.comments}"
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
