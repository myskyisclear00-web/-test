import React from 'react';
import { LabRoom, RegularClass, Reservation } from '../types';
import { DAY_NAMES_KR, formatKoreanDate } from '../utils/timeUtils';
import {
  X,
  BookOpen,
  User,
  Clock,
  Calendar,
  Building2,
  FileText
} from 'lucide-react';

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  classDetail: RegularClass | null;
  reservationDetail: Reservation | null;
  labs: LabRoom[];
  onOpenBookingForLab?: (labId: string) => void;
  onReserveClassSlot?: (classItem: RegularClass) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  isOpen,
  onClose,
  classDetail,
  reservationDetail,
  labs,
  onReserveClassSlot
}) => {
  if (!isOpen || (!classDetail && !reservationDetail)) return null;

  const isClass = !!classDetail;
  const lab = labs.find(
    l => l.id === (classDetail?.labId || reservationDetail?.labId)
  ) || labs[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div
          className={`p-5 text-white flex items-start justify-between ${
            isClass
              ? 'bg-gradient-to-r from-blue-600 to-indigo-700'
              : 'bg-gradient-to-r from-teal-600 to-emerald-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              {isClass ? <BookOpen className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
            </div>
            <div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/20">
                {isClass ? '2026학년도 정규 수업' : '실습실 예약 정보'}
              </span>
              <h3 className="text-base font-bold mt-1">
                {isClass ? classDetail?.courseName : `${reservationDetail?.applicantName}님 예약`}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs text-slate-700">
          {isClass && classDetail ? (
            <div className="space-y-3">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">실습실 위치</span>
                  <span className="font-bold text-slate-900">
                    {lab.building} {lab.roomNumber} ({lab.name})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">정규 수업 시간</span>
                  <span className="font-bold text-indigo-700 font-mono">
                    매주 {DAY_NAMES_KR[classDetail.dayOfWeek]} {classDetail.startTime} ~ {classDetail.endTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">과목 코드</span>
                  <span className="font-mono font-medium text-slate-900">{classDetail.courseCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">담당 교사</span>
                  <span className="font-semibold text-slate-900">{classDetail.professor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">학과 / 계열</span>
                  <span className="text-slate-900">{classDetail.department || lab.category}</span>
                </div>
              </div>

              {classDetail.note && (
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900">
                  <div className="font-bold mb-1 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>수업 개요</span>
                  </div>
                  <p className="text-slate-700">{classDetail.note}</p>
                </div>
              )}

              {/* Consultation Booking Prompt Card */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
                <div className="font-bold text-xs flex items-center gap-1.5 text-amber-900">
                  <span>🤝</span>
                  <span>정규 수업 시간대 이용 안내</span>
                </div>
                <p className="text-[11px] text-amber-900/90 leading-relaxed">
                  담당 선생님(<strong>{classDetail.professor} 선생님</strong>)과 사전 상의 및 이용 허락을 받으셨다면, 이 시간대에 실습실 특별 예약을 신청하실 수 있습니다.
                </p>
              </div>
            </div>
          ) : reservationDetail ? (
            <div className="space-y-3">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">실습실 위치</span>
                  <span className="font-bold text-slate-900">
                    {lab.building} {lab.roomNumber} ({lab.name})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">예약 일자</span>
                  <span className="font-bold text-slate-900">{formatKoreanDate(reservationDetail.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">이용 시간</span>
                  <span className="font-bold text-indigo-700 font-mono">
                    {reservationDetail.startTime} ~ {reservationDetail.endTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">신청자 성명</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {reservationDetail.applicantName}
                  </span>
                </div>
                {reservationDetail.teacherConsulted && (
                  <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                    <span className="text-slate-500">선생님 협의</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[11px]">
                      협의 완료 ({reservationDetail.consultedTeacherName || '담당 교사'})
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800">
                <div className="text-slate-500 mb-1 flex items-center gap-1 font-semibold">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  <span>이용 목적</span>
                </div>
                <p className="text-sm text-slate-900 font-medium">
                  {reservationDetail.purpose || '실습실 이용'}
                </p>
              </div>
            </div>
          ) : null}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer transition-colors border border-slate-200"
            >
              닫기
            </button>
            {isClass && classDetail && onReserveClassSlot && (
              <button
                onClick={() => {
                  onClose();
                  onReserveClassSlot(classDetail);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold cursor-pointer transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
              >
                <span>🤝 선생님과 상의 완료 (예약하기)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
