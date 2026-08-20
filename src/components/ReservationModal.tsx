import React, { useState, useEffect, useMemo } from 'react';
import { LabRoom, RegularClass, Reservation } from '../types';
import {
  PERIOD_SLOTS,
  PeriodSlot,
  getTodayDateStr,
  formatKoreanDate,
  checkReservationConflict,
  getDayOfWeekFromDate,
  isTimeOverlapping,
  getHolidayInfo,
  formatDateToYYYYMMDD
} from '../utils/timeUtils';
import {
  X,
  Calendar,
  Clock,
  Building2,
  User,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  Check
} from 'lucide-react';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  labs: LabRoom[];
  classes: RegularClass[];
  reservations: Reservation[];
  initialLabId?: string;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  initialPeriodNames?: string[];
  initialTeacherConsulted?: boolean;
  onConfirmReservation: (newReservation: Reservation | Reservation[]) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  onClose,
  labs,
  classes,
  reservations,
  initialLabId,
  initialDate,
  initialStartTime,
  initialEndTime,
  initialPeriodNames,
  initialTeacherConsulted = false,
  onConfirmReservation
}) => {
  const [labId, setLabId] = useState<string>(initialLabId || labs[0]?.id || '');
  const [date, setDate] = useState<string>(initialDate || getTodayDateStr());

  // Selected period slot names (support multiple periods e.g. ['1교시', '2교시'])
  const [selectedPeriodNames, setSelectedPeriodNames] = useState<string[]>(() => {
    if (initialPeriodNames && initialPeriodNames.length > 0) {
      return initialPeriodNames;
    }
    if (initialStartTime) {
      const match = PERIOD_SLOTS.find(s => s.startTime === initialStartTime);
      if (match) return [match.name];
    }
    return [PERIOD_SLOTS[PERIOD_SLOTS.length - 1].name]; // Default 7교시
  });

  const [applicantName, setApplicantName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [isTeacherConsulted, setIsTeacherConsulted] = useState(initialTeacherConsulted);

  // Sync props when modal opens or initial values change
  useEffect(() => {
    if (isOpen) {
      if (initialLabId) setLabId(initialLabId);
      if (initialDate) setDate(initialDate);

      if (initialPeriodNames && initialPeriodNames.length > 0) {
        setSelectedPeriodNames(initialPeriodNames);
      } else if (initialStartTime) {
        const match = PERIOD_SLOTS.find(s => s.startTime === initialStartTime);
        if (match) {
          setSelectedPeriodNames([match.name]);
        } else {
          setSelectedPeriodNames([PERIOD_SLOTS[0].name]);
        }
      }
      setIsTeacherConsulted(Boolean(initialTeacherConsulted));
    }
  }, [isOpen, initialLabId, initialDate, initialStartTime, initialEndTime, initialPeriodNames, initialTeacherConsulted]);

  // Selected PeriodSlot objects sorted by period order
  const selectedSlots = useMemo(() => {
    return PERIOD_SLOTS.filter(s => selectedPeriodNames.includes(s.name));
  }, [selectedPeriodNames]);

  // Toggle single period selection (second click deselects)
  const handleTogglePeriod = (slotName: string) => {
    setSelectedPeriodNames(prev => {
      if (prev.includes(slotName)) {
        return prev.filter(name => name !== slotName);
      } else {
        return [...prev, slotName];
      }
    });
  };

  // Quick preset selections
  const handleSelectAll = () => {
    setSelectedPeriodNames(PERIOD_SLOTS.map(s => s.name));
  };

  const handleSelectMorning = () => {
    setSelectedPeriodNames(['1교시', '2교시', '3교시', '4교시']);
  };

  const handleSelectAfternoon = () => {
    setSelectedPeriodNames(['5교시', '6교시', '7교시']);
  };

  const handleSelectConsecutiveAfter = (startSlot: PeriodSlot) => {
    const startIndex = PERIOD_SLOTS.findIndex(s => s.name === startSlot.name);
    if (startIndex !== -1) {
      const remaining = PERIOD_SLOTS.slice(startIndex).map(s => s.name);
      setSelectedPeriodNames(remaining);
    }
  };

  // Check conflicts for EACH selected period
  const conflictsPerSlot = useMemo(() => {
    if (!labId || !date || selectedSlots.length === 0) return [];
    return selectedSlots.map(slot => {
      const conflict = checkReservationConflict(labId, date, slot.startTime, slot.endTime, classes, reservations);
      return {
        slot,
        ...conflict
      };
    });
  }, [labId, date, selectedSlots, classes, reservations]);

  // Reservation conflicts (blocked, cannot proceed for those slots)
  const holidayInfo = getHolidayInfo(date);
  const isDateHoliday = holidayInfo.isHoliday;

  const reservationConflicts = conflictsPerSlot.filter(c => c.conflictingReservation);

  // Class conflicts (can be approved if teacher is consulted)
  const classConflicts = isDateHoliday ? [] : conflictsPerSlot.filter(c => c.conflictingClass && !c.conflictingReservation);
  const conflictingClasses = useMemo(() => {
    const list: RegularClass[] = [];
    classConflicts.forEach(c => {
      if (c.conflictingClass && !list.some(existing => existing.id === c.conflictingClass!.id)) {
        list.push(c.conflictingClass);
      }
    });
    return list;
  }, [classConflicts]);

  const hasAnyReservationConflict = reservationConflicts.length > 0;
  const hasClassConflict = classConflicts.length > 0;

  const canSubmit = !isDateHoliday && applicantName.trim().length > 0 && selectedSlots.length > 0 && (
    !hasAnyReservationConflict &&
    (!hasClassConflict || isTeacherConsulted)
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const dayOfWeek = getDayOfWeekFromDate(date);

    // Create reservation for each selected slot
    const newReservations: Reservation[] = selectedSlots.map((slot, index) => {
      const classInSlot = classes.find(
        c => c.labId === labId &&
             c.dayOfWeek === dayOfWeek &&
             isTimeOverlapping(slot.startTime, slot.endTime, c.startTime, c.endTime)
      );

      const isConsulted = Boolean(classInSlot && isTeacherConsulted);
      const teacherName = classInSlot?.professor;

      const slotPurpose = purpose.trim()
        ? purpose.trim()
        : isConsulted && teacherName
        ? `[${teacherName} 선생님 협의] ${slot.name} 실습실 이용`
        : `${slot.name} 실습실 이용 및 자율 학습`;

      return {
        id: `res-${Date.now().toString().slice(-6)}-${slot.period || index}`,
        labId,
        date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        applicantName: applicantName.trim(),
        purpose: slotPurpose,
        status: 'confirmed',
        createdAt: new Date().toLocaleString('ko-KR'),
        teacherConsulted: isConsulted,
        consultedTeacherName: isConsulted ? teacherName : undefined
      };
    });

    if (newReservations.length === 1) {
      onConfirmReservation(newReservations[0]);
    } else {
      onConfirmReservation(newReservations);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div
        id="reservation-modal"
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 text-slate-800"
      >
        {/* Header */}
        <div className="bg-slate-50 p-5 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">실습실 교시 일괄 예약</h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  다중 교시 선택 가능
                </span>
              </div>
              <p className="text-xs text-slate-500">
                원하는 교시를 여러 개 클릭하여 한번에 편리하게 예약할 수 있습니다.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Section 1: Lab & Date Selection */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-600" />
              실습실 및 날짜 선택
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Lab Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  실습실
                </label>
                <select
                  value={labId}
                  onChange={e => setLabId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  {labs.map(l => (
                    <option key={l.id} value={l.id} className="bg-white text-slate-900">
                      {l.roomNumber} - {l.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Selector */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    예약 날짜
                  </label>
                  {(() => {
                    const hol = getHolidayInfo(date);
                    if (hol.isRedDay) {
                      return (
                        <span className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>🔴</span>
                          <span>{hol.holidayName || '공휴일/빨간 날'}</span>
                        </span>
                      );
                    }
                    if (hol.isSaturday) {
                      return (
                        <span className="text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>🔵</span>
                          <span>토요일</span>
                        </span>
                      );
                    }
                    return null;
                  })()}
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  min={getTodayDateStr()}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium ${
                    getHolidayInfo(date).isRedDay
                      ? 'border-rose-300 bg-rose-50/30 text-rose-950 font-bold'
                      : 'border-slate-300'
                  }`}
                />

                {/* Quick Date Chips (Weekdays Only) */}
                <div className="flex items-center gap-1 mt-2 flex-wrap">
                  {(() => {
                    const chips = [];
                    const baseDate = new Date();
                    let added = 0;
                    let dayOffset = 0;
                    while (added < 5 && dayOffset < 14) {
                      const d = new Date(baseDate);
                      d.setDate(baseDate.getDate() + dayOffset);
                      const dayOfWeek = d.getDay();
                      dayOffset++;
                      // Skip Saturday (6) and Sunday (0)
                      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

                      const dStr = formatDateToYYYYMMDD(d);
                      const hol = getHolidayInfo(dStr);
                      const label = dayOffset === 1 ? '오늘' : dayOffset === 2 ? '내일' : `${d.getMonth() + 1}/${d.getDate()} (${SHORT_DAY_NAMES_KR[dayOfWeek as DayOfWeek]})`;
                      const isSelected = date === dStr;
                      added++;

                      chips.push(
                        <button
                          key={dStr}
                          type="button"
                          onClick={() => setDate(dStr)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-0.5 border ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-700 font-bold shadow-2xs'
                              : hol.isHoliday
                              ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {hol.isHoliday && <span className="text-[9px]">🔴</span>}
                          <span>{label}</span>
                          {hol.isHoliday && hol.holidayName && (
                            <span className="text-[9px] opacity-85 font-bold">({hol.holidayName})</span>
                          )}
                        </button>
                      );
                    }
                    return chips;
                  })()}
                </div>
              </div>
            </div>

            {/* Multi-Period Selection Buttons */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>예약할 교시 선택 (클릭하여 추가/해제)</span>
                </label>

                {/* Quick Selection Shortcuts */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                  >
                    전체 선택
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectMorning}
                    className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                  >
                    오전 (1~4교시)
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectAfternoon}
                    className="px-2 py-1 text-[11px] font-semibold rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                  >
                    오후 (5~7교시)
                  </button>
                </div>
              </div>

              {/* Period Slots Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PERIOD_SLOTS.map(slot => {
                  const isSelected = selectedPeriodNames.includes(slot.name);
                  const isLunch = slot.isLunch;

                  // Check if this slot has conflict on this date
                  const dayOfWeek = getDayOfWeekFromDate(date);
                  const hasClass = classes.some(
                    c => c.labId === labId && c.dayOfWeek === dayOfWeek && isTimeOverlapping(slot.startTime, slot.endTime, c.startTime, c.endTime)
                  );
                  const hasRes = reservations.some(
                    r => r.labId === labId && r.date === date && r.status !== 'cancelled' && isTimeOverlapping(slot.startTime, slot.endTime, r.startTime, r.endTime)
                  );

                  return (
                    <button
                      key={slot.name}
                      type="button"
                      onClick={() => handleTogglePeriod(slot.name)}
                      className={`p-2.5 rounded-2xl transition-all cursor-pointer flex flex-col items-center justify-center text-center border relative select-none ${
                        isSelected
                          ? isLunch
                            ? 'bg-amber-500 text-white font-bold border-amber-600 ring-2 ring-amber-400 shadow-sm scale-[1.02]'
                            : 'bg-indigo-600 text-white font-bold border-indigo-600 ring-2 ring-indigo-400 shadow-sm scale-[1.02]'
                          : hasRes
                          ? 'bg-rose-50/70 text-rose-800 border-rose-200 hover:bg-rose-100'
                          : hasClass
                          ? 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100'
                          : isLunch
                          ? 'bg-amber-50/50 text-amber-900 border-amber-200 hover:bg-amber-100'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {/* Selected Checkmark Badge */}
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-white/30 flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}

                      <div className="text-xs font-bold flex items-center gap-1">
                        {isLunch && <span>🍽️</span>}
                        <span>{slot.name}</span>
                      </div>
                      <div className={`text-[10px] font-mono mt-0.5 ${
                        isSelected ? 'text-white/90 font-medium' : 'text-slate-500'
                      }`}>
                        {slot.startTime} ~ {slot.endTime}
                      </div>

                      {/* Small Status Tag */}
                      {!isSelected && (
                        <div className="mt-1">
                          {hasRes ? (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 font-medium">
                              예약됨
                            </span>
                          ) : hasClass ? (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-medium">
                              수업 있음
                            </span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-medium">
                              예약 가능
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Summary Pill */}
              <div className={`mt-2.5 p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                selectedSlots.length === 0
                  ? 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                  : 'bg-indigo-50/80 border-indigo-100 text-indigo-900'
              }`}>
                <span className="font-semibold flex items-center gap-1.5">
                  <span>✨ 선택된 교시:</span>
                  <span className={selectedSlots.length === 0 ? 'font-medium text-slate-500' : 'font-bold text-indigo-700'}>
                    {selectedSlots.length > 0
                      ? `${selectedSlots.length}개 (${selectedSlots.map(s => s.name).join(', ')})`
                      : '0개 (위의 교시 버튼을 눌러 선택해주세요)'}
                  </span>
                </span>
                <span className="text-[11px] font-mono text-indigo-600 font-medium">
                  {selectedSlots.length > 0
                    ? `${selectedSlots[0].startTime} ~ ${selectedSlots[selectedSlots.length - 1].endTime}`
                    : '교시 미선택'}
                </span>
              </div>
            </div>

            {/* Conflict & Consultation Alerts */}
            {isDateHoliday ? (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5 shadow-2xs">
                <span className="text-base leading-none">🔴</span>
                <div className="space-y-1">
                  <strong className="font-bold block text-rose-950">
                    선택하신 날짜는 법정공휴일 [{holidayInfo.holidayName || '공휴일'}]입니다
                  </strong>
                  <p className="text-rose-700 text-[11px] leading-relaxed">
                    공휴일에는 휴교로 인해 정규 수업이 없으며, 실습실 예약 및 개방이 진행되지 않습니다. 다른 평일 날짜를 선택해주세요.
                  </p>
                </div>
              </div>
            ) : hasAnyReservationConflict ? (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="font-bold block text-rose-900">
                    선택한 교시 중 이미 다른 예약이 존재합니다
                  </strong>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {reservationConflicts.map(rc => (
                      <li key={rc.slot.name}>
                        <strong>{rc.slot.name}</strong>: {rc.reason}
                      </li>
                    ))}
                  </ul>
                  <span className="text-[11px] text-rose-700 block mt-1">
                    다른 예약과 겹치지 않는 교시만 선택하거나 다른 실습실을 이용해주세요.
                  </span>
                </div>
              </div>
            ) : hasClassConflict && conflictingClasses.length > 0 ? (
              <div className={`p-3.5 rounded-2xl border text-xs transition-all space-y-2.5 ${
                isTeacherConsulted
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}>
                <div className="flex items-start gap-2">
                  {isTeacherConsulted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="font-bold block text-slate-900">
                      선택한 교시에 정규 수업이 배정되어 있습니다
                    </strong>
                    <div className="mt-1 space-y-0.5 text-slate-700">
                      {conflictingClasses.map(cls => (
                        <div key={cls.id} className="text-[11px]">
                          • <strong>{cls.courseName}</strong> ({cls.professor} 선생님 · {cls.startTime}~{cls.endTime})
                        </div>
                      ))}
                    </div>
                    <p className="text-slate-600 mt-1">
                      담당 선생님과 상의하여 이용 허락을 받으셨다면 체크 후 예약할 수 있습니다.
                    </p>
                  </div>
                </div>

                {/* Consultation Confirmation Checkbox */}
                <label className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                  isTeacherConsulted
                    ? 'bg-white border-emerald-300 shadow-xs'
                    : 'bg-white border-amber-200 hover:border-amber-400'
                }`}>
                  <input
                    type="checkbox"
                    id="teacher-consult-checkbox"
                    checked={isTeacherConsulted}
                    onChange={e => setIsTeacherConsulted(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-900">
                      해당 교시의 모든 수업 담당 선생님({conflictingClasses.map(c => `${c.professor} 선생님`).join(', ')})과 사전 상의 및 이용 허락을 받았습니다.
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      체크 시 선생님 협의 완료 상태로 {selectedSlots.length}개 교시 예약이 접수됩니다.
                    </span>
                  </div>
                </label>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">
                  {formatKoreanDate(date)} 선택한 {selectedSlots.length}개 교시({selectedSlots.map(s => s.name).join(', ')}) 모두 즉시 예약 가능합니다.
                </span>
              </div>
            )}
          </div>

          {/* Section 2: Simple Applicant Name & Purpose */}
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                신청자 이름 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="예: 홍길동"
                value={applicantName}
                onChange={e => setApplicantName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                이용 목적 (한 줄 입력)
              </label>
              <input
                type="text"
                placeholder={
                  hasClassConflict && conflictingClasses.length > 0
                    ? `예: ${conflictingClasses.map(c => c.professor).join(', ')} 선생님 허락 하에 방과후/동아리 실습 진행`
                    : '예: 자율 간호술기 실습, 과제 수행 및 스터디 등'
                }
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-between gap-2.5">
            <div className="text-xs text-slate-500 font-medium">
              총 <strong className="text-indigo-600 font-bold">{selectedSlots.length}개</strong> 교시 예약
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer border border-slate-300"
              >
                취소
              </button>
              <button
                type="submit"
                id="submit-reservation-btn"
                disabled={!canSubmit}
                className={`px-5 py-2.5 text-xs sm:text-sm font-bold rounded-2xl transition-all cursor-pointer ${
                  !canSubmit
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
                    : hasClassConflict && isTeacherConsulted
                    ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-md shadow-indigo-600/20'
                }`}
              >
                {isDateHoliday
                  ? `🔴 공휴일 (${holidayInfo.holidayName || '휴교'} 예약 불가)`
                  : selectedSlots.length === 0
                  ? '교시를 선택해주세요'
                  : hasClassConflict && isTeacherConsulted
                  ? `선생님 협의 승인 (${selectedSlots.length}개 교시 일괄 예약)`
                  : `${selectedSlots.length}개 교시 일괄 예약 완료`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

