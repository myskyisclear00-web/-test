import React from 'react';
import { LabRoom, RegularClass, Reservation } from '../types';
import { getRoomCurrentStatus } from '../utils/timeUtils';
import { Zap, Star, Clock, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';

interface RealtimeStatusTickerProps {
  labs: LabRoom[];
  classes: RegularClass[];
  reservations: Reservation[];
  currentTime: Date;
  onSelectLabForBooking: (labId: string, prefilledTime?: string) => void;
  onViewLabTimetable: (labId: string) => void;
}

export const RealtimeStatusTicker: React.FC<RealtimeStatusTickerProps> = ({
  labs,
  classes,
  reservations,
  currentTime,
  onSelectLabForBooking,
  onViewLabTimetable
}) => {
  const timeStr = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`;
  const todayStr = currentTime.toISOString().split('T')[0];

  // Only display the 2 frequently used labs as requested
  const priorityLabs = labs.filter(
    l => l.id === 'lab-103' || l.id === 'lab-201' || l.roomNumber === '103호' || l.roomNumber === '201호'
  );

  const displayLabs = priorityLabs.length > 0 ? priorityLabs : labs.slice(0, 2);

  const statuses = displayLabs.map(lab => {
    const statusObj = getRoomCurrentStatus(lab.id, timeStr, todayStr, classes, reservations);
    return {
      lab,
      ...statusObj
    };
  });

  const availableCount = statuses.filter(s => s.status === 'free').length;

  return (
    <div id="realtime-status-section" className="bg-white border-b border-slate-200 text-slate-800 py-3.5 px-4 sm:px-6 lg:px-8 shadow-2xs">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold tracking-wide text-slate-900 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              주요 실습실 실시간 현황 (103호 · 201호)
            </span>
            <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              2실 중 <strong className="font-black text-emerald-900">{availableCount}실</strong> 즉시 이용 가능
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>이용 가능</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>정규 수업 중</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <span>예약 이용 중</span>
            </div>
          </div>
        </div>

        {/* Realtime 2-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {statuses.map(({ lab, status, title, subtitle, endsAt }) => {
            const isFree = status === 'free';
            const isClass = status === 'class';

            return (
              <div
                key={lab.id}
                id={`status-card-${lab.id}`}
                className={`group relative rounded-2xl p-4 border transition-all duration-200 shadow-xs flex flex-col justify-between ${
                  isFree
                    ? 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50/80'
                    : isClass
                    ? 'bg-rose-50/50 border-rose-200 hover:border-rose-300'
                    : 'bg-indigo-50/50 border-indigo-200 hover:border-indigo-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-lg flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-600 text-amber-600" />
                        자주 찾는 실습실
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        {lab.building} {lab.floor}
                      </span>
                    </div>

                    {isFree ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        지금 이용 가능
                      </span>
                    ) : isClass ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-rose-600" />
                        정규 수업 중
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        학생 예약 중
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-1.5">
                    <span className="text-lg font-black text-slate-900">{lab.roomNumber}</span>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">{lab.name}</h3>
                    <span className="text-xs text-slate-500">({lab.category})</span>
                  </div>

                  <div className="bg-white rounded-xl p-2.5 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">현재 상태:</span>
                      <span className={`font-bold ${isFree ? 'text-emerald-700' : 'text-slate-900'}`}>
                        {title}
                      </span>
                    </div>
                    {subtitle && (
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>상세 안내:</span>
                        <span>{subtitle}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>담당:</span>
                      <span className="text-indigo-700 font-semibold">{lab.manager}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onViewLabTimetable(lab.id)}
                    className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>전체 주간 시간표 보기</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {isFree ? (
                      <button
                        onClick={() => onSelectLabForBooking(lab.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 px-3.5 py-1.5 rounded-xl shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-white text-white" />
                        <span>바로 예약하기</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectLabForBooking(lab.id, endsAt)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-2xs"
                      >
                        <span>{endsAt ? `${endsAt} 이후 예약` : '다음 교시 예약'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
