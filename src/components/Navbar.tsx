import React from 'react';
import { Calendar, Clock, Building2, UserCheck, ShieldCheck, Plus } from 'lucide-react';

interface NavbarProps {
  activeTab: 'timetable' | 'my-bookings' | 'class-manager';
  setActiveTab: (tab: 'timetable' | 'my-bookings' | 'class-manager') => void;
  currentTime: Date;
  onOpenNewBooking: () => void;
  activeBookingsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentTime,
  onOpenNewBooking,
  activeBookingsCount
}) => {
  const timeFormatted = currentTime.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const dateFormatted = currentTime.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-xs">
      {/* Top Utility Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & System Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shadow-xs text-indigo-600 font-bold text-lg">
              <Building2 className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                  2026학년도
                </span>
                <span className="text-xs text-slate-500 font-medium">김해한일여자고등학교</span>
              </div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 flex items-center gap-2">
                김해한일여고 실습실 예약 관리 시스템
                <span className="hidden md:inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1.5" />
                  실시간 연동 중
                </span>
              </h1>
            </div>
          </div>

          {/* Real-time Clock & Action Button */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Live Clock Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-100/90 border border-slate-200 text-xs">
              <Clock className="w-4 h-4 text-indigo-600" />
              <div className="text-right">
                <span className="text-slate-500 mr-1.5">{dateFormatted}</span>
                <span className="font-mono font-bold text-slate-900 text-sm tracking-wide">{timeFormatted}</span>
              </div>
            </div>

            {/* Quick New Booking Button */}
            <button
              id="header-btn-quick-reserve"
              onClick={onOpenNewBooking}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 border border-indigo-500 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>실습실 예약하기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-50/80 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none" aria-label="Tabs">
            <button
              id="tab-btn-timetable"
              onClick={() => setActiveTab('timetable')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'timetable'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>실습실 주간 시간표</span>
            </button>

            <button
              id="tab-btn-my-bookings"
              onClick={() => setActiveTab('my-bookings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'my-bookings'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>내 예약 내역</span>
              {activeBookingsCount > 0 && (
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-black shadow-2xs ${
                  activeTab === 'my-bookings' ? 'bg-white text-indigo-700' : 'bg-emerald-500 text-white'
                }`}>
                  {activeBookingsCount}
                </span>
              )}
            </button>

            <button
              id="tab-btn-class-manager"
              onClick={() => setActiveTab('class-manager')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'class-manager'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>정규 수업표 관리</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
