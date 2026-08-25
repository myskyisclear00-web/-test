export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0: Sun, 1: Mon, ..., 6: Sat

export interface LabRoom {
  id: string;
  name: string;
  code: string;
  building: string;
  roomNumber: string;
  floor: string;
  capacity: number;
  category: '영상/미디어' | '세무/회계' | '사무/행정' | '금융/경제' | '간호/보건' | '간호/요양' | '보건/의료행정' | string;
  specs: string;
  primaryEquipments: string[];
  softwares: string[];
  manager: string;
  contact: string;
  operatingHours: {
    open: string;  // e.g. "08:00"
    close: string; // e.g. "22:00"
  };
  rules: string[];
  color: string;
  accentColor: string;
  imageTag: string;
}

export interface RegularClass {
  id: string;
  labId: string;
  courseName: string;
  courseCode: string;
  professor: string;
  department: string;
  dayOfWeek: DayOfWeek; // 1: Mon, 2: Tue, 3: Wed, 4: Thu, 5: Fri
  startTime: string;    // "08:50"
  endTime: string;      // "09:40"
  period?: number;      // 1..7
  semester: string;     // "2026-2학기"
  studentCount: number;
  note?: string;
  color?: string;
}

export type ReservationStatus = 'confirmed' | 'in-use' | 'completed' | 'cancelled';

export interface Reservation {
  id: string;
  labId: string;
  date: string;          // "YYYY-MM-DD"
  startTime: string;     // "15:45"
  endTime: string;       // "16:35"
  applicantName: string; // 신청자 이름
  purpose: string;       // 한 줄 이용 목적
  status: ReservationStatus;
  createdAt: string;
  studentId?: string;
  department?: string;
  phone?: string;
  email?: string;
  purposeType?: string;
  purposeDetail?: string;
  attendeesCount?: number;
  requestedEquipments?: string[];
  pin?: string;
  advisorProfessor?: string;
  teacherConsulted?: boolean;
  consultedTeacherName?: string;
}

export interface TimeSlotStatus {
  timeStr: string;       // "08:50"
  displayHour: number;
  isOperating: boolean;
  status: 'free' | 'class' | 'reserved' | 'past' | 'closed';
  classInfo?: RegularClass;
  reservationInfo?: Reservation;
}
