import React, { useState } from 'react';
import { LabRoom, RegularClass, Reservation, DayOfWeek } from '../types';
import {
  PERIOD_SLOTS,
  PeriodSlot,
  getWeekDates,
  timeToMinutes,
  formatKoreanDate,
  getTodayDateStr,
  getDayOfWeekFromDate,
  getHolidayInfo
} from '../utils/timeUtils';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Layers,
  Filter,
  CheckSquare,
  Check,
  Sparkles,
  Star,
  Lock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface TimetableGridProps {
  labs: LabRoom[];
  classes: RegularClass[];
  reservations: Reservation[];
  selectedLabId: string;
  setSelectedLabId: (id: string) => void;
  onSlotClick: (
    labId: string,
    dateStr: string,
    startTime: string,
    endTime?: string,
    teacherConsulted?: boolean,
    periodNames?: string[]
  ) => void;
  onViewClassDetail: (classItem: RegularClass) => void;
  onViewReservationDetail: (resItem: Reservation) => void;
}

const DEFAULT_FAVORITE_LAB_IDS = ['lab-library', 'lab-auditorium', 'lab-103', 'lab-201'];

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  labs,
  classes,
  reservations,
  selectedLabId,
  setSelectedLabId,
  onSlotClick,
  onViewClassDetail,
  onViewReservationDetail
}) => {
  const [viewMode, setViewMode] = useState<'weekly' | 'daily'>('weekly');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [anchorDate, setAnchorDate] = useState<Date>(new Date());
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>(getTodayDateStr());

  // Frequently used (favorite) labs persistence
  const [favoriteLabIds, setFavoriteLabIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('frequent_labs_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_FAVORITE_LAB_IDS;
  });

  // State to show/hide other non-favorite labs
  const [isOtherLabsOpen, setIsOtherLabsOpen] = useState<boolean>(false);

  // Multi-select mode state
  const [isMultiSelectMode, setIsMultiSelectMode] = useState<boolean>(false);
  const [selectedGridSlots, setSelectedGridSlots] = useState<Array<{
    labId: string;
    dateStr: string;
    slot: PeriodSlot;
    hasClass?: boolean;
    classItem?: RegularClass;
  }>>([]);

  // Consultation prompt dialog state when a class slot is clicked in single mode
  const [consultationPrompt, setConsultationPrompt] = useState<{
    classItem: RegularClass;
    lab: LabRoom;
    dateStr: string;
    slotName: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  const currentLab = labs.find(l => l.id === selectedLabId) || labs[0];
  // Exclude Saturday and Sunday: getWeekDates returns Mon..Fri (5 days)
  const weekDates = getWeekDates(anchorDate, false, false);

  const filteredLabs = categoryFilter === 'all'
    ? labs
    : labs.filter(l => l.category.includes(categoryFilter) || (categoryFilter === '세무/회계' && (l.category.includes('회계') || l.category.includes('세무') || l.category.includes('사무') || l.category.includes('금융'))));

  // Split into favorite and other labs
  const favoriteLabs = filteredLabs.filter(l => favoriteLabIds.includes(l.id));
  const otherLabs = filteredLabs.filter(l => !favoriteLabIds.includes(l.id));

  const toggleFavoriteLab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoriteLabIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem('frequent_labs_v2', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handlePrevWeek = () => {
    const prev = new Date(anchorDate);
    prev.setDate(prev.getDate() - 7);
    setAnchorDate(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(anchorDate);
    next.setDate(next.getDate() + 7);
    setAnchorDate(next);
  };

  const handleToday = () => {
    const today = new Date();
    setAnchorDate(today);
    setSelectedDailyDate(getTodayDateStr());
  };

  // Helper to find class in a slot (returns undefined on red days/holidays)
  const findClassInSlot = (labId: string, dayOfWeek: DayOfWeek, startTime: string, endTime: string, dateStr?: string) => {
    if (dateStr && getHolidayInfo(dateStr).isRedDay) {
      return undefined; // 빨간날은 수업 시간표 없음
    }
    const slotStart = timeToMinutes(startTime);
    const slotEnd = timeToMinutes(endTime);
    return classes.find(c => {
      if (c.labId !== labId || c.dayOfWeek !== dayOfWeek) return false;
      const cStart = timeToMinutes(c.startTime);
      const cEnd = timeToMinutes(c.endTime);
      return Math.max(slotStart, cStart) < Math.min(slotEnd, cEnd);
    });
  };

  // Helper to find reservation in a slot
  const findReservationInSlot = (labId: string, dateStr: string, startTime: string, endTime: string) => {
    const slotStart = timeToMinutes(startTime);
    const slotEnd = timeToMinutes(endTime);
    return reservations.find(r => {
      if (r.labId !== labId || r.date !== dateStr || r.status === 'cancelled') return false;
      const rStart = timeToMinutes(r.startTime);
      const rEnd = timeToMinutes(r.endTime);
      return Math.max(slotStart, rStart) < Math.min(slotEnd, rEnd);
    });
  };

  // Check if a slot is currently selected in multi-select mode
  const isSlotSelected = (labId: string, dateStr: string, slotName: string) => {
    return selectedGridSlots.some(
      s => s.labId === labId && s.dateStr === dateStr && s.slot.name === slotName
    );
  };

  // Toggle slot selection in multi-select mode
  const handleToggleGridSlot = (
    labId: string,
    dateStr: string,
    slot: PeriodSlot,
    classItem?: RegularClass
  ) => {
    // Prevent selecting slots on red days
    if (getHolidayInfo(dateStr).isRedDay) {
      return;
    }

    setSelectedGridSlots(prev => {
      const exists = prev.some(
        s => s.labId === labId && s.dateStr === dateStr && s.slot.name === slot.name
      );
      if (exists) {
        return prev.filter(
          s => !(s.labId === labId && s.dateStr === dateStr && s.slot.name === slot.name)
        );
      } else {
        // If selecting for a different date or lab, filter to keep same lab & date for grouped reservation
        const filteredPrev = prev.filter(s => s.labId === labId && s.dateStr === dateStr);
        return [
          ...filteredPrev,
          {
            labId,
            dateStr,
            slot,
            hasClass: Boolean(classItem),
            classItem
          }
        ].sort((a, b) => (a.slot.period || 0) - (b.slot.period || 0));
      }
    });
  };

  // Submit batch reservation from floating action bar
  const handleBatchReserve = () => {
    if (selectedGridSlots.length === 0) return;
    const targetLabId = selectedGridSlots[0].labId;
    const targetDateStr = selectedGridSlots[0].dateStr;
    const periodNames = selectedGridSlots.map(s => s.slot.name);
    const hasAnyClass = selectedGridSlots.some(s => s.hasClass);

    onSlotClick(
      targetLabId,
      targetDateStr,
      selectedGridSlots[0].slot.startTime,
      selectedGridSlots[selectedGridSlots.length - 1].slot.endTime,
      hasAnyClass,
      periodNames
    );

    setSelectedGridSlots([]);
  };

  return (
    <div id="timetable-container" className="space-y-5 relative pb-16 sm:pb-12">
      {/* Top Toolbar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm text-slate-800">
        <div className="flex flex-col gap-4">
          {/* Category Filter Pills & View Mode */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5 text-indigo-600" /> 계열별 실습실:
              </span>
              <button
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                전체 (13개 실습실)
              </button>
              <button
                onClick={() => setCategoryFilter('영상/미디어')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  categoryFilter === '영상/미디어'
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                영상/미디어 (411·412·413호)
              </button>
              <button
                onClick={() => setCategoryFilter('세무/회계')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  categoryFilter === '세무/회계'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                세무·회계·행정·금융 (314·502~505호)
              </button>
              <button
                onClick={() => setCategoryFilter('간호')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  categoryFilter === '간호'
                    ? 'bg-rose-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                간호·보건·요양 (101~103·200·201호)
              </button>
            </div>

            {/* View Mode & Multi-Select Toggle */}
            <div className="flex items-center gap-2 flex-wrap self-start md:self-auto">
              <button
                id="toggle-multi-select-mode-btn"
                onClick={() => {
                  setIsMultiSelectMode(!isMultiSelectMode);
                  if (isMultiSelectMode) setSelectedGridSlots([]);
                }}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                  isMultiSelectMode
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-400 shadow-md'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>{isMultiSelectMode ? '✓ 여러 교시 선택 중' : '여러 교시 한번에 선택'}</span>
              </button>

              <div className="inline-flex rounded-2xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
                <button
                  onClick={() => setViewMode('weekly')}
                  className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                    viewMode === 'weekly' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  주간 시간표 (월~금)
                </button>
                <button
                  onClick={() => setViewMode('daily')}
                  className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                    viewMode === 'daily' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  일간 전체 뷰
                </button>
              </div>
            </div>
          </div>

          {/* Lab Selectors: Frequently Used vs Other Labs Collapsible */}
          <div className="space-y-3 pt-1 border-t border-slate-100">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>실습실 선택</span>
                <span className="text-[11px] font-normal text-slate-500">
                  (자주 쓰는 실습실 외 기타 실습실은 펼쳐서 확인할 수 있습니다)
                </span>
              </div>
              <span className="text-[11px] text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                현재 선택: <strong className="text-indigo-700 font-bold">{currentLab.name}</strong>
              </span>
            </div>

            {/* Favorite Labs (Always Shown) + Toggle Button */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-amber-50/80 border border-amber-200/90 flex-wrap">
                <span className="text-[11px] font-bold text-amber-900 px-2 py-0.5 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>자주 쓰는 실습실:</span>
                </span>

                {favoriteLabs.map(lab => {
                  const isSelected = selectedLabId === lab.id;
                  return (
                    <div
                      key={lab.id}
                      className={`inline-flex items-center rounded-xl transition-all ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 shadow-sm font-black ring-2 ring-amber-500 scale-[1.02]'
                          : 'bg-white text-slate-700 hover:bg-amber-100 border border-amber-200'
                      }`}
                    >
                      <button
                        id={`lab-filter-btn-${lab.id}`}
                        onClick={() => setSelectedLabId(lab.id)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1"
                      >
                        <span>{lab.name}</span>
                      </button>
                      <button
                        onClick={(e) => toggleFavoriteLab(lab.id, e)}
                        title="자주 쓰는 실습실에서 해제"
                        className="pr-2 pl-0.5 py-1.5 text-amber-600 hover:text-amber-800 transition-colors cursor-pointer"
                      >
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Other Labs Toggle Button */}
              <button
                id="toggle-other-labs-btn"
                onClick={() => setIsOtherLabsOpen(!isOtherLabsOpen)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border shadow-2xs ${
                  isOtherLabsOpen
                    ? 'bg-slate-800 text-white border-slate-900 shadow-xs ring-2 ring-slate-700'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                }`}
              >
                {isOtherLabsOpen ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-slate-300" />
                    <span>기타 실습실 접기</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 text-indigo-600" />
                    <span>기타 실습실 더보기 ({otherLabs.length}개)</span>
                  </>
                )}
              </button>
            </div>

            {/* Collapsible Other Labs Area */}
            {isOtherLabsOpen && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-200 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-bold flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    기타 실습실 목록 (실습실 클릭 시 선택되며, ⭐ 클릭 시 자주 쓰는 실습실에 고정됩니다)
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">총 {otherLabs.length}개</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {otherLabs.map(lab => {
                    const isSelected = selectedLabId === lab.id;
                    return (
                      <div
                        key={lab.id}
                        className={`inline-flex items-center rounded-2xl transition-all border ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm font-bold scale-[1.02]'
                            : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200 shadow-2xs'
                        }`}
                      >
                        <button
                          id={`lab-filter-btn-${lab.id}`}
                          onClick={() => setSelectedLabId(lab.id)}
                          className="px-3 py-1.5 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
                          <span className="font-medium">{lab.name}</span>
                        </button>
                        <button
                          onClick={(e) => toggleFavoriteLab(lab.id, e)}
                          title="자주 쓰는 실습실로 등록"
                          className="pr-2.5 pl-0.5 py-1.5 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                        >
                          <Star className="w-3 h-3 hover:fill-amber-400" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Date Navigator & Current Lab Info */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap text-slate-700">
              <span className="font-bold text-slate-900 text-sm bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
                📍 {currentLab.name} ({currentLab.building})
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                담당 선생님: {currentLab.manager}
              </span>
            </div>

            {/* Date Nav Controls */}
            {viewMode === 'weekly' ? (
              <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-2xl px-2.5 py-1">
                <button
                  onClick={handlePrevWeek}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="이전 주"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleToday}
                  className="px-2.5 py-1 text-xs font-bold rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 transition-colors cursor-pointer shadow-2xs"
                >
                  오늘
                </button>
                <span className="text-xs font-medium text-slate-700 px-2 font-mono">
                  {weekDates[0].dateStr.slice(5)} ({weekDates[0].shortName}) ~ {weekDates[weekDates.length - 1].dateStr.slice(5)} ({weekDates[weekDates.length - 1].shortName})
                </span>
                <button
                  onClick={handleNextWeek}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="다음 주"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="date"
                  value={selectedDailyDate}
                  onChange={e => setSelectedDailyDate(e.target.value)}
                  className={`px-3 py-1 text-xs font-semibold bg-white border rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs ${
                    getHolidayInfo(selectedDailyDate).isRedDay ? 'border-rose-300 bg-rose-50/40 text-rose-950 font-bold' : 'border-slate-300'
                  }`}
                />
                <button
                  onClick={handleToday}
                  className="px-2.5 py-1 text-xs font-bold rounded-xl bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                >
                  오늘
                </button>

                {/* Daily date red day indicator */}
                {(() => {
                  const hol = getHolidayInfo(selectedDailyDate);
                  if (hol.isRedDay) {
                    return (
                      <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 shadow-2xs">
                        <span>🔴</span>
                        <span>{hol.holidayName || '공휴일/휴일'} (수업 없음 · 예약 불가)</span>
                      </span>
                    );
                  }
                  if (hol.isSaturday) {
                    return (
                      <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1 shadow-2xs">
                        <span>🔵</span>
                        <span>토요일 (휴무)</span>
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Multi-Select Notification Tip */}
      {isMultiSelectMode && (
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-between gap-2 text-xs text-indigo-900 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              <strong>여러 교시 선택 모드 활성화됨:</strong> 원하는 교시들을 클릭하여 선택한 후, 하단 바의 <strong>[한번에 예약하기]</strong> 버튼을 누르세요. (공휴일/휴무일 제외)
            </span>
          </div>
          <button
            onClick={() => {
              setIsMultiSelectMode(false);
              setSelectedGridSlots([]);
            }}
            className="text-[11px] font-bold text-indigo-700 underline hover:text-indigo-900 cursor-pointer shrink-0"
          >
            모드 끄기
          </button>
        </div>
      )}

      {/* Legend Bar */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-2 text-xs text-slate-600">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-rose-100 border border-rose-300"></span>
            <span className="font-semibold text-slate-800">정규 수업 (선생님 협의 예약 가능)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-indigo-100 border border-indigo-300"></span>
            <span className="font-semibold text-slate-800">학생/동아리 예약 완료</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-emerald-50 border border-emerald-400 border-dashed"></span>
            <span className="font-semibold text-emerald-800">비어있는 교시 / 예약 가능 (클릭)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded-md bg-rose-100 border border-rose-300 text-rose-700 font-bold text-[10px] flex items-center gap-0.5">
              🔴 빨간 날 (공휴일)
            </span>
            <span className="font-semibold text-rose-700">시간표 없음 & 예약 불가</span>
          </div>
        </div>
        <span className="text-[11px] text-slate-500">
          * 월~금 평일 운영 (토·일 주말 제외)
        </span>
      </div>

      {/* Main Timetable Matrix View */}
      {viewMode === 'weekly' ? (
        /* WEEKLY MATRIX VIEW (Monday ~ Friday) */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse table-fixed">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200">
                  <th className="w-24 p-3 text-center text-xs font-bold text-slate-600 border-r border-slate-200">
                    교시 / 시간
                  </th>
                  {weekDates.map(col => {
                    const isRed = col.isRedDay;
                    return (
                      <th
                        key={col.dateStr}
                        className={`p-3 text-center border-r border-slate-200 last:border-r-0 transition-colors ${
                          col.isToday
                            ? 'bg-indigo-50/80'
                            : isRed
                            ? 'bg-rose-50/60'
                            : ''
                        }`}
                      >
                        <div className="flex flex-col items-center justify-center gap-1">
                          <div className="flex items-center justify-center gap-1.5 flex-wrap">
                            <span
                              className={`text-base font-black ${
                                isRed
                                  ? 'text-rose-600'
                                  : col.isToday
                                  ? 'text-indigo-900'
                                  : 'text-slate-800'
                              }`}
                            >
                              {col.dayName}
                            </span>
                            {col.isToday && (
                              <span className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] rounded-full font-bold shadow-2xs">
                                오늘
                              </span>
                            )}
                          </div>

                          {/* Holiday / Red day Badge */}
                          {col.isHoliday && col.holidayName ? (
                            <span className="px-2 py-0.5 bg-rose-100 border border-rose-300 text-rose-700 text-[10px] font-black rounded-full shadow-2xs flex items-center gap-1">
                              <span className="text-[9px]">🔴</span>
                              <span>{col.holidayName}</span>
                            </span>
                          ) : isRed ? (
                            <span className="px-1.5 py-0.5 bg-rose-100/80 text-rose-600 text-[10px] font-bold rounded-full">
                              🔴 공휴일
                            </span>
                          ) : null}

                          <div
                            className={`text-xs font-mono mt-0.5 ${
                              isRed
                                ? 'text-rose-500 font-bold'
                                : 'text-slate-500'
                            }`}
                          >
                            {col.dateStr}
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {PERIOD_SLOTS.map(slot => {
                  return (
                    <tr key={slot.name} className={`hover:bg-slate-50/60 transition-colors ${slot.isLunch ? 'bg-amber-50/40' : ''}`}>
                      {/* Period Header Column */}
                      <td className={`p-2 text-center font-mono text-xs font-semibold border-r border-slate-200 align-middle ${slot.isLunch ? 'bg-amber-50' : 'bg-slate-50'}`}>
                        <div className={`font-black text-sm flex items-center justify-center gap-1 ${slot.isLunch ? 'text-amber-800' : 'text-slate-800'}`}>
                          {slot.isLunch && <span className="text-xs">🍽️</span>}
                          <span>{slot.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">{slot.startTime}</div>
                        <div className="text-[10px] text-slate-400">~{slot.endTime}</div>
                      </td>

                      {/* Day Columns */}
                      {weekDates.map(col => {
                        // 1. Red days have NO timetable and NO reservations allowed
                        if (col.isRedDay) {
                          return (
                            <td
                              key={`${col.dateStr}-${slot.name}`}
                              className="p-1.5 border-r border-slate-200 last:border-r-0 align-middle h-20 bg-rose-50/30 select-none"
                            >
                              <div
                                className="h-full w-full rounded-2xl p-2 bg-rose-50/60 border border-rose-200/80 text-rose-700 flex flex-col items-center justify-center text-center cursor-not-allowed shadow-2xs"
                                title={`${col.holidayName || '공휴일'}: 수업 없음 및 실습실 예약 불가`}
                              >
                                <div className="flex items-center gap-1 text-[11px] font-bold text-rose-700">
                                  <Lock className="w-3 h-3 text-rose-500" />
                                  <span>공휴일 휴무</span>
                                </div>
                                <div className="text-[10px] text-rose-500 mt-0.5 font-medium">
                                  예약 불가
                                </div>
                              </div>
                            </td>
                          );
                        }

                        const classItem = findClassInSlot(currentLab.id, col.dayOfWeek, slot.startTime, slot.endTime, col.dateStr);
                        const resItem = findReservationInSlot(currentLab.id, col.dateStr, slot.startTime, slot.endTime);
                        const isSelected = isSlotSelected(currentLab.id, col.dateStr, slot.name);

                        return (
                          <td
                            key={`${col.dateStr}-${slot.name}`}
                            className={`p-1.5 border-r border-slate-200 last:border-r-0 align-middle h-20 relative transition-all ${
                              isSelected
                                ? 'bg-indigo-100/70 ring-2 ring-indigo-500 z-10'
                                : col.isToday
                                ? 'bg-indigo-50/30'
                                : ''
                            }`}
                          >
                            {classItem ? (
                              <div
                                onClick={() => {
                                  if (isMultiSelectMode) {
                                    handleToggleGridSlot(currentLab.id, col.dateStr, slot, classItem);
                                  } else {
                                    setConsultationPrompt({
                                      classItem,
                                      lab: currentLab,
                                      dateStr: col.dateStr,
                                      slotName: slot.name,
                                      startTime: slot.startTime,
                                      endTime: slot.endTime
                                    });
                                  }
                                }}
                                className={`h-full w-full rounded-2xl p-2 text-slate-900 shadow-2xs cursor-pointer transition-all flex flex-col justify-between border ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white border-indigo-700 ring-2 ring-indigo-400 shadow-md'
                                    : 'bg-rose-50 hover:bg-rose-100 border-rose-200'
                                }`}
                                title={`정규수업: ${classItem.courseCode} ${classItem.courseName} (${classItem.professor}) - 클릭 시 예약 가능`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md font-mono ${
                                    isSelected ? 'bg-white/20 text-white' : 'bg-rose-200 text-rose-900'
                                  }`}>
                                    {isSelected ? '✓ 선택됨' : classItem.courseCode || '수업'}
                                  </span>
                                  <span className={`text-[10px] font-medium ${
                                    isSelected ? 'text-white/90' : 'text-rose-800'
                                  }`}>
                                    {classItem.professor}
                                  </span>
                                </div>
                                <div className={`text-xs font-bold truncate text-center py-0.5 ${
                                  isSelected ? 'text-white' : 'text-slate-900'
                                }`} title={classItem.courseName}>
                                  {classItem.courseName}
                                </div>
                                <div className={`text-[10px] text-center font-medium ${
                                  isSelected ? 'text-indigo-200 font-bold' : 'text-rose-700'
                                }`}>
                                  {isSelected ? '상의 후 예약' : '정규 수업'}
                                </div>
                              </div>
                            ) : resItem ? (
                              <div
                                onClick={() => onViewReservationDetail(resItem)}
                                className="h-full w-full rounded-2xl p-2 bg-indigo-50 hover:bg-indigo-100 text-slate-900 border border-indigo-200 shadow-2xs cursor-pointer transition-all flex flex-col justify-between"
                                title={`예약: ${resItem.purpose} - ${resItem.applicantName}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-indigo-200 text-indigo-900">
                                    예약
                                  </span>
                                  <span className="text-[10px] font-bold text-indigo-800">
                                    {resItem.applicantName}
                                  </span>
                                </div>
                                <div className="text-xs font-bold text-slate-900 truncate text-center py-0.5" title={resItem.purpose}>
                                  {resItem.purpose}
                                </div>
                                <div className="text-[10px] text-indigo-700 text-center font-mono font-medium">
                                  {resItem.startTime}~{resItem.endTime}
                                </div>
                              </div>
                            ) : (
                              /* Empty Available Slot (including lunch) */
                              <button
                                onClick={() => {
                                  if (isMultiSelectMode) {
                                    handleToggleGridSlot(currentLab.id, col.dateStr, slot);
                                  } else {
                                    onSlotClick(currentLab.id, col.dateStr, slot.startTime, slot.endTime);
                                  }
                                }}
                                className={`group h-full w-full rounded-2xl border transition-all flex flex-col items-center justify-center p-1 cursor-pointer ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white font-bold border-indigo-700 ring-2 ring-indigo-400 shadow-md scale-[1.02]'
                                    : slot.isLunch
                                    ? 'border-dashed border-amber-300 hover:border-amber-500 hover:bg-amber-100/60 bg-amber-50/50'
                                    : 'border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/60 bg-white'
                                }`}
                                title={`${col.dateStr} ${slot.name} (${slot.timeRange}) ${isSelected ? '선택 해제' : '예약하기'}`}
                              >
                                {isSelected ? (
                                  <span className="text-xs font-bold flex items-center gap-1 text-white">
                                    <Check className="w-4 h-4 stroke-[3]" />
                                    <span>선택됨</span>
                                  </span>
                                ) : (
                                  <span className={`text-xs font-semibold flex items-center gap-1 transition-colors ${
                                    slot.isLunch
                                      ? 'text-amber-800 group-hover:text-amber-900 group-hover:font-bold'
                                      : 'text-slate-400 group-hover:text-emerald-700 group-hover:font-bold'
                                  }`}>
                                    <Plus className={`w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity ${slot.isLunch ? 'text-amber-600' : 'text-emerald-600'}`} />
                                    <span>{slot.isLunch ? '점심 예약' : '예약 가능'}</span>
                                  </span>
                                )}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* DAILY MULTI-LAB COMPARISON VIEW */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-800">
          <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                {formatKoreanDate(selectedDailyDate)} 전체 실습실 현황
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              실습실별 교시 현황을 한눈에 비교하고 빈자리를 클릭하세요.
            </span>
          </div>

          {/* Red day notice banner on Daily View */}
          {(() => {
            const hol = getHolidayInfo(selectedDailyDate);
            if (hol.isRedDay) {
              return (
                <div className="p-4 bg-rose-50 border-b border-rose-200 text-rose-900 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 font-bold text-lg shrink-0">
                    🔴
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-rose-950">
                      오늘은 {hol.holidayName || '법정공휴일/휴무일'}입니다.
                    </h4>
                    <p className="text-xs text-rose-700 mt-0.5">
                      공휴일에는 정규 수업 시간표가 운영되지 않으며, 실습실 예약 및 이용이 불가합니다.
                    </p>
                  </div>
                </div>
              );
            }
            if (hol.isSaturday) {
              return (
                <div className="p-3.5 bg-blue-50 border-b border-blue-200 text-blue-900 flex items-center gap-2.5 text-xs">
                  <span className="text-base">🔵</span>
                  <span className="font-bold">토요일은 실습실 미운영일(주말 휴무)입니다. 평일(월~금) 시간표를 확인해주세요.</span>
                </div>
              );
            }
            return null;
          })()}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse table-fixed">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="w-24 p-3 text-center text-xs font-bold text-slate-600 border-r border-slate-200">
                    교시
                  </th>
                  {filteredLabs.map(lab => (
                    <th key={lab.id} className="p-2.5 text-center border-r border-slate-200 last:border-r-0">
                      <div className="text-xs font-black text-slate-900 truncate">
                        {lab.name}
                      </div>
                      <div className="text-[11px] text-indigo-700 font-medium truncate">
                        {lab.category}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {PERIOD_SLOTS.map(slot => {
                  const dayOfWeek = getDayOfWeekFromDate(selectedDailyDate);
                  const isDailyRed = getHolidayInfo(selectedDailyDate).isRedDay;
                  const isDailySat = getHolidayInfo(selectedDailyDate).isSaturday;

                  return (
                    <tr key={slot.name} className={`hover:bg-slate-50 transition-colors ${slot.isLunch ? 'bg-amber-50/40' : ''}`}>
                      <td className={`p-2 text-center font-mono text-xs font-bold border-r border-slate-200 ${slot.isLunch ? 'bg-amber-50 text-amber-900' : 'bg-slate-50 text-slate-800'}`}>
                        <div className="flex items-center justify-center gap-1">
                          {slot.isLunch && <span className="text-xs">🍽️</span>}
                          <span>{slot.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">{slot.startTime}</div>
                      </td>

                      {filteredLabs.map(lab => {
                        // If daily date is red day or weekend, slots are disabled
                        if (isDailyRed || isDailySat) {
                          return (
                            <td key={`${lab.id}-${slot.name}`} className="p-1 border-r border-slate-200 last:border-r-0 h-14 bg-rose-50/20 select-none">
                              <div className="h-full w-full rounded-xl p-1 bg-rose-50/50 border border-rose-200/60 text-rose-600 flex flex-col items-center justify-center text-center cursor-not-allowed">
                                <span className="text-[11px] font-bold text-rose-700">🔴 {isDailyRed ? '공휴일' : '주말'}</span>
                                <span className="text-[9px] text-rose-500">예약 불가</span>
                              </div>
                            </td>
                          );
                        }

                        const classItem = findClassInSlot(lab.id, dayOfWeek, slot.startTime, slot.endTime, selectedDailyDate);
                        const resItem = findReservationInSlot(lab.id, selectedDailyDate, slot.startTime, slot.endTime);
                        const isSelected = isSlotSelected(lab.id, selectedDailyDate, slot.name);

                        return (
                          <td key={`${lab.id}-${slot.name}`} className={`p-1 border-r border-slate-200 last:border-r-0 h-14 ${
                            isSelected ? 'bg-indigo-100/70 ring-2 ring-indigo-500' : ''
                          }`}>
                            {classItem ? (
                              <div
                                onClick={() => {
                                  if (isMultiSelectMode) {
                                    handleToggleGridSlot(lab.id, selectedDailyDate, slot, classItem);
                                  } else {
                                    setConsultationPrompt({
                                      classItem,
                                      lab,
                                      dateStr: selectedDailyDate,
                                      slotName: slot.name,
                                      startTime: slot.startTime,
                                      endTime: slot.endTime
                                    });
                                  }
                                }}
                                className={`h-full w-full rounded-xl p-1.5 text-xs cursor-pointer flex flex-col justify-center text-center shadow-2xs transition-all border ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white border-indigo-700 font-bold'
                                    : 'bg-rose-50 hover:bg-rose-100 text-slate-900 border-rose-200'
                                }`}
                                title={`수업: ${classItem.courseName} (${classItem.professor}) - 클릭 시 예약 가능`}
                              >
                                <div className="font-bold truncate text-[11px]">{isSelected ? '✓ 선택됨' : classItem.courseName}</div>
                                <div className={`text-[10px] truncate font-medium ${isSelected ? 'text-indigo-200' : 'text-rose-700'}`}>
                                  {classItem.professor}
                                </div>
                              </div>
                            ) : resItem ? (
                              <div
                                onClick={() => onViewReservationDetail(resItem)}
                                className="h-full w-full rounded-xl p-1.5 bg-indigo-50 hover:bg-indigo-100 text-slate-900 border border-indigo-200 text-xs cursor-pointer flex flex-col justify-center text-center shadow-2xs"
                                title={`예약: ${resItem.applicantName} (${resItem.purpose})`}
                              >
                                <div className="font-bold truncate text-[11px] text-slate-900">{resItem.purpose}</div>
                                <div className="text-[10px] text-indigo-700 truncate font-medium">{resItem.applicantName}</div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  if (isMultiSelectMode) {
                                    handleToggleGridSlot(lab.id, selectedDailyDate, slot);
                                  } else {
                                    onSlotClick(lab.id, selectedDailyDate, slot.startTime, slot.endTime);
                                  }
                                }}
                                className={`group h-full w-full rounded-xl border transition-all flex items-center justify-center cursor-pointer text-[11px] ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white font-bold border-indigo-700 shadow-xs'
                                    : slot.isLunch
                                    ? 'border-dashed border-amber-300 hover:border-amber-500 hover:bg-amber-100/60 text-amber-800'
                                    : 'border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/60 text-slate-400 hover:text-emerald-700'
                                }`}
                              >
                                <span>{isSelected ? '✓ 선택됨' : slot.isLunch ? '점심 예약' : '예약'}</span>
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Action Bar when multiple slots are selected */}
      {selectedGridSlots.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl bg-slate-900/95 backdrop-blur-md text-white px-4 sm:px-6 py-3.5 rounded-3xl shadow-2xl border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 text-lg font-bold shrink-0">
              ✨
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-indigo-300">
                {selectedGridSlots[0]?.dateStr ? formatKoreanDate(selectedGridSlots[0].dateStr) : ''} ·{' '}
                <span className="text-white font-black">{selectedGridSlots.length}개 교시 선택됨</span>
              </div>
              <div className="text-xs font-medium text-slate-200 truncate mt-0.5">
                {selectedGridSlots.map(s => s.slot.name).join(', ')} (
                {selectedGridSlots[0]?.slot.startTime} ~ {selectedGridSlots[selectedGridSlots.length - 1]?.slot.endTime})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
            <button
              onClick={() => setSelectedGridSlots([])}
              className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
            >
              선택 취소
            </button>
            <button
              id="batch-reserve-floating-btn"
              onClick={handleBatchReserve}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-md shadow-indigo-600/30 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{selectedGridSlots.length}개 교시 일괄 예약하기</span>
              <span>🚀</span>
            </button>
          </div>
        </div>
      )}

      {/* Teacher Consultation Confirmation Prompt Dialog */}
      {consultationPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-amber-500 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-bold">
                  🤝
                </div>
                <div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/20">
                    정규 수업 시간표 안내
                  </span>
                  <h3 className="text-base font-bold mt-1">
                    선생님과 상의 확인
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setConsultationPrompt(null)}
                className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800">
                    {consultationPrompt.slotName} ({consultationPrompt.startTime} ~ {consultationPrompt.endTime})
                  </span>
                  <span className="text-xs font-mono bg-white px-2 py-0.5 rounded-md border border-amber-200 text-amber-900 font-bold">
                    {consultationPrompt.classItem.courseCode}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {consultationPrompt.classItem.courseName}
                </div>
                <div className="text-xs text-slate-600 flex items-center justify-between pt-1 border-t border-amber-200/60">
                  <span>담당: <strong className="text-slate-900">{consultationPrompt.classItem.professor}</strong> 선생님</span>
                  <span>{consultationPrompt.classItem.department}</span>
                </div>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed space-y-2">
                <p>
                  해당 시간은 <strong>{consultationPrompt.classItem.professor} 선생님의 정규 수업</strong>이 배정되어 있습니다.
                </p>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                  💡 <strong>이용 안내:</strong> 담당 선생님과 사전 상의하여 실습실 이용 허락을 받으신 경우에만 예약 신청이 가능합니다.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConsultationPrompt(null)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer border border-slate-300"
                >
                  취소
                </button>
                <button
                  type="button"
                  id="consultation-proceed-btn"
                  onClick={() => {
                    const { lab, dateStr, startTime, endTime, slotName } = consultationPrompt;
                    setConsultationPrompt(null);
                    onSlotClick(lab.id, dateStr, startTime, endTime, true, [slotName]);
                  }}
                  className="px-5 py-2.5 text-xs font-bold rounded-2xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white transition-all shadow-md shadow-amber-600/20 cursor-pointer flex items-center gap-1.5"
                >
                  <span>상의 완료 (예약 진행하기)</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


