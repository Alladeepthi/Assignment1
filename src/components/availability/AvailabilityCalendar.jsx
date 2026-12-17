import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTodayIsoDate } from '../../utils/availabilityUtils';

const WEEKDAY_SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
    day
  ).padStart(2, '0')}`;
}

export function AvailabilityCalendar({
  startDate,
  endDate,
  onSelectRange,
  existingNote = '',
}) {
  const todayIso = getTodayIsoDate();
  const initialDate = startDate
    ? new Date(`${startDate}T00:00:00`)
    : new Date();

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Monday-first offset (Mon=0 ... Sun=6)
  const rawDay = new Date(viewYear, viewMonth, 1).getDay();
  const firstDayOffset = (rawDay + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso) => {
    if (iso < todayIso) return;

    if (!startDate || (startDate && endDate && startDate !== endDate)) {
      onSelectRange({ startDate: iso, endDate: iso });
      return;
    }

    if (iso === startDate) {
      onSelectRange({ startDate: iso, endDate: iso });
      return;
    }

    if (iso < startDate) {
      onSelectRange({ startDate: iso, endDate: startDate });
    } else {
      onSelectRange({ startDate, endDate: iso });
    }
  };

  const cells = [];
  for (let i = 0; i < firstDayOffset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d);
  }

  return (
    <div className="avail-calendar">
      <div className="avail-calendar__header">
        <button
          type="button"
          className="avail-calendar__nav"
          onClick={prevMonth}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="avail-calendar__month">{monthTitle}</span>

        <button
          type="button"
          className="avail-calendar__nav"
          onClick={nextMonth}
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="avail-calendar__weekdays">
        {WEEKDAY_SHORT.map((w) => (
          <span key={w} className="avail-calendar__weekday">
            {w}
          </span>
        ))}
      </div>

      <div className="avail-calendar__grid">
        {cells.map((day, idx) => {
          if (!day) {
            return (
              <span key={`empty_${idx}`} className="avail-calendar__empty" />
            );
          }

          const iso = toIsoDate(viewYear, viewMonth, day);
          const isPast = iso < todayIso;
          const isStart = startDate === iso;
          const isEnd = endDate === iso;
          const isInRange =
            Boolean(startDate && endDate) && iso > startDate && iso < endDate;

          return (
            <button
              key={iso}
              type="button"
              disabled={isPast}
              onClick={() => handleDayClick(iso)}
              className={[
                'avail-calendar__day',
                isPast ? 'avail-calendar__day--past' : '',
                isInRange ? 'avail-calendar__day--in-range' : '',
                isStart || isEnd ? 'avail-calendar__day--selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={isStart || isEnd || isInRange}
            >
              {day}
            </button>
          );
        })}
      </div>

      {existingNote && (
        <div className="avail-calendar__note">{existingNote}</div>
      )}
    </div>
  );
}
