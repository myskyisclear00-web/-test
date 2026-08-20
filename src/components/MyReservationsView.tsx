import React, { useState, useMemo } from 'react';
import { LabRoom, Reservation } from '../types';
import { formatKoreanDate, getTodayDateStr } from '../utils/timeUtils';
import {
  Search,
  Calendar,
  Clock,
  Trash2,
  CheckCircle2,
  XCircle,
  Plus,
  User,
  FileText
} from 'lucide-react';

interface MyReservationsViewProps {
  labs: LabRoom[];
  reservations: Reservation[];
  onCancelReservation: (reservationId: string) => void;
  onNewBookingClick: () => void;
}

export const MyReservationsView: React.FC<MyReservationsViewProps> = ({
  labs,
  reservations,
  onCancelReservation,
  onNewBookingClick
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('active');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const todayStr = getTodayDateStr();

  const filteredReservations = useMemo(() => {
    return reservations.filter(res => {
      // Search matching applicant name, purpose, or res ID
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = res.applicantName.toLowerCase().includes(q);
        const matchesPurpose = (res.purpose || '').toLowerCase().includes(q);
        const matchesResId = res.id.toLowerCase().includes(q);
        if (!matchesName && !matchesPurpose && !matchesResId) return false;
      }

      // Status filter
      if (statusFilter === 'active') {
        return res.status === 'confirmed' || res.status === 'in-use';
      }
      if (statusFilter === 'completed') {
        return res.status === 'completed' || (res.date < todayStr && res.status !== 'cancelled');
      }
      if (statusFilter === 'cancelled') {
        return res.status === 'cancelled';
      }
      return true;
    }).sort((a, b) => {
      return b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime);
    });
  }, [reservations, searchQuery, statusFilter, todayStr]);

  const handleExecuteCancel = (resId: string) => {
    onCancelReservation(resId);
    setConfirmCancelId(null);
  };

  return (
    <div id="my-reservations-view" className="space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm text-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">내 실습실 예약 내역</h2>
            <p className="text-xs text-slate-500">
              신청자 이름으로 예약 내역을 조회하고 실시간 예약 상태를 확인하거나 취소할 수 있습니다.
            </p>
          </div>

          {/* New Booking Button */}
          <button
            onClick={onNewBookingClick}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 border border-indigo-500 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>신규 예약하기</span>
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="신청자 이름 또는 이용 목적으로 검색..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-semibold">
            {[
              { id: 'active', label: '이용 예정 / 활성' },
              { id: 'completed', label: '지난 이용' },
              { id: 'cancelled', label: '취소됨' },
              { id: 'all', label: '전체' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reservation List */}
      {filteredReservations.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3 text-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto border border-slate-200">
            <Calendar className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-900">조회된 예약 내역이 없습니다</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            신규 실습실 예약을 등록하시거나 검색어를 확인해주세요.
          </p>
          <button
            onClick={onNewBookingClick}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>지금 실습실 예약하기</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReservations.map(res => {
            const lab = labs.find(l => l.id === res.labId) || labs[0];
            const isCancelled = res.status === 'cancelled';
            const isPast = res.date < todayStr && !isCancelled;
            const isConfirming = confirmCancelId === res.id;
            const displayPurpose = res.purpose || '실습실 이용';

            return (
              <div
                key={res.id}
                className={`bg-white rounded-3xl p-5 border transition-all shadow-sm flex flex-col justify-between text-slate-800 ${
                  isCancelled
                    ? 'border-slate-200 bg-slate-50 opacity-60'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600">
                          #{res.id.toUpperCase()}
                        </span>
                        {isCancelled ? (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle className="w-3 h-3 mr-1" />
                            취소됨
                          </span>
                        ) : isPast ? (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            이용 완료
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            예약 확정
                          </span>
                        )}
                        {res.teacherConsulted && (
                          <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                            🤝 선생님 협의 완료
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1.5">
                        {lab.roomNumber} - {lab.name}
                      </h3>
                      <p className="text-xs text-slate-500">{lab.building} ({lab.floor})</p>
                    </div>
                  </div>

                  {/* Date & Time Capsule */}
                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-1 mb-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{formatKoreanDate(res.date)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono font-bold text-indigo-700 text-sm">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{res.startTime} ~ {res.endTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* Applicant & Purpose Details */}
                  <div className="text-xs text-slate-700 space-y-2 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-indigo-600" />
                        신청자
                      </span>
                      <span className="font-bold text-slate-900 text-sm">
                        {res.applicantName}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[11px] text-slate-500 mb-0.5 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-indigo-600" />
                        이용 목적
                      </div>
                      <p className="text-xs text-slate-800 font-medium">
                        {displayPurpose}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-200">
                  {!isCancelled && !isPast && (
                    <div>
                      {isConfirming ? (
                        <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-200 flex items-center justify-between gap-2">
                          <span className="text-xs text-rose-800 font-semibold">
                            정말 예약을 취소하시겠습니까?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setConfirmCancelId(null)}
                              className="px-2.5 py-1 text-xs bg-white hover:bg-slate-100 text-slate-700 rounded-lg cursor-pointer border border-slate-200"
                            >
                              닫기
                            </button>
                            <button
                              onClick={() => handleExecuteCancel(res.id)}
                              className="px-3 py-1 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer shadow-2xs"
                            >
                              취소 확인
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end">
                          <button
                            onClick={() => setConfirmCancelId(res.id)}
                            className="text-xs text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer py-1 font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>예약 취소</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
