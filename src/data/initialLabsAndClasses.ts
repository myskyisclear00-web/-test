import { LabRoom, RegularClass, Reservation } from '../types';
import { formatDateToYYYYMMDD } from '../utils/timeUtils';

export const INITIAL_LABS: LabRoom[] = [
  {
    id: 'lab-library',
    name: '도서관',
    code: 'LAB-LIB',
    building: '본관',
    roomNumber: '',
    floor: '',
    capacity: 60,
    category: '학습/연구',
    specs: '자율 학습 및 도서 열람, 스터디 공간',
    primaryEquipments: ['열람용 PC 10대', '스터디 테이블', '도서 대출/반납기'],
    softwares: ['전자도서관 열람 뷰어', '학술 검색 시스템'],
    manager: '도서관 사서 선생님',
    contact: '02-880-1004 (내선 1004)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['도서관 내 정숙 유지', '음료 및 음식물 반입 금지', '이용 후 도서 및 좌석 제자리 정리'],
    color: 'border-sky-500 bg-sky-500/10 text-sky-200',
    accentColor: 'sky',
    imageTag: 'library'
  },
  {
    id: 'lab-auditorium',
    name: '소강당',
    code: 'LAB-AUD',
    building: '본관',
    roomNumber: '',
    floor: '',
    capacity: 100,
    category: '행사/강연',
    specs: '특강, 학술행사, 발표회 및 동아리 공연용 소강당',
    primaryEquipments: ['무대 음향 믹서 및 무선 마이크', '고화질 빔프로젝터 및 대형 스크린', '무대 조명'],
    softwares: ['프레젠테이션 시스템', '음향/조명 제어 콘솔'],
    manager: '학생복지부 선생님',
    contact: '02-880-1005 (내선 1005)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['행사 후 마이크 및 프로젝터 전원 차단', '무대 및 좌석 쓰레기 정리정돈'],
    color: 'border-orange-500 bg-orange-500/10 text-orange-200',
    accentColor: 'orange',
    imageTag: 'auditorium'
  },
  {
    id: 'lab-103',
    name: '기초간호실습실 1',
    code: 'LAB-103',
    building: '보건간호관',
    roomNumber: '',
    floor: '',
    capacity: 30,
    category: '간호/보건',
    specs: '기초 간호 술기 및 무균술, 침상 만들기 실습실',
    primaryEquipments: ['간호 실습 베드 6세트', '환자 이송 휠체어 & 스트레처카', '도뇨 모형 세트'],
    softwares: ['간호 교육 미디어 콘텐츠'],
    manager: '하미옥 선생님 / 간호학과',
    contact: '02-880-1030 (내선 103)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['린넨류 정리정돈 및 오염 린넨 분리수거', '실습 후 침상 원위치'],
    color: 'border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-200',
    accentColor: 'fuchsia',
    imageTag: 'nursing-basic-1'
  },
  {
    id: 'lab-201',
    name: '보건의료행정실',
    code: 'LAB-201',
    building: '보건간호관',
    roomNumber: '',
    floor: '',
    capacity: 35,
    category: '보건/의료행정',
    specs: '병원 OCS/EMR 의무기록 및 원무행정 전산 실습실 35석',
    primaryEquipments: ['병원 행정 전산 PC 35석', '의무기록 스캐너', '원무 수납 모의 키오스크'],
    softwares: ['의료정보시스템(HIS/EMR)', '질병 및 수술분류(KCD) 조회 시스템', '원무수납 툴'],
    manager: '신승혜 선생님 / 박지영 선생님 / 박예빈 선생님',
    contact: '02-880-2010 (내선 201)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['가상 환자 개인정보 보호 모의 실습 규정 준수', '프로그램 비정상 종료 금지'],
    color: 'border-purple-500 bg-purple-500/10 text-purple-200',
    accentColor: 'purple',
    imageTag: 'health-admin'
  },
  {
    id: 'lab-101',
    name: '종합간호실습실',
    code: 'LAB-101',
    building: '보건간호관',
    roomNumber: '',
    floor: '',
    capacity: 30,
    category: '간호/보건',
    specs: '고성능 환자 시뮬레이터 마네킹 & 종합 병동 시뮬레이션 베드',
    primaryEquipments: ['고기능 시뮬레이터 마네킹 4대', '전동 환자 침대 8베드', '산소투여/흡인 벽면 유닛', '투약 카트'],
    softwares: ['SimMan 3G 시뮬레이션 제어기', '전자 간호기록(EMR) 실습 툴'],
    manager: '황선형 선생님 / 박지영 선생님 / 하미옥 선생님',
    contact: '02-880-1010 (내선 101)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['실습 가운 및 간호화 착용 필수', '시뮬레이터 마네킹 조작 시 선생님 지도 필수', '사용한 의료 소모품 분리 폐기'],
    color: 'border-rose-500 bg-rose-500/10 text-rose-200',
    accentColor: 'rose',
    imageTag: 'nursing-general'
  },
  {
    id: 'lab-102',
    name: '기초간호실습실 2',
    code: 'LAB-102',
    building: '보건간호관',
    roomNumber: '',
    floor: '',
    capacity: 30,
    category: '간호/보건',
    specs: '기본간호학 및 응급처치, 활력징후 측정 실습실',
    primaryEquipments: ['혈압계/체온계 세트', '정맥주사 실습 암(Arm) 모형', 'CPR 심폐소생술 마네킹', '무균 처치대'],
    softwares: ['기초 간호 가상 술기 프로그램'],
    manager: '남현지 선생님 / 신승혜 선생님',
    contact: '02-880-1020 (내선 102)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['주사 바늘 손상성 폐기물 전용 손상 용기 배출', '소독 및 손위생 원칙 철저 준수'],
    color: 'border-pink-500 bg-pink-500/10 text-pink-200',
    accentColor: 'pink',
    imageTag: 'nursing-basic-2'
  },
  {
    id: 'lab-200',
    name: '요양지원실',
    code: 'LAB-200',
    building: '보건간호관',
    roomNumber: '',
    floor: '',
    capacity: 25,
    category: '간호/요양',
    specs: '노인요양 케어, 일상생활 보조 및 감염관리 실습실',
    primaryEquipments: ['노인 체험 슈트 5세트', '환자 리프트(이동 보조)', '목욕 보조 장치 및 세척 소독기'],
    softwares: ['장기요양 급여제공 기록 실습 시스템'],
    manager: '박지영 선생님 / 박예빈 선생님',
    contact: '02-880-2000 (내선 200)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['낙상 예방 및 안전보호장구 점검 철저', '세척 및 소독 장비 사용 후 건조'],
    color: 'border-violet-500 bg-violet-500/10 text-violet-200',
    accentColor: 'violet',
    imageTag: 'nursing-care'
  },
  {
    id: 'lab-411',
    name: '영상편집실 1',
    code: 'LAB-411',
    building: '본관 실습동',
    roomNumber: '',
    floor: '',
    capacity: 36,
    category: '영상/미디어',
    specs: '고성능 영상편집 워크스테이션 36석 / Adobe Premiere, After Effects, DaVinci Resolve',
    primaryEquipments: ['4K 영상편집 PC 36석', '색보정 전용 모니터', '고화질 빔프로젝터', '전동 스크린'],
    softwares: ['Adobe Creative Cloud (Premiere, After Effects)', 'DaVinci Resolve Studio', 'Photoshop'],
    manager: '나창현 선생님 / 영상미디어과',
    contact: '02-880-4110 (내선 411)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['실습실 내 음료 및 음식물 반입 금지', '편집 작업물은 개인 외장스토리지 백업 권장', '퇴실 시 PC 정상 종료 및 조명 소등'],
    color: 'border-blue-500 bg-blue-500/10 text-blue-200',
    accentColor: 'blue',
    imageTag: 'video-editing-1'
  },
  {
    id: 'lab-412',
    name: '영상편집실 2',
    code: 'LAB-412',
    building: '본관 실습동',
    roomNumber: '',
    floor: '',
    capacity: 36,
    category: '영상/미디어',
    specs: '그래픽 및 2D/3D 모션그래픽 실습 PC 36석 / Wacom 타블렛',
    primaryEquipments: ['듀얼 모니터 그래픽 PC 36석', 'Wacom 타블렛', '디지털 전자교탁'],
    softwares: ['Adobe Illustrator', 'Photoshop', 'After Effects', 'Blender'],
    manager: '정승경 선생님 / 안진희 선생님',
    contact: '02-880-4120 (내선 412)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['기자재 및 타블렛 펜 분실 주의', '정규 수업 전후 좌석 정돈 필수'],
    color: 'border-cyan-500 bg-cyan-500/10 text-cyan-200',
    accentColor: 'cyan',
    imageTag: 'video-editing-2'
  },
  {
    id: 'lab-413',
    name: '영상크리에이터실',
    code: 'LAB-413',
    building: '본관 실습동',
    roomNumber: '',
    floor: '',
    capacity: 30,
    category: '영상/미디어',
    specs: '크리에이터 방송 스튜디오 & 음향 제작 실습실 / 크로마키 스크린',
    primaryEquipments: ['방송 조명 & 크로마키 세트', '음향 믹서 & 콘덴서 마이크', '스튜디오 카메라'],
    softwares: ['OBS Studio', 'Logic Pro', 'Audition', 'Cubase'],
    manager: '조하경 선생님 / 이정욱 선생님 / 김병석 선생님',
    contact: '02-880-4130 (내선 413)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['마이크 및 방송 조명 조작 시 주의', '스튜디오 이용 후 장비 전원 반드시 차단'],
    color: 'border-indigo-500 bg-indigo-500/10 text-indigo-200',
    accentColor: 'indigo',
    imageTag: 'creator-studio'
  },
  {
    id: 'lab-314',
    name: '세무실무실 1',
    code: 'LAB-314',
    building: '상경실습관',
    roomNumber: '',
    floor: '',
    capacity: 40,
    category: '세무/회계',
    specs: '세무정보시스템 & ERP 실습 PC 40석 / 한국공인회계사회 AT자격 시험장 사양',
    primaryEquipments: ['ERP 세무실무 PC 40석', '공인 시험용 네트워크 시스템', '강의용 음향기기'],
    softwares: ['더존 Smart A', '세무사랑Pro', 'ERP 회계/세무', 'Excel'],
    manager: '이현순 선생님 / 배동길 선생님 / 최소정 선생님',
    contact: '02-880-3140 (내선 314)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['시험 소프트웨어 설정 임의 변경 금지', '실습 완료 후 프로그램 정상 로그아웃'],
    color: 'border-emerald-500 bg-emerald-500/10 text-emerald-200',
    accentColor: 'emerald',
    imageTag: 'tax-lab'
  },
  {
    id: 'lab-502',
    name: '회계실무실 1',
    code: 'LAB-502',
    building: '상경실습관',
    roomNumber: '',
    floor: '',
    capacity: 40,
    category: '세무/회계',
    specs: '전산회계 및 세무회계 실무 전용 실습실 40석',
    primaryEquipments: ['회계 실무 PC 40석', '중앙 모니터링 시스템', '초고속 레이저 프린터'],
    softwares: ['더존 Smart A', 'KcLep 전산세무회계', 'Excel 실무'],
    manager: '감은주 선생님 / 강민 선생님 / 이정욱 선생님',
    contact: '02-880-5020 (내선 502)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['실습용 데이터베이스 백업 파일 정기 관리', '음료수 반입 금지'],
    color: 'border-teal-500 bg-teal-500/10 text-teal-200',
    accentColor: 'teal',
    imageTag: 'accounting-1'
  },
  {
    id: 'lab-503',
    name: '회계실무실 2',
    code: 'LAB-503',
    building: '상경실습관',
    roomNumber: '',
    floor: '',
    capacity: 40,
    category: '세무/회계',
    specs: '기업회계 및 원가회계 전산 실습실 40석',
    primaryEquipments: ['회계 실무 PC 40석', '빔프로젝터', '전동 롤스크린'],
    softwares: ['더존 Smart A', 'SAP GUI 실습용', 'KcLep 전산세무회계'],
    manager: '최소정 선생님 / 강민 선생님 / 이선재 선생님',
    contact: '02-880-5030 (내선 503)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['모든 컴퓨터 사용 후 전원 및 모니터 OFF', '좌석 청결 유지'],
    color: 'border-green-500 bg-green-500/10 text-green-200',
    accentColor: 'green',
    imageTag: 'accounting-2'
  },
  {
    id: 'lab-504',
    name: '사무행정실',
    code: 'LAB-504',
    building: '상경실습관',
    roomNumber: '',
    floor: '',
    capacity: 40,
    category: '사무/행정',
    specs: '전자문서관리 및 사무자동화(OA) 실습실 40석',
    primaryEquipments: ['OA 사무실무 PC 40석', '복합기 및 바코드 리더기', '문서 스캐너'],
    softwares: ['한글 2024', 'MS Office 365', '그룹웨어 전자결재 모의 시스템'],
    manager: '박은숙 선생님 / 박정아 선생님 / 홍수연 선생님',
    contact: '02-880-5040 (내선 504)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['공용 프린터 용지 절약 및 사적 출력 금지', '사무 비품 제자리 정돈'],
    color: 'border-amber-500 bg-amber-500/10 text-amber-200',
    accentColor: 'amber',
    imageTag: 'office-admin'
  },
  {
    id: 'lab-505',
    name: '금융실무실',
    code: 'LAB-505',
    building: '상경실습관',
    roomNumber: '',
    floor: '',
    capacity: 35,
    category: '금융/경제',
    specs: '금융 핀테크 및 증권 모의투자 전산 실습실 35석',
    primaryEquipments: ['금융 전산 PC 35석', '실시간 증권 시세 현황판', '모의 은행 창구 단말'],
    softwares: ['HTS 모의투자 시스템', '금융 빅데이터 분석 툴', '엑셀 통계'],
    manager: '현여리 선생님 / 금융학과',
    contact: '02-880-5050 (내선 505)',
    operatingHours: { open: '08:00', close: '22:00' },
    rules: ['모의 거래 계정 보안 준수', '창구 실습 도구 정리정돈'],
    color: 'border-yellow-500 bg-yellow-500/10 text-yellow-200',
    accentColor: 'yellow',
    imageTag: 'finance-lab'
  }
];

// Helper to construct class with exact period times
const PERIOD_TIMES: Record<number, { startTime: string; endTime: string }> = {
  1: { startTime: '08:50', endTime: '09:40' },
  2: { startTime: '09:50', endTime: '10:40' },
  3: { startTime: '10:50', endTime: '11:40' },
  4: { startTime: '11:50', endTime: '12:40' },
  5: { startTime: '13:40', endTime: '14:30' },
  6: { startTime: '14:40', endTime: '15:30' },
  7: { startTime: '15:45', endTime: '16:35' }
};

function createClass(
  id: string,
  labId: string,
  dayOfWeek: 1 | 2 | 3 | 4 | 5,
  period: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  courseCode: string,
  courseName: string,
  professor: string,
  department = ''
): RegularClass {
  const { startTime, endTime } = PERIOD_TIMES[period];
  const teacherName = professor.endsWith('선생님') ? professor : `${professor} 선생님`;
  return {
    id,
    labId,
    courseName,
    courseCode,
    professor: teacherName,
    department,
    dayOfWeek,
    period,
    startTime,
    endTime,
    semester: '2026-1학기',
    studentCount: 30
  };
}

export const INITIAL_CLASSES: RegularClass[] = [
  // ==========================================
  // 1. 영상편집실 1 (lab-411) - Page 1
  // ==========================================
  // 월요일 (1)
  createClass('c-411-mon-2', 'lab-411', 1, 2, '302', 'BN에투', '나창현'),
  createClass('c-411-mon-3', 'lab-411', 1, 3, '202', '미콘B', '나창현'),
  createClass('c-411-mon-5', 'lab-411', 1, 5, '201', '미콘B', '나창현'),
  createClass('c-411-mon-6', 'lab-411', 1, 6, '301', 'BN영콘', '배동길'),
  createClass('c-411-mon-7', 'lab-411', 1, 7, '301', 'BN영콘', '배동길'),

  // 화요일 (2)
  createClass('c-411-tue-1', 'lab-411', 2, 1, '302', 'BN에투', '나창현'),
  createClass('c-411-tue-2', 'lab-411', 2, 2, '302', 'BN에투', '나창현'),
  createClass('c-411-tue-4', 'lab-411', 2, 4, '202', '미콘B', '나창현'),
  createClass('c-411-tue-5', 'lab-411', 2, 5, '202', 'BN영편', '조하경'),
  createClass('c-411-tue-6', 'lab-411', 2, 6, '202', 'BN영편', '조하경'),
  createClass('c-411-tue-7', 'lab-411', 2, 7, '202', 'BN영편', '조하경'),

  // 수요일 (3)
  createClass('c-411-wed-1', 'lab-411', 3, 1, '302', 'N실사', '나창현'),
  createClass('c-411-wed-3', 'lab-411', 3, 3, '301', 'BN캐투', '나창현'),
  createClass('c-411-wed-4', 'lab-411', 3, 4, '301', 'BN캐투', '나창현'),
  createClass('c-411-wed-6', 'lab-411', 3, 6, '201', '미콘B', '나창현'),

  // 목요일 (4)
  createClass('c-411-thu-1', 'lab-411', 4, 1, '301', 'BN캐투', '나창현'),
  createClass('c-411-thu-2', 'lab-411', 4, 2, '201', '미콘B', '나창현'),
  createClass('c-411-thu-4', 'lab-411', 4, 4, '302', 'N실사', '나창현'),
  createClass('c-411-thu-5', 'lab-411', 4, 5, '202', '미콘B', '나창현'),
  createClass('c-411-thu-6', 'lab-411', 4, 6, '302', 'N실사', '나창현'),

  // 금요일 (5)
  createClass('c-411-fri-1', 'lab-411', 5, 1, '302', 'BN에시', '나창현'),
  createClass('c-411-fri-2', 'lab-411', 5, 2, '302', 'BN에시', '나창현'),
  createClass('c-411-fri-4', 'lab-411', 5, 4, '302', 'N실사', '나창현'),
  createClass('c-411-fri-5', 'lab-411', 5, 5, '301', 'BN영콘', '배동길'),

  // ==========================================
  // 2. 영상편집실 2 (lab-412) - Page 2
  // ==========================================
  // 월요일 (1)
  createClass('c-412-mon-2', 'lab-412', 1, 2, '301', 'BN만관', '정승경'),
  createClass('c-412-mon-4', 'lab-412', 1, 4, '301', 'N실사', '정승경'),
  createClass('c-412-mon-6', 'lab-412', 1, 6, '101', '컴그', '정승경'),
  createClass('c-412-mon-7', 'lab-412', 1, 7, '102', '컴그', '정승경'),

  // 화요일 (2)
  createClass('c-412-tue-1', 'lab-412', 2, 1, '301', 'BN만관', '정승경'),
  createClass('c-412-tue-2', 'lab-412', 2, 2, '301', 'BN만관', '정승경'),
  createClass('c-412-tue-3', 'lab-412', 2, 3, '301', 'N실사', '정승경'),
  createClass('c-412-tue-4', 'lab-412', 2, 4, '301', 'N음콘A', '안진희'),
  createClass('c-412-tue-5', 'lab-412', 2, 5, '102', '컴그', '정승경'),
  createClass('c-412-tue-6', 'lab-412', 2, 6, '102', '컴그', '정승경'),
  createClass('c-412-tue-7', 'lab-412', 2, 7, '302', 'N음콘A', '안진희'),

  // 수요일 (3)
  createClass('c-412-wed-1', 'lab-412', 3, 1, '301', 'N음콘A', '안진희'),
  createClass('c-412-wed-2', 'lab-412', 3, 2, '101', '컴그', '정승경'),
  createClass('c-412-wed-3', 'lab-412', 3, 3, '302', 'BN광투', '안진희'),
  createClass('c-412-wed-4', 'lab-412', 3, 4, '302', 'BN광투', '안진희'),
  createClass('c-412-wed-5', 'lab-412', 3, 5, '101', '컴그', '정승경'),
  createClass('c-412-wed-6', 'lab-412', 3, 6, '301', 'N음콘A', '안진희'),

  // 목요일 (4)
  createClass('c-412-thu-1', 'lab-412', 4, 1, '302', 'BN광투', '안진희'),
  createClass('c-412-thu-2', 'lab-412', 4, 2, '101', '컴그', '정승경'),
  createClass('c-412-thu-3', 'lab-412', 4, 3, '302', 'N음콘A', '안진희'),
  createClass('c-412-thu-4', 'lab-412', 4, 4, '102', '컴그', '정승경'),
  createClass('c-412-thu-6', 'lab-412', 4, 6, '301', 'N실사', '정승경'),

  // 금요일 (5)
  createClass('c-412-fri-1', 'lab-412', 5, 1, '301', 'BN만구', '정승경'),
  createClass('c-412-fri-2', 'lab-412', 5, 2, '301', 'BN만구', '정승경'),
  createClass('c-412-fri-3', 'lab-412', 5, 3, '302', 'N음콘A', '안진희'),
  createClass('c-412-fri-4', 'lab-412', 5, 4, '301', 'N실사', '정승경'),

  // ==========================================
  // 3. 영상크리에이터실 (lab-413) - Page 3
  // ==========================================
  // 월요일 (1)
  createClass('c-413-mon-2', 'lab-413', 1, 2, '101', '음제', '조하경'),
  createClass('c-413-mon-4', 'lab-413', 1, 4, '302', 'N음콘B', '조하경'),
  createClass('c-413-mon-5', 'lab-413', 1, 5, '102', '음제', '조하경'),
  createClass('c-413-mon-6', 'lab-413', 1, 6, '302', 'BN방스', '이정욱'),
  createClass('c-413-mon-7', 'lab-413', 1, 7, '302', 'BN방스', '이정욱'),

  // 화요일 (2)
  createClass('c-413-tue-1', 'lab-413', 2, 1, '101', '방일', '김병석'),
  createClass('c-413-tue-2', 'lab-413', 2, 2, '101', '음제', '조하경'),
  createClass('c-413-tue-3', 'lab-413', 2, 3, '201', '미콘A', '조하경'),
  createClass('c-413-tue-5', 'lab-413', 2, 5, '201', 'BN영연', '이정욱'),
  createClass('c-413-tue-6', 'lab-413', 2, 6, '201', 'BN영연', '이정욱'),
  createClass('c-413-tue-7', 'lab-413', 2, 7, '201', 'BN영연', '이정욱'),

  // 수요일 (3)
  createClass('c-413-wed-1', 'lab-413', 3, 1, '202', '미콘A', '조하경'),
  createClass('c-413-wed-2', 'lab-413', 3, 2, '102', '음제', '조하경'),
  createClass('c-413-wed-3', 'lab-413', 3, 3, '102', '방일', '김병석'),
  createClass('c-413-wed-4', 'lab-413', 3, 4, '202', '미콘A', '조하경'),
  createClass('c-413-wed-5', 'lab-413', 3, 5, '301', 'N음콘B', '조하경'),

  // 목요일 (4)
  createClass('c-413-thu-1', 'lab-413', 4, 1, '102', '음제', '조하경'),
  createClass('c-413-thu-3', 'lab-413', 4, 3, '102', '방일', '김병석'),
  createClass('c-413-thu-4', 'lab-413', 4, 4, '301', 'N음콘B', '조하경'),
  createClass('c-413-thu-5', 'lab-413', 4, 5, '302', 'N음콘B', '조하경'),
  createClass('c-413-thu-6', 'lab-413', 4, 6, '101', '방일', '김병석'),

  // 금요일 (5)
  createClass('c-413-fri-1', 'lab-413', 5, 1, '201', '미콘A', '조하경'),
  createClass('c-413-fri-2', 'lab-413', 5, 2, '101', '방일', '김병석'),
  createClass('c-413-fri-3', 'lab-413', 5, 3, '102', '방일', '김병석'),
  createClass('c-413-fri-4', 'lab-413', 5, 4, '101', '음제', '조하경'),
  createClass('c-413-fri-5', 'lab-413', 5, 5, '302', 'BN방스', '이정욱'),

  // ==========================================
  // 4. 세무실무실 1 (lab-314) - Page 4
  // ==========================================
  // 월요일 (1)
  createClass('c-314-mon-2', 'lab-314', 1, 2, '306', 'BN비출', '이현순'),
  createClass('c-314-mon-3', 'lab-314', 1, 3, '201', 'N드콘', '배동길'),
  createClass('c-314-mon-5', 'lab-314', 1, 5, '203', '인공A', '배동길'),
  createClass('c-314-mon-6', 'lab-314', 1, 6, '205', '기자', '최소정'),

  // 화요일 (2)
  createClass('c-314-tue-1', 'lab-314', 2, 1, '306', 'BN비응', '이현순'),
  createClass('c-314-tue-2', 'lab-314', 2, 2, '306', 'BN비보', '이현순'),
  createClass('c-314-tue-3', 'lab-314', 2, 3, '202', 'N드콘', '배동길'),
  createClass('c-314-tue-4', 'lab-314', 2, 4, '206', '인공A', '배동길'),
  createClass('c-314-tue-6', 'lab-314', 2, 6, '204', '인공A', '배동길'),
  createClass('c-314-tue-7', 'lab-314', 2, 7, '205', '인공A', '배동길'),

  // 수요일 (3)
  createClass('c-314-wed-1', 'lab-314', 3, 1, '204', '인공A', '배동길'),
  createClass('c-314-wed-2', 'lab-314', 3, 2, '201', 'N드콘', '배동길'),
  createClass('c-314-wed-3', 'lab-314', 3, 3, '305', 'B기자', '최소정'),
  createClass('c-314-wed-4', 'lab-314', 3, 4, '305', 'B기자', '최소정'),
  createClass('c-314-wed-5', 'lab-314', 3, 5, '201', 'N드콘', '배동길'),
  createClass('c-314-wed-6', 'lab-314', 3, 6, '206', '인공A', '배동길'),

  // 목요일 (4)
  createClass('c-314-thu-1', 'lab-314', 4, 1, '305', 'B기자', '최소정'),
  createClass('c-314-thu-2', 'lab-314', 4, 2, '205', '인공A', '배동길'),
  createClass('c-314-thu-3', 'lab-314', 4, 3, '203', '인공A', '배동길'),
  createClass('c-314-thu-4', 'lab-314', 4, 4, '202', 'N드콘', '배동길'),
  createClass('c-314-thu-5', 'lab-314', 4, 5, '205', '기자', '최소정'),
  createClass('c-314-thu-6', 'lab-314', 4, 6, '205', '기자', '최소정'),

  // 금요일 (5)
  createClass('c-314-fri-1', 'lab-314', 5, 1, '306', 'BN비일', '이현순'),
  createClass('c-314-fri-2', 'lab-314', 5, 2, '306', 'BN비일', '이현순'),
  createClass('c-314-fri-4', 'lab-314', 5, 4, '202', 'N드콘', '배동길'),
  createClass('c-314-fri-5', 'lab-314', 5, 5, '205', '기자', '최소정'),

  // ==========================================
  // 5. 회계실무실 1 (lab-502) - Page 5
  // ==========================================
  // 월요일 (1)
  createClass('c-502-mon-2', 'lab-502', 1, 2, '303', 'BN비출', '감은주'),
  createClass('c-502-mon-4', 'lab-502', 1, 4, '203', 'bN창전', '강민'),
  createClass('c-502-mon-5', 'lab-502', 1, 5, '103', '회정', '감은주'),
  createClass('c-502-mon-6', 'lab-502', 1, 6, '304', 'BN사자', '이재성'),
  createClass('c-502-mon-7', 'lab-502', 1, 7, '304', 'BN사자', '이재성'),

  // 화요일 (2)
  createClass('c-502-tue-1', 'lab-502', 2, 1, '303', 'BN비응', '감은주'),
  createClass('c-502-tue-2', 'lab-502', 2, 2, '303', 'BN비보', '감은주'),
  createClass('c-502-tue-3', 'lab-502', 2, 3, '203', '인공B', '이정욱'),
  createClass('c-502-tue-4', 'lab-502', 2, 4, '203', 'bN창금', '강민'),
  createClass('c-502-tue-6', 'lab-502', 2, 6, '103', '회정', '감은주'),
  createClass('c-502-tue-7', 'lab-502', 2, 7, '103', '회정', '감은주'),

  // 수요일 (3)
  createClass('c-502-wed-1', 'lab-502', 3, 1, '103', '회정', '감은주'),
  createClass('c-502-wed-2', 'lab-502', 3, 2, '204', '인공B', '이정욱'),
  createClass('c-502-wed-3', 'lab-502', 3, 3, '306', 'BN창외', '감은주'),
  createClass('c-502-wed-4', 'lab-502', 3, 4, '306', 'BN창외', '감은주'),
  createClass('c-502-wed-5', 'lab-502', 3, 5, '204', '인공B', '이정욱'),
  createClass('c-502-wed-6', 'lab-502', 3, 6, '203', 'bN창제', '강민'),

  // 목요일 (4)
  createClass('c-502-thu-1', 'lab-502', 4, 1, '306', 'BN창신', '감은주'),
  createClass('c-502-thu-2', 'lab-502', 4, 2, '103', '회정', '감은주'),
  createClass('c-502-thu-3', 'lab-502', 4, 3, '103', '회정', '감은주'),

  // 금요일 (5)
  createClass('c-502-fri-1', 'lab-502', 5, 1, '303', 'BN비일', '감은주'),
  createClass('c-502-fri-2', 'lab-502', 5, 2, '303', 'BN비일', '감은주'),
  createClass('c-502-fri-3', 'lab-502', 5, 3, '203', '인공B', '이정욱'),
  createClass('c-502-fri-5', 'lab-502', 5, 5, '304', 'BN사환', '이재성'),

  // ==========================================
  // 6. 회계실무실 2 (lab-503) - Page 6
  // ==========================================
  // 월요일 (1)
  createClass('c-503-mon-2', 'lab-503', 1, 2, '304', 'BN비출', '최소정'),
  createClass('c-503-mon-3', 'lab-503', 1, 3, '105', '회정', '강민'),
  createClass('c-503-mon-4', 'lab-503', 1, 4, '206', '인공B', '김병석'),
  createClass('c-503-mon-6', 'lab-503', 1, 6, '306', 'BN사자', '이선재'),
  createClass('c-503-mon-7', 'lab-503', 1, 7, '306', 'BN사자', '이선재'),

  // 화요일 (2)
  createClass('c-503-tue-1', 'lab-503', 2, 1, '304', 'BN비응', '최소정'),
  createClass('c-503-tue-2', 'lab-503', 2, 2, '304', 'BN비보', '최소정'),
  createClass('c-503-tue-3', 'lab-503', 2, 3, '206', '인공B', '김병석'),
  createClass('c-503-tue-4', 'lab-503', 2, 4, '204', 'bN창제', '이선재'),
  createClass('c-503-tue-5', 'lab-503', 2, 5, '205', '인공B', '김병석'),
  createClass('c-503-tue-6', 'lab-503', 2, 6, '105', '회정', '강민'),

  // 수요일 (3)
  createClass('c-503-wed-3', 'lab-503', 3, 3, '105', '회정', '강민'),
  createClass('c-503-wed-4', 'lab-503', 3, 4, '105', '회정', '강민'),
  createClass('c-503-wed-5', 'lab-503', 3, 5, '205', '인공B', '김병석'),
  createClass('c-503-wed-6', 'lab-503', 3, 6, '204', 'bN창금', '이선재'),

  // 목요일 (4)
  createClass('c-503-thu-1', 'lab-503', 4, 1, '204', 'bN창전', '이선재'),
  createClass('c-503-thu-5', 'lab-503', 4, 5, '105', '회정', '강민'),
  createClass('c-503-thu-6', 'lab-503', 4, 6, '105', '회정', '강민'),

  // 금요일 (5)
  createClass('c-503-fri-1', 'lab-503', 5, 1, '304', 'BN비일', '최소정'),
  createClass('c-503-fri-2', 'lab-503', 5, 2, '304', 'BN비일', '최소정'),
  createClass('c-503-fri-5', 'lab-503', 5, 5, '306', 'BN사환', '이선재'),

  // ==========================================
  // 7. 사무행정실 (lab-504) - Page 7
  // ==========================================
  // 월요일 (1)
  createClass('c-504-mon-2', 'lab-504', 1, 2, '305', 'BN세부', '박은숙'),
  createClass('c-504-mon-3', 'lab-504', 1, 3, '204', '기자', '홍수연'),
  createClass('c-504-mon-4', 'lab-504', 1, 4, '204', '기자', '홍수연'),
  createClass('c-504-mon-5', 'lab-504', 1, 5, '104', '회정', '박은숙'),
  createClass('c-504-mon-6', 'lab-504', 1, 6, '303', 'BN사자', '박정아'),
  createClass('c-504-mon-7', 'lab-504', 1, 7, '303', 'BN사자', '박정아'),

  // 화요일 (2)
  createClass('c-504-tue-1', 'lab-504', 2, 1, '305', 'BN세부', '박은숙'),
  createClass('c-504-tue-2', 'lab-504', 2, 2, '305', 'BN세부', '박은숙'),
  createClass('c-504-tue-4', 'lab-504', 2, 4, '104', '회정', '박은숙'),
  createClass('c-504-tue-5', 'lab-504', 2, 5, '104', '회정', '박은숙'),
  createClass('c-504-tue-6', 'lab-504', 2, 6, '203', '기자', '홍수연'),

  // 수요일 (3)
  createClass('c-504-wed-2', 'lab-504', 3, 2, '203', '기자', '홍수연'),
  createClass('c-504-wed-3', 'lab-504', 3, 3, '304', 'BN창외', '박정아'),
  createClass('c-504-wed-4', 'lab-504', 3, 4, '304', 'BN창외', '박정아'),
  createClass('c-504-wed-5', 'lab-504', 3, 5, '104', '회정', '박은숙'),

  // 목요일 (4)
  createClass('c-504-thu-1', 'lab-504', 4, 1, '304', 'BN창신', '박정아'),
  createClass('c-504-thu-2', 'lab-504', 4, 2, '104', '회정', '박은숙'),
  createClass('c-504-thu-3', 'lab-504', 4, 3, '104', '회정', '박은숙'),
  createClass('c-504-thu-4', 'lab-504', 4, 4, '203', '기자', '홍수연'),
  createClass('c-504-thu-5', 'lab-504', 4, 5, '203', '기자', '홍수연'),
  createClass('c-504-thu-6', 'lab-504', 4, 6, '204', '기자', '홍수연'),

  // 금요일 (5)
  createClass('c-504-fri-1', 'lab-504', 5, 1, '305', 'BN세결', '박은숙'),
  createClass('c-504-fri-2', 'lab-504', 5, 2, '305', 'BN세결', '박은숙'),
  createClass('c-504-fri-3', 'lab-504', 5, 3, '204', '기자', '홍수연'),
  createClass('c-504-fri-5', 'lab-504', 5, 5, '303', 'BN사환', '박정아'),

  // ==========================================
  // 8. 금융실무실 (lab-505) - Page 8
  // ==========================================
  // 월요일 (1)
  createClass('c-505-mon-2', 'lab-505', 1, 2, '106', '회정', '현여리'),
  createClass('c-505-mon-6', 'lab-505', 1, 6, '305', 'BN회산', '현여리'),
  createClass('c-505-mon-7', 'lab-505', 1, 7, '305', 'BN회산', '현여리'),

  // 수요일 (3)
  createClass('c-505-wed-2', 'lab-505', 3, 2, '205', 'BN회결', '현여리'),
  createClass('c-505-wed-3', 'lab-505', 3, 3, '303', 'BN창외', '현여리'),
  createClass('c-505-wed-4', 'lab-505', 3, 4, '303', 'BN창외', '현여리'),
  createClass('c-505-wed-6', 'lab-505', 3, 6, '106', '회정', '현여리'),

  // 목요일 (4)
  createClass('c-505-thu-1', 'lab-505', 4, 1, '303', 'BN창신', '현여리'),
  createClass('c-505-thu-3', 'lab-505', 4, 3, '205', 'BN회산', '현여리'),
  createClass('c-505-thu-4', 'lab-505', 4, 4, '205', 'BN회산', '현여리'),

  // 금요일 (5)
  createClass('c-505-fri-5', 'lab-505', 5, 5, '305', 'BN회결', '현여리'),

  // ==========================================
  // 9. 종합간호실습실 (lab-101) - Page 9
  // ==========================================
  // 월요일 (1)
  createClass('c-101-mon-2', 'lab-101', 1, 2, '207', '공보A', '하미옥'),
  createClass('c-101-mon-3', 'lab-101', 1, 3, '208', '공보A', '하미옥'),
  createClass('c-101-mon-4', 'lab-101', 1, 4, '107', '인체B', '박지영'),
  createClass('c-101-mon-5', 'lab-101', 1, 5, '108', '인체B', '박지영'),

  // 화요일 (2)
  createClass('c-101-tue-1', 'lab-101', 2, 1, '107', '인체A', '황선형'),
  createClass('c-101-tue-2', 'lab-101', 2, 2, '108', '인체B', '박지영'),
  createClass('c-101-tue-4', 'lab-101', 2, 4, '207', '공보A', '하미옥'),
  createClass('c-101-tue-5', 'lab-101', 2, 5, '108', '인체A', '황선형'),
  createClass('c-101-tue-7', 'lab-101', 2, 7, '208', '공보A', '하미옥'),

  // 수요일 (3)
  createClass('c-101-wed-2', 'lab-101', 3, 2, '108', '인체A', '황선형'),
  createClass('c-101-wed-3', 'lab-101', 3, 3, '207', '공보A', '하미옥'),
  createClass('c-101-wed-4', 'lab-101', 3, 4, '107', '인체A', '황선형'),
  createClass('c-101-wed-5', 'lab-101', 3, 5, '107', '인체B', '박지영'),
  createClass('c-101-wed-6', 'lab-101', 3, 6, '108', '인체B', '박지영'),

  // 목요일 (4)
  createClass('c-101-thu-1', 'lab-101', 4, 1, '107', '인체A', '황선형'),
  createClass('c-101-thu-2', 'lab-101', 4, 2, '207', '공보A', '하미옥'),
  createClass('c-101-thu-3', 'lab-101', 4, 3, '107', '인체B', '박지영'),
  createClass('c-101-thu-4', 'lab-101', 4, 4, '108', '인체A', '황선형'),
  createClass('c-101-thu-5', 'lab-101', 4, 5, '108', '인체B', '박지영'),
  createClass('c-101-thu-6', 'lab-101', 4, 6, '208', '공보A', '하미옥'),

  // 금요일 (5)
  createClass('c-101-fri-1', 'lab-101', 5, 1, '107', '인체B', '박지영'),
  createClass('c-101-fri-2', 'lab-101', 5, 2, '107', '인체A', '황선형'),
  createClass('c-101-fri-3', 'lab-101', 5, 3, '208', '공보A', '하미옥'),
  createClass('c-101-fri-5', 'lab-101', 5, 5, '108', '인체A', '황선형'),

  // ==========================================
  // 10. 기초간호실습실 2 (lab-102) - Page 10
  // ==========================================
  // 월요일 (1)
  createClass('c-102-mon-3', 'lab-102', 1, 3, '307', '임상', '남현지'),
  createClass('c-102-mon-4', 'lab-102', 1, 4, '307', '임상', '남현지'),
  createClass('c-102-mon-5', 'lab-102', 1, 5, '208', 'N지역', '신승혜'),
  createClass('c-102-mon-6', 'lab-102', 1, 6, '207', '공보B', '남현지'),
  createClass('c-102-mon-7', 'lab-102', 1, 7, '207', 'N지역', '신승혜'),

  // 화요일 (2)
  createClass('c-102-tue-1', 'lab-102', 2, 1, '208', '공보B', '남현지'),
  createClass('c-102-tue-3', 'lab-102', 2, 3, '208', 'N지역', '신승혜'),
  createClass('c-102-tue-4', 'lab-102', 2, 4, '107', 'N응급', '남현지'),
  createClass('c-102-tue-5', 'lab-102', 2, 5, '107', 'N응급', '남현지'),

  // 수요일 (3)
  createClass('c-102-wed-2', 'lab-102', 3, 2, '208', '공보B', '남현지'),
  createClass('c-102-wed-4', 'lab-102', 3, 4, '308', '임상', '남현지'),
  createClass('c-102-wed-5', 'lab-102', 3, 5, '308', '임상', '남현지'),
  createClass('c-102-wed-6', 'lab-102', 3, 6, '208', '공보B', '남현지'),

  // 목요일 (4)
  createClass('c-102-thu-1', 'lab-102', 4, 1, '208', '공보B', '남현지'),
  createClass('c-102-thu-2', 'lab-102', 4, 2, '208', 'N지역', '신승혜'),
  createClass('c-102-thu-3', 'lab-102', 4, 3, '207', '공보B', '남현지'),
  createClass('c-102-thu-6', 'lab-102', 4, 6, '207', '공보B', '남현지'),

  // 금요일 (5)
  createClass('c-102-fri-1', 'lab-102', 5, 1, '108', 'N응급', '남현지'),
  createClass('c-102-fri-2', 'lab-102', 5, 2, '108', 'N응급', '남현지'),
  createClass('c-102-fri-3', 'lab-102', 5, 3, '207', 'N지역', '신승혜'),
  createClass('c-102-fri-4', 'lab-102', 5, 4, '207', '공보B', '남현지'),
  createClass('c-102-fri-5', 'lab-102', 5, 5, '207', 'N지역', '신승혜'),

  // ==========================================
  // 11. 기초간호실습실 1 (lab-103) - Page 11
  // ==========================================
  // 월요일 (1)
  createClass('c-103-mon-5', 'lab-103', 1, 5, '307', '간기', '하미옥'),
  createClass('c-103-mon-7', 'lab-103', 1, 7, '308', '간기', '하미옥'),

  // 화요일 (2)
  createClass('c-103-tue-2', 'lab-103', 2, 2, '308', '간기', '하미옥'),

  // 수요일 (3)
  createClass('c-103-wed-5', 'lab-103', 3, 5, '307', '간기', '하미옥'),
  createClass('c-103-wed-6', 'lab-103', 3, 6, '307', '간기', '하미옥'),

  // 목요일 (4)
  createClass('c-103-thu-1', 'lab-103', 4, 1, '308', '간기', '하미옥'),
  createClass('c-103-thu-4', 'lab-103', 4, 4, '307', '간기', '하미옥'),

  // 금요일 (5)
  createClass('c-103-fri-1', 'lab-103', 5, 1, '308', '간기', '하미옥'),

  // ==========================================
  // 12. 요양지원실 (lab-200) - Page 12
  // ==========================================
  // 월요일 (1)
  createClass('c-200-mon-2', 'lab-200', 1, 2, '308', 'N세척', '박지영'),
  createClass('c-200-mon-6', 'lab-200', 1, 6, '308', 'N오염', '박예빈'),

  // 화요일 (2)
  createClass('c-200-tue-4', 'lab-200', 2, 4, '307', 'N세척', '박지영'),
  createClass('c-200-tue-5', 'lab-200', 2, 5, '307', 'N세척', '박지영'),
  createClass('c-200-tue-6', 'lab-200', 2, 6, '308', 'N오염', '박예빈'),
  createClass('c-200-tue-7', 'lab-200', 2, 7, '308', 'N오염', '박예빈'),

  // 수요일 (3)
  createClass('c-200-wed-2', 'lab-200', 3, 2, '308', 'N세척', '박지영'),
  createClass('c-200-wed-3', 'lab-200', 3, 3, '308', 'N세척', '박지영'),

  // 목요일 (4)
  createClass('c-200-thu-1', 'lab-200', 4, 1, '307', 'N오염', '박예빈'),

  // 금요일 (5)
  createClass('c-200-fri-3', 'lab-200', 5, 3, '307', 'N세척', '박지영'),
  createClass('c-200-fri-4', 'lab-200', 5, 4, '307', 'N오염', '박예빈'),
  createClass('c-200-fri-5', 'lab-200', 5, 5, '307', 'N오염', '박예빈'),

  // ==========================================
  // 13. 보건의료행정실 (lab-201) - Page 13
  // ==========================================
  // 월요일 (1)
  createClass('c-201-mon-2', 'lab-201', 1, 2, '307', '보간', '신승혜'),
  createClass('c-201-mon-3', 'lab-201', 1, 3, '106', 'N오염', '박예빈'),
  createClass('c-201-mon-4', 'lab-201', 1, 4, '308', '보간', '신승혜'),
  createClass('c-201-mon-7', 'lab-201', 1, 7, '106', 'N오염', '박예빈'),

  // 화요일 (2)
  createClass('c-201-tue-1', 'lab-201', 2, 1, '307', '보간', '신승혜'),
  createClass('c-201-tue-5', 'lab-201', 2, 5, '308', '보간', '신승혜'),
  createClass('c-201-tue-7', 'lab-201', 2, 7, '206', 'N응급', '박지영'),

  // 수요일 (3)
  createClass('c-201-wed-1', 'lab-201', 3, 1, '308', '보간', '신승혜'),
  createClass('c-201-wed-4', 'lab-201', 3, 4, '307', '보간', '신승혜'),
  createClass('c-201-wed-5', 'lab-201', 3, 5, '106', 'N오염', '박예빈'),
  createClass('c-201-wed-6', 'lab-201', 3, 6, '308', '보간', '신승혜'),

  // 목요일 (4)
  createClass('c-201-thu-1', 'lab-201', 4, 1, '206', 'N응급', '박지영'),
  createClass('c-201-thu-3', 'lab-201', 4, 3, '308', '보간', '신승혜'),
  createClass('c-201-thu-5', 'lab-201', 4, 5, '307', '보간', '신승혜'),
  createClass('c-201-thu-6', 'lab-201', 4, 6, '106', 'N오염', '박예빈'),

  // 금요일 (5)
  createClass('c-201-fri-1', 'lab-201', 5, 1, '307', '보간', '신승혜'),
  createClass('c-201-fri-4', 'lab-201', 5, 4, '206', 'N응급', '박지영')
];

export function getInitialSampleReservations(): Reservation[] {
  const today = new Date();
  const todayStr = formatDateToYYYYMMDD(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = formatDateToYYYYMMDD(tomorrow);

  return [
    {
      id: 'res-202601',
      labId: 'lab-103',
      date: todayStr,
      startTime: '10:50',
      endTime: '11:40',
      applicantName: '김민준',
      purpose: '간호 술기 경진대회 및 국가고시 대비 개별 핵심술기 연습',
      status: 'confirmed',
      createdAt: '2026-08-18 14:30'
    },
    {
      id: 'res-202602',
      labId: 'lab-201',
      date: todayStr,
      startTime: '15:45',
      endTime: '16:35',
      applicantName: '이서연',
      purpose: '병원 OCS 의무기록 차팅 및 원무 전산 자율실습',
      status: 'confirmed',
      createdAt: '2026-08-18 16:10'
    },
    {
      id: 'res-202603',
      labId: 'lab-library',
      date: todayStr,
      startTime: '13:40',
      endTime: '15:30',
      applicantName: '정은우',
      purpose: '국가고시 스터디 그룹 자율 열람 및 토론 학습',
      status: 'confirmed',
      createdAt: '2026-08-19 09:20'
    },
    {
      id: 'res-202604',
      labId: 'lab-auditorium',
      date: tomorrowStr,
      startTime: '15:45',
      endTime: '16:35',
      applicantName: '최유진',
      purpose: '전공 동아리 학술제 및 시연회 사전 리허설',
      status: 'confirmed',
      createdAt: '2026-08-19 11:20'
    }
  ];
}
