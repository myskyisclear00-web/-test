import React, { useState, useMemo } from 'react';
import { LabRoom, RegularClass, DayOfWeek } from '../types';
import { DAY_NAMES_KR, PERIOD_SLOTS } from '../utils/timeUtils';
import {
  BookOpen,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Filter,
  Building2,
  Clock,
  User,
  Users,
  X
} from 'lucide-react';

interface ClassScheduleManagerProps {
  labs: LabRoom[];
  classes: RegularClass[];
  onAddClass: (newClass: RegularClass) => void;
  onDeleteClass: (classId: string) => void;
  onResetToDefault: () => void;
}

export const ClassScheduleManager: React.FC<ClassScheduleManagerProps> = ({
  labs,
  classes,
  onAddClass,
  onDeleteClass,
  onResetToDefault
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabFilter, setSelectedLabFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Class Form State
  const [newLabId, setNewLabId] = useState(labs[0]?.id || '');
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newProfessor, setNewProfessor] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newDayOfWeek, setNewDayOfWeek] = useState<DayOfWeek>(1);
  const [newPeriod, setNewPeriod] = useState<number>(1);
  const [newStartTime, setNewStartTime] = useState('08:50');
  const [newEndTime, setNewEndTime] = useState('09:40');
  const [newStudentCount, setNewStudentCount] = useState(30);
  const [newNote, setNewNote] = useState('');

  const handlePeriodChange = (periodNum: number) => {
    setNewPeriod(periodNum);
    const slot = PERIOD_SLOTS.find(s => s.period === periodNum);
    if (slot) {
      setNewStartTime(slot.startTime);
      setNewEndTime(slot.endTime);
    }
  };

  const filteredClasses = useMemo(() => {
    return classes.filter(c => {
      if (selectedLabFilter !== 'all' && c.labId !== selectedLabFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = c.courseName.toLowerCase().includes(q);
        const matchesCode = c.courseCode.toLowerCase().includes(q);
        const matchesProf = c.professor.toLowerCase().includes(q);
        const matchesDept = c.department.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesProf && !matchesDept) return false;
      }
      return true;
    }).sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [classes, selectedLabFilter, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim() || !newProfessor.trim()) return;

    const newClassItem: RegularClass = {
      id: `cls-${Date.now().toString().slice(-6)}`,
      labId: newLabId,
      courseName: newCourseName.trim(),
      courseCode: newCourseCode.trim() || 'CSE3000-01',
      professor: newProfessor.trim(),
      department: newDepartment.trim(),
      dayOfWeek: newDayOfWeek,
      startTime: newStartTime,
      endTime: newEndTime,
      semester: '2026-1학기',
      studentCount: newStudentCount,
      note: newNote.trim() || undefined
    };

    onAddClass(newClassItem);
    setIsAddModalOpen(false);
    // Reset form
    setNewCourseName('');
    setNewCourseCode('');
    setNewProfessor('');
    setNewNote('');
  };

  return (
    <div id="class-schedule-manager" className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm text-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">2026학년도 1학기 정규 실습 강의 시간표 관리</h2>
              <p className="text-xs text-slate-500">
                정규 수업으로 등록된 시간대는 학생 예약 시스템에서 자동으로 예약 불가 처리(차단)됩니다.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onResetToDefault}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-all cursor-pointer"
              title="초기 기본 수업 시간표로 재설정"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>기본 시간표 복원</span>
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 border border-indigo-500 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>새 정규 강의 추가</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="강의명, 학수번호, 담당 선생님 또는 학과로 검색..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-600" />
            <select
              value={selectedLabFilter}
              onChange={e => setSelectedLabFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-2xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="all">전체 실습실 강의 보기</option>
              {labs.map(l => (
                <option key={l.id} value={l.id}>
                  {l.roomNumber} - {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Class List Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100/90 border-b border-slate-200 text-xs font-bold text-slate-600 text-left">
                <th className="p-3.5">실습실</th>
                <th className="p-3.5">요일 / 시간</th>
                <th className="p-3.5">강의명 / 학수번호</th>
                <th className="p-3.5">담당 교사</th>
                <th className="p-3.5">수강 정원</th>
                <th className="p-3.5">비고</th>
                <th className="p-3.5 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    등록된 정규 수업 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredClasses.map(item => {
                  const lab = labs.find(l => l.id === item.labId) || labs[0];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 font-semibold text-slate-900">
                        <div className="font-bold">{lab.roomNumber}</div>
                        <div className="text-[11px] text-slate-500">{lab.name}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-indigo-700 mr-1.5">
                          {DAY_NAMES_KR[item.dayOfWeek]}요일
                        </span>
                        <span className="font-mono text-slate-600">
                          {item.startTime} ~ {item.endTime}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 text-sm">{item.courseName}</div>
                        <div className="font-mono text-[11px] text-slate-500">{item.courseCode}</div>
                      </td>
                      <td className="p-3.5 font-medium text-slate-800">
                        {item.professor}
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {item.studentCount}명
                      </td>
                      <td className="p-3.5 text-slate-500 max-w-xs truncate">
                        {item.note || '-'}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => onDeleteClass(item.id)}
                          className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="수업 삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Class Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 my-6">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                새 정규 강의 등록
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-3.5 text-xs max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">실습실 선택</label>
                <select
                  value={newLabId}
                  onChange={e => setNewLabId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  {labs.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.roomNumber} - {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">교과목명 / 실습명</label>
                <input
                  type="text"
                  required
                  placeholder="예: 간호기본술기실습"
                  value={newCourseName}
                  onChange={e => setNewCourseName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">담당 교사</label>
                  <input
                    type="text"
                    required
                    placeholder="예: 김선생님"
                    value={newProfessor}
                    onChange={e => setNewProfessor(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">과목 코드</label>
                  <input
                    type="text"
                    placeholder="예: NUR-201"
                    value={newCourseCode}
                    onChange={e => setNewCourseCode(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">요일</label>
                  <select
                    value={newDayOfWeek}
                    onChange={e => setNewDayOfWeek(Number(e.target.value) as DayOfWeek)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    {[1, 2, 3, 4, 5].map(d => (
                      <option key={d} value={d}>
                        {DAY_NAMES_KR[d]}요일
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">교시 프리셋</label>
                  <select
                    value={newPeriod}
                    onChange={e => handlePeriodChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    {PERIOD_SLOTS.filter(s => !s.isLunch).map(s => (
                      <option key={s.name} value={s.period}>
                        {s.name} ({s.startTime}~{s.endTime})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">시작 시간</label>
                  <input
                    type="time"
                    value={newStartTime}
                    onChange={e => setNewStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">종료 시간</label>
                  <input
                    type="time"
                    value={newEndTime}
                    onChange={e => setNewEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">비고 / 강의실 유의사항</label>
                <input
                  type="text"
                  placeholder="예: 위생복 착용 필수"
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer border border-slate-300"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer shadow-md shadow-indigo-600/20"
                >
                  강의 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
