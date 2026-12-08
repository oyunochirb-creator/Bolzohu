import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Check } from 'lucide-react';

interface DateCalendarPickerProps {
  selectedDateText: string;
  selectedTimeText: string;
  onSelectDateTime: (dateLabel: string, timeLabel: string) => void;
}

const WEEKDAYS_MN = ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'];
const WEEKDAY_FULL_MN = [
  'Ням гараг',
  'Даваа гараг',
  'Мягмар гараг',
  'Лхагва гараг',
  'Пүрэв гараг',
  'Баасан гараг',
  'Бямба гараг',
];

const TIME_SLOTS = [
  { value: '11:00', label: '11:00', period: 'Өглөө' },
  { value: '13:00', label: '13:00', period: 'Өдөр' },
  { value: '14:30', label: '14:30', period: 'Өдөр' },
  { value: '16:00', label: '16:00', period: 'Өдөр' },
  { value: '17:30', label: '17:30', period: 'Орой' },
  { value: '18:30', label: '18:30', period: 'Орой' },
  { value: '19:30', label: '19:30', period: 'Орой' },
  { value: '20:30', label: '20:30', period: 'Үдэш' },
];

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMongolianDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = WEEKDAY_FULL_MN[date.getDay()];
  return `${month} сарын ${day} (${weekday})`;
}

export const DateCalendarPicker: React.FC<DateCalendarPickerProps> = ({
  selectedTimeText,
  onSelectDateTime,
}) => {
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [pickedDateObj, setPickedDateObj] = useState<Date | null>(null);
  const [pickedTime, setPickedTime] = useState<string>(() => {
    const match = selectedTimeText.match(/\d{1,2}:\d{2}/);
    return match ? match[0] : '18:00';
  });

  // Build calendar cells (Monday-first)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay() (0=Sun..6=Sat) to Mon-first index (0=Mon..6=Sun)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ date: null, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(viewYear, viewMonth, d);
      cells.push({ date: cellDate, key: formatDateKey(cellDate) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePickDay = (date: Date) => {
    setPickedDateObj(date);
    const formattedDate = formatMongolianDate(date);
    onSelectDateTime(formattedDate, `${pickedTime} цагт`);
  };

  const handlePickTime = (timeVal: string) => {
    setPickedTime(timeVal);
    if (pickedDateObj) {
      onSelectDateTime(formatMongolianDate(pickedDateObj), `${timeVal} цагт`);
    }
  };

  const pickedKey = pickedDateObj ? formatDateKey(pickedDateObj) : '';
  const todayKey = formatDateKey(today);

  return (
    <div className="space-y-4">
      {/* Step A: Interactive Calendar */}
      <div className="p-4 rounded-2xl bg-gradient-to-b from-[#FFF7FA] to-[#F4F9FF] border border-[#F8D7E2] shadow-inner">
        {/* Month Header */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={!canGoPrevMonth}
            className="p-2 rounded-xl bg-white border border-[#F8D7E2] text-[#6E5A6D] hover:bg-pink-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Өмнөх сар"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="text-center">
            <span className="text-sm sm:text-base font-black text-[#4A3E4E] font-rounded">
              {viewYear} оны {viewMonth + 1}-р сар
            </span>
            <span className="block text-[11px] text-[#8B7489]">
              Эхлээд уулзах өдрөө дарж сонгоорой
            </span>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-white border border-[#F8D7E2] text-[#6E5A6D] hover:bg-pink-50 transition-colors cursor-pointer"
            aria-label="Дараагийн сар"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {WEEKDAYS_MN.map((day, i) => (
            <div
              key={day}
              className={`text-[11px] font-extrabold py-1 font-rounded ${
                i >= 5 ? 'text-[#FF6B9D]' : 'text-[#8B7489]'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell) => {
            if (!cell.date) {
              return <div key={cell.key} className="h-9 sm:h-10" />;
            }

            const isPast = cell.date.getTime() < today.getTime();
            const isSelected = cell.key === pickedKey;
            const isToday = cell.key === todayKey;
            const isWeekend = cell.date.getDay() === 0 || cell.date.getDay() === 6;

            return (
              <button
                key={cell.key}
                type="button"
                disabled={isPast}
                onClick={() => handlePickDay(cell.date!)}
                className={`h-9 sm:h-10 rounded-xl text-xs sm:text-sm font-bold font-rounded transition-all relative flex items-center justify-center ${
                  isPast
                    ? 'text-gray-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-gradient-to-br from-[#FF6B9D] to-[#A0C4FF] text-white shadow-md shadow-pink-200 scale-105 cursor-pointer'
                    : isToday
                    ? 'bg-pink-100/80 text-[#FF4D82] border border-[#FF85A2] hover:bg-pink-200/70 cursor-pointer'
                    : isWeekend
                    ? 'bg-white/90 text-[#FF6B9D] border border-pink-100 hover:border-[#FF85A2] hover:bg-pink-50 cursor-pointer'
                    : 'bg-white/90 text-[#4A3E4E] border border-[#F8D7E2]/60 hover:border-[#A0C4FF] hover:bg-blue-50/50 cursor-pointer'
                }`}
              >
                <span>{cell.date.getDate()}</span>
                {isToday && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#FF4D82]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step B: Time Selector (appears cleanly right after picking a day on the calendar) */}
      <AnimatePresence mode="wait">
        {pickedDateObj ? (
          <motion.div
            key="time-step"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-gradient-to-r from-pink-50/90 via-white to-blue-50/90 border-2 border-[#FF85A2]/60 space-y-3 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF6B9D] text-white grid place-items-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-black text-[#4A3E4E] font-rounded block">
                    Хэдэн цагт уулзах вэ?
                  </span>
                  <span className="text-[11px] text-[#FF4D82] font-bold">
                    📅 Сонгосон өдөр: {formatMongolianDate(pickedDateObj)}
                  </span>
                </div>
              </div>

              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-pink-200 font-bold text-[#FF4D82]">
                {pickedTime} цагт
              </span>
            </div>

            {/* Quick Time Pills */}
            <div className="grid grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => {
                const isTimeSelected = pickedTime === slot.value;
                return (
                  <button
                    key={slot.value}
                    type="button"
                    onClick={() => handlePickTime(slot.value)}
                    className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                      isTimeSelected
                        ? 'bg-gradient-to-r from-[#FF6B9D] to-[#A0C4FF] text-white border-transparent shadow-sm font-black scale-[1.03]'
                        : 'bg-white border-[#F8D7E2] text-[#4A3E4E] hover:border-[#FF85A2] hover:bg-pink-50/50'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-rounded block">{slot.label}</span>
                    <span
                      className={`text-[10px] block ${
                        isTimeSelected ? 'text-white/90' : 'text-[#8B7489]'
                      }`}
                    >
                      {slot.period}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Exact Custom Time Input */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-pink-100">
              <label
                htmlFor="custom-calendar-time"
                className="text-xs font-bold text-[#6E5A6D] font-rounded"
              >
                Эсвэл яг цаг, минутаа сонгох:
              </label>
              <input
                id="custom-calendar-time"
                type="time"
                value={pickedTime}
                onChange={(e) => handlePickTime(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#F8D7E2] text-xs sm:text-sm font-bold text-[#4A3E4E] focus:outline-none focus:border-[#FF6B9D]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>
                Сонгогдсон: {formatMongolianDate(pickedDateObj)} · {pickedTime} цагт
              </span>
            </div>
          </motion.div>
        ) : (
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70 text-center text-xs text-[#5D6B82] flex items-center justify-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#6B9FFF]" />
            <span>Дээрх хуанли дээр өдрөө сонгосны дараа уулзах цаг сонгох хэсэг гарч ирнэ ⏰</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DateCalendarPicker;
