import { DayOfWeek, RegularClass, Reservation } from '../types';

export interface PeriodSlot {
  period: number;      // 1..7 (0: 점심)
  name: string;        // "1교시", "점심시간"
  timeRange: string;   // "08:50 ~ 09:40"
  startTime: string;   // "08:50"
  endTime: string;     // "09:40"
  isBreak?: boolean;
  isLunch?: boolean;
}

export const PERIOD_SLOTS: PeriodSlot[] = [
  { period: 1, name: '1교시', timeRange: '08:50 ~ 09:40', startTime: '08:50', endTime: '09:40' },
  { period: 2, name: '2교시', timeRange: '09:50 ~ 10:40', startTime: '09:50', endTime: '10:40' },
  { period: 3, name: '3교시', timeRange: '10:50 ~ 11:40', startTime: '10:50', endTime: '11:40' },
  { period: 4, name: '4교시', timeRange: '11:50 ~ 12:40', startTime: '11:50', endTime: '12:40' },
  { period: 0, name: '점심시간', timeRange: '12:40 ~ 13:40', startTime: '12:40', endTime: '13:40', isLunch: true },
  { period: 5, name: '5교시', timeRange: '13:40 ~ 14:30', startTime: '13:40', endTime: '14:30' },
  { period: 6, name: '6교시', timeRange: '14:40 ~ 15:30', startTime: '14:40', endTime: '15:30' },
  { period: 7, name: '7교시', timeRange: '15:45 ~ 16:35', startTime: '15:45', endTime: '16:35' }
];

export const HOURS_LIST = [
  '08:50', '09:50', '10:50', '11:50', '12:40',
  '13:40', '14:40', '15:45', '16:35'
];

export const DAY_NAMES_KR: Record<DayOfWeek, string> = {
  0: '일요일',
  1: '월요일',
  2: '화요일',
  3: '수요일',
  4: '목요일',
  5: '금요일',
  6: '토요일'
};

export const SHORT_DAY_NAMES_KR: Record<DayOfWeek, string> = {
  0: '일',
  1: '월',
  2: '화',
  3: '수',
  4: '목',
  5: '금',
  6: '토'
};

/**
 * Korean Public Holidays & Special Days Database
 * Covers recurring annual fixed holidays and year-specific substitute/lunar holidays
 */
export const KOREAN_HOLIDAYS_MAP: Record<string, string> = {
  // 2024
  '2024-01-01': '신정',
  '2024-02-09': '설날 연휴',
  '2024-02-10': '설날',
  '2024-02-11': '설날 연휴',
  '2024-02-12': '설날 대체공휴일',
  '2024-03-01': '3·1절',
  '2024-04-10': '제22대 국회의원선거',
  '2024-05-05': '어린이날',
  '2024-05-06': '어린이날 대체공휴일',
  '2024-05-15': '부처님오신날',
  '2024-06-06': '현충일',
  '2024-08-15': '광복절',
  '2024-09-16': '추석 연휴',
  '2024-09-17': '추석',
  '2024-09-18': '추석 연휴',
  '2024-10-01': '국군의 날 (임시공휴일)',
  '2024-10-03': '개천절',
  '2024-10-09': '한글날',
  '2024-12-25': '성탄절',

  // 2025
  '2025-01-01': '신정',
  '2025-01-28': '설날 연휴',
  '2025-01-29': '설날',
  '2025-01-30': '설날 연휴',
  '2025-03-01': '3·1절',
  '2025-03-03': '3·1절 대체공휴일',
  '2025-05-05': '어린이날',
  '2025-05-06': '부처님오신날 대체공휴일',
  '2025-06-06': '현충일',
  '2025-08-15': '광복절',
  '2025-10-03': '개천절',
  '2025-10-05': '추석 연휴',
  '2025-10-06': '추석',
  '2025-10-07': '추석 연휴',
  '2025-10-08': '추석 대체공휴일',
  '2025-10-09': '한글날',
  '2025-12-25': '성탄절',

  // 2026
  '2026-01-01': '신정',
  '2026-02-16': '설날 연휴',
  '2026-02-17': '설날',
  '2026-02-18': '설날 연휴',
  '2026-03-01': '3·1절',
  '2026-03-02': '3·1절 대체공휴일',
  '2026-05-05': '어린이날',
  '2026-05-24': '부처님오신날',
  '2026-05-25': '부처님오신날 대체공휴일',
  '2026-06-03': '제9회 지방선거',
  '2026-06-06': '현충일',
  '2026-08-15': '광복절',
  '2026-08-17': '광복절 대체공휴일',
  '2026-09-24': '추석 연휴',
  '2026-09-25': '추석',
  '2026-09-26': '추석 연휴',
  '2026-10-03': '개천절',
  '2026-10-05': '개천절 대체공휴일',
  '2026-10-09': '한글날',
  '2026-12-25': '성탄절',

  // 2027
  '2027-01-01': '신정',
  '2027-02-06': '설날 연휴',
  '2027-02-07': '설날',
  '2027-02-08': '설날 연휴',
  '2027-02-09': '설날 대체공휴일',
  '2027-03-01': '3·1절',
  '2027-05-05': '어린이날',
  '2027-05-13': '부처님오신날',
  '2027-06-06': '현충일',
  '2027-06-07': '현충일 대체공휴일',
  '2027-08-15': '광복절',
  '2027-08-16': '광복절 대체공휴일',
  '2027-09-14': '추석 연휴',
  '2027-09-15': '추석',
  '2027-09-16': '추석 연휴',
  '2027-10-03': '개천절',
  '2027-10-04': '개천절 대체공휴일',
  '2027-10-09': '한글날',
  '2027-10-11': '한글날 대체공휴일',
  '2027-12-25': '성탄절'
};

// Recurring fixed MM-DD holidays
export const FIXED_ANNUAL_HOLIDAYS: Record<string, string> = {
  '01-01': '신정',
  '03-01': '3·1절',
  '05-05': '어린이날',
  '06-06': '현충일',
  '08-15': '광복절',
  '10-03': '개천절',
  '10-09': '한글날',
  '12-25': '성탄절'
};

export interface HolidayInfo {
  isHoliday: boolean;       // 법정공휴일/국경일 여부
  isRedDay: boolean;        // 빨간 날 (일요일 또는 공휴일)
  isSaturday: boolean;      // 토요일 (파란 날)
  isSunday: boolean;        // 일요일
  holidayName?: string;     // 공휴일 명칭 (예: 광복절, 삼일절 등)
}

/**
 * Check if a given date string (YYYY-MM-DD) is a public holiday, Sunday (Red Day), or Saturday
 */
export function getHolidayInfo(dateStr: string): HolidayInfo {
  if (!dateStr) {
    return { isHoliday: false, isRedDay: false, isSaturday: false, isSunday: false };
  }

  const dayOfWeek = getDayOfWeekFromDate(dateStr);
  const isSunday = dayOfWeek === 0;
  const isSaturday = dayOfWeek === 6;

  // 1. Direct match in holiday map
  let holidayName = KOREAN_HOLIDAYS_MAP[dateStr];

  // 2. Check annual recurring MM-DD
  if (!holidayName) {
    const mmDd = dateStr.slice(5); // "MM-DD"
    holidayName = FIXED_ANNUAL_HOLIDAYS[mmDd];
  }

  const isHoliday = Boolean(holidayName);
  const isRedDay = isSunday || isHoliday;

  return {
    isHoliday,
    isRedDay,
    isSaturday,
    isSunday,
    holidayName: holidayName || (isSunday ? '일요일' : undefined)
  };
}

/** Convert "HH:mm" to minutes from midnight */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** Convert minutes from midnight to "HH:mm" */
export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Check if two time spans overlap: [startA, endA) and [startB, endB) */
export function isTimeOverlapping(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const a1 = timeToMinutes(startA);
  const a2 = timeToMinutes(endA);
  const b1 = timeToMinutes(startB);
  const b2 = timeToMinutes(endB);
  return Math.max(a1, b1) < Math.min(a2, b2);
}

/** Get DayOfWeek (0..6) for a "YYYY-MM-DD" string */
export function getDayOfWeekFromDate(dateStr: string): DayOfWeek {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getDay() as DayOfWeek;
}

export interface WeekDateItem {
  dateStr: string;
  dayOfWeek: DayOfWeek;
  dayName: string;
  shortName: string;
  isToday: boolean;
  isRedDay: boolean;
  isSaturday: boolean;
  isSunday: boolean;
  isHoliday: boolean;
  holidayName?: string;
}

/** Get Monday through Friday dates for a week given any anchor date (Excludes Saturday & Sunday) */
export function getWeekDates(anchorDate: Date, includeSaturday = false, includeSunday = false): WeekDateItem[] {
  const current = new Date(anchorDate);
  const day = current.getDay();
  // Calculate distance to Monday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);

  const todayStr = getTodayDateStr();
  const count = includeSunday ? 7 : includeSaturday ? 6 : 5; // Default Mon..Fri (5 days)
  const result: WeekDateItem[] = [];

  for (let i = 0; i < count; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = formatDateToYYYYMMDD(d);
    const dayOfWeek = d.getDay() as DayOfWeek;
    const holInfo = getHolidayInfo(dateStr);

    result.push({
      dateStr,
      dayOfWeek,
      dayName: DAY_NAMES_KR[dayOfWeek],
      shortName: SHORT_DAY_NAMES_KR[dayOfWeek],
      isToday: dateStr === todayStr,
      isRedDay: holInfo.isRedDay,
      isSaturday: holInfo.isSaturday,
      isSunday: holInfo.isSunday,
      isHoliday: holInfo.isHoliday,
      holidayName: holInfo.holidayName
    });
  }

  return result;
}

export function formatDateToYYYYMMDD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayDateStr(): string {
  return formatDateToYYYYMMDD(new Date());
}

export function formatKoreanDate(dateStr: string, includeHolidayBadge = false): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayOfWeek = getDayOfWeekFromDate(dateStr);
  const holInfo = getHolidayInfo(dateStr);
  
  const base = `${y}년 ${m}월 ${d}일 (${SHORT_DAY_NAMES_KR[dayOfWeek]})`;
  if (includeHolidayBadge && holInfo.isHoliday && holInfo.holidayName) {
    return `${base} [🔴 ${holInfo.holidayName}]`;
  }
  return base;
}

/**
 * Check conflicts for a proposed reservation against regular classes and active reservations
 */
export function checkReservationConflict(
  labId: string,
  dateStr: string,
  startTime: string,
  endTime: string,
  classes: RegularClass[],
  reservations: Reservation[],
  excludeReservationId?: string
): { hasConflict: boolean; isHolidayOrWeekend?: boolean; reason?: string; conflictingClass?: RegularClass; conflictingReservation?: Reservation } {
  const holInfo = getHolidayInfo(dateStr);
  const dayOfWeek = getDayOfWeekFromDate(dateStr);

  // 0. Public holidays or weekends (reservations strictly blocked)
  if (holInfo.isRedDay) {
    return {
      hasConflict: true,
      isHolidayOrWeekend: true,
      reason: `법정공휴일/휴무일(${holInfo.holidayName || '공휴일'})에는 실습실 예약이 불가합니다.`
    };
  }

  if (holInfo.isSaturday) {
    return {
      hasConflict: true,
      isHolidayOrWeekend: true,
      reason: '토요일 주말은 실습실 예약이 불가합니다. (평일 월~금만 이용 가능)'
    };
  }

  // 1. Check against regular classes on that day of week
  const clashingClass = classes.find(
    c => c.labId === labId &&
      c.dayOfWeek === dayOfWeek &&
      isTimeOverlapping(startTime, endTime, c.startTime, c.endTime)
  );

  if (clashingClass) {
    return {
      hasConflict: true,
      reason: `정규 수업 [${clashingClass.courseName} (${clashingClass.startTime}~${clashingClass.endTime})]과 시간이 중복됩니다.`,
      conflictingClass: clashingClass
    };
  }

  // 2. Check against confirmed/in-use reservations on that specific date
  const clashingReservation = reservations.find(
    r => r.labId === labId &&
      r.date === dateStr &&
      r.status !== 'cancelled' &&
      r.id !== excludeReservationId &&
      isTimeOverlapping(startTime, endTime, r.startTime, r.endTime)
  );

  if (clashingReservation) {
    return {
      hasConflict: true,
      reason: `기존 예약 [${clashingReservation.applicantName} (${clashingReservation.startTime}~${clashingReservation.endTime})]과 시간이 중복됩니다.`,
      conflictingReservation: clashingReservation
    };
  }

  return { hasConflict: false };
}

/** Get occupancy status of a room right now */
export function getRoomCurrentStatus(
  labId: string,
  currentTimeStr: string, // "14:30"
  todayDateStr: string,
  classes: RegularClass[],
  reservations: Reservation[]
): {
  status: 'free' | 'class' | 'reserved' | 'closed';
  title: string;
  subtitle: string;
  endsAt?: string;
  nextFreeTime?: string;
} {
  const holInfo = getHolidayInfo(todayDateStr);
  const dayOfWeek = getDayOfWeekFromDate(todayDateStr);

  // Check holiday or weekend closed
  if (holInfo.isRedDay) {
    return {
      status: 'closed',
      title: `공휴일/휴무일 (${holInfo.holidayName || '공휴일'})`,
      subtitle: '공휴일 실습실 미운영 (정규 수업 없음 & 예약 불가)'
    };
  }

  if (holInfo.isSaturday) {
    return {
      status: 'closed',
      title: '주말(토요일) 휴무',
      subtitle: '평일 월~금 08:00부터 이용 가능'
    };
  }

  const currentMins = timeToMinutes(currentTimeStr);
  const openMins = timeToMinutes('08:00');
  const closeMins = timeToMinutes('22:00');

  if (currentMins < openMins || currentMins >= closeMins) {
    return {
      status: 'closed',
      title: '운영 종료 (운영시간 08:00~22:00)',
      subtitle: '익일 오전 08:00부터 이용 가능'
    };
  }

  // Check active class now
  const currentClass = classes.find(c =>
    c.labId === labId &&
    c.dayOfWeek === dayOfWeek &&
    currentMins >= timeToMinutes(c.startTime) &&
    currentMins < timeToMinutes(c.endTime)
  );

  if (currentClass) {
    return {
      status: 'class',
      title: `수업 진행 중: ${currentClass.courseName}`,
      subtitle: `${currentClass.professor} (${currentClass.startTime}~${currentClass.endTime})`,
      endsAt: currentClass.endTime
    };
  }

  // Check active reservation now
  const currentRes = reservations.find(r =>
    r.labId === labId &&
    r.date === todayDateStr &&
    r.status !== 'cancelled' &&
    currentMins >= timeToMinutes(r.startTime) &&
    currentMins < timeToMinutes(r.endTime)
  );

  if (currentRes) {
    return {
      status: 'reserved',
      title: `학생 이용 중: ${currentRes.purposeType}`,
      subtitle: `${currentRes.applicantName} 외 ${currentRes.attendeesCount - 1}명 (${currentRes.startTime}~${currentRes.endTime})`,
      endsAt: currentRes.endTime
    };
  }

  // Find next occupied event today
  const upcomingClass = classes
    .filter(c => c.labId === labId && c.dayOfWeek === dayOfWeek && timeToMinutes(c.startTime) > currentMins)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))[0];

  const upcomingRes = reservations
    .filter(r => r.labId === labId && r.date === todayDateStr && r.status !== 'cancelled' && timeToMinutes(r.startTime) > currentMins)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))[0];

  let nextOccupiedTime = '22:00';
  if (upcomingClass && upcomingRes) {
    nextOccupiedTime = timeToMinutes(upcomingClass.startTime) < timeToMinutes(upcomingRes.startTime)
      ? upcomingClass.startTime
      : upcomingRes.startTime;
  } else if (upcomingClass) {
    nextOccupiedTime = upcomingClass.startTime;
  } else if (upcomingRes) {
    nextOccupiedTime = upcomingRes.startTime;
  }

  return {
    status: 'free',
    title: '현재 예약 및 즉시 이용 가능',
    subtitle: `${nextOccupiedTime}까지 자유 이용 가능`
  };
}
