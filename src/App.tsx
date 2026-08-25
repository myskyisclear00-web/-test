import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { LabRoom, RegularClass, Reservation } from './types';
import { INITIAL_LABS, INITIAL_CLASSES, getInitialSampleReservations } from './data/initialLabsAndClasses';
import { Navbar } from './components/Navbar';
import { RealtimeStatusTicker } from './components/RealtimeStatusTicker';
import { TimetableGrid } from './components/TimetableGrid';
import { MyReservationsView } from './components/MyReservationsView';
import { ClassScheduleManager } from './components/ClassScheduleManager';
import { ReservationModal } from './components/ReservationModal';
import { DetailModal } from './components/DetailModal';
import { CheckCircle2, AlertCircle, Building2 } from 'lucide-react';

const LOCAL_STORAGE_CLASSES_KEY = 'univ_lab_classes_v4';
const LOCAL_STORAGE_RESERVATIONS_KEY = 'univ_lab_reservations_v4';

export default function App() {
  const [labs] = useState<LabRoom[]>(INITIAL_LABS);

  // Persistent Classes State
  const [classes, setClasses] = useState<RegularClass[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CLASSES_KEY);
      return saved ? JSON.parse(saved) : INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });

  // Persistent Reservations State
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_RESERVATIONS_KEY);
      return saved ? JSON.parse(saved) : getInitialSampleReservations();
    } catch {
      return getInitialSampleReservations();
    }
  });

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<'timetable' | 'my-bookings' | 'class-manager'>('timetable');
  const [selectedLabId, setSelectedLabId] = useState<string>(INITIAL_LABS[0].id);

  // Live real-time Clock
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Modal States
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [reserveModalPrefill, setReserveModalPrefill] = useState<{
    labId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    teacherConsulted?: boolean;
    periodNames?: string[];
  }>({});

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedClassDetail, setSelectedClassDetail] = useState<RegularClass | null>(null);
  const [selectedReservationDetail, setSelectedReservationDetail] = useState<Reservation | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_CLASSES_KEY, JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_RESERVATIONS_KEY, JSON.stringify(reservations));
  }, [reservations]);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handlers
  const handleOpenNewBooking = (
    prefillLabId?: string,
    prefillDate?: string,
    prefillStart?: string,
    prefillEnd?: string,
    teacherConsulted?: boolean,
    prefillPeriodNames?: string[]
  ) => {
    setReserveModalPrefill({
      labId: prefillLabId || selectedLabId,
      date: prefillDate,
      startTime: prefillStart,
      endTime: prefillEnd,
      teacherConsulted: Boolean(teacherConsulted),
      periodNames: prefillPeriodNames
    });
    setIsReserveModalOpen(true);
  };

  const handleConfirmReservation = (newRes: Reservation | Reservation[]) => {
    const newResList = Array.isArray(newRes) ? newRes : [newRes];
    setReservations(prev => [...newResList, ...prev]);
    setIsReserveModalOpen(false);

    // Fire celebratory confetti
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    const toastText = newResList.length > 1
      ? `'${newResList[0].applicantName}'님의 실습실 예약 (${newResList.length}개 교시 일괄)이 완료되었습니다!`
      : newResList[0].teacherConsulted
      ? `'${newResList[0].applicantName}'님의 실습실 특별 예약(선생님 협의 승인)이 완료되었습니다.`
      : `'${newResList[0].applicantName}'님의 실습실 예약이 완료되었습니다.`;

    showToast(toastText, 'success');
  };

  const handleCancelReservation = (reservationId: string) => {
    setReservations(prev =>
      prev.map(r => (r.id === reservationId ? { ...r, status: 'cancelled' } : r))
    );
    showToast('예약이 취소되었습니다.', 'info');
  };

  const handleAddClass = (newClass: RegularClass) => {
    setClasses(prev => [...prev, newClass]);
    showToast(`정규 수업 [${newClass.courseName}]이 추가되어 시간표에 반영되었습니다.`, 'success');
  };

  const handleDeleteClass = (classId: string) => {
    setClasses(prev => prev.filter(c => c.id !== classId));
    showToast('정규 수업이 삭제되었습니다.', 'info');
  };

  const handleResetClasses = () => {
    if (window.confirm('정규 수업 시간표를 기본 학기 시간표로 초기화하시겠습니까?')) {
      setClasses(INITIAL_CLASSES);
      showToast('기본 학기 시간표로 복원되었습니다.', 'success');
    }
  };

  const handleViewLabTimetable = (labId: string) => {
    setSelectedLabId(labId);
    setActiveTab('timetable');
  };

  const handleOpenClassDetail = (classItem: RegularClass) => {
    setSelectedClassDetail(classItem);
    setSelectedReservationDetail(null);
    setIsDetailModalOpen(true);
  };

  const handleOpenReservationDetail = (resItem: Reservation) => {
    setSelectedReservationDetail(resItem);
    setSelectedClassDetail(null);
    setIsDetailModalOpen(true);
  };

  const activeReservationsCount = reservations.filter(
    r => r.status === 'confirmed' || r.status === 'in-use'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold ${
              toastMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 shadow-emerald-900/10'
                : toastMessage.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-900 shadow-rose-900/10'
                : 'bg-indigo-50 border-indigo-200 text-indigo-900 shadow-indigo-900/10'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Global Navigation Bar */}
      <div className="relative z-40">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentTime={currentTime}
          onOpenNewBooking={() => handleOpenNewBooking()}
          activeBookingsCount={activeReservationsCount}
        />

        {/* Real-time Lab Status Strip */}
        <RealtimeStatusTicker
          labs={labs}
          classes={classes}
          reservations={reservations}
          currentTime={currentTime}
          onSelectLabForBooking={labId => handleOpenNewBooking(labId)}
          onViewLabTimetable={handleViewLabTimetable}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
        {activeTab === 'timetable' && (
          <TimetableGrid
            labs={labs}
            classes={classes}
            reservations={reservations}
            selectedLabId={selectedLabId}
            setSelectedLabId={setSelectedLabId}
            onSlotClick={(labId, dateStr, startTime, endTime, teacherConsulted, periodNames) =>
              handleOpenNewBooking(labId, dateStr, startTime, endTime, teacherConsulted, periodNames)
            }
            onViewClassDetail={handleOpenClassDetail}
            onViewReservationDetail={handleOpenReservationDetail}
          />
        )}

        {activeTab === 'my-bookings' && (
          <MyReservationsView
            labs={labs}
            reservations={reservations}
            onCancelReservation={handleCancelReservation}
            onNewBookingClick={() => handleOpenNewBooking()}
          />
        )}

        {activeTab === 'class-manager' && (
          <ClassScheduleManager
            labs={labs}
            classes={classes}
            onAddClass={handleAddClass}
            onDeleteClass={handleDeleteClass}
            onResetToDefault={handleResetClasses}
          />
        )}
      </main>

      {/* Reservation Creation Modal */}
      <ReservationModal
        isOpen={isReserveModalOpen}
        onClose={() => setIsReserveModalOpen(false)}
        labs={labs}
        classes={classes}
        reservations={reservations}
        initialLabId={reserveModalPrefill.labId}
        initialDate={reserveModalPrefill.date}
        initialStartTime={reserveModalPrefill.startTime}
        initialEndTime={reserveModalPrefill.endTime}
        initialPeriodNames={reserveModalPrefill.periodNames}
        initialTeacherConsulted={reserveModalPrefill.teacherConsulted}
        onConfirmReservation={handleConfirmReservation}
      />

      {/* Lecture or Reservation Detail Modal */}
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        classDetail={selectedClassDetail}
        reservationDetail={selectedReservationDetail}
        labs={labs}
        onOpenBookingForLab={labId => {
          setIsDetailModalOpen(false);
          handleOpenNewBooking(labId);
        }}
        onReserveClassSlot={classItem => {
          setIsDetailModalOpen(false);
          handleOpenNewBooking(classItem.labId, undefined, classItem.startTime, classItem.endTime, true);
        }}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 text-slate-500 py-6 text-xs mt-auto relative z-10 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-700">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span className="font-bold">
              김해한일여고 실습실 예약 관리 시스템
            </span>
          </div>
          <div className="text-slate-400 text-xs">
            김해한일여자고등학교
          </div>
        </div>
      </footer>
    </div>
  );
}
