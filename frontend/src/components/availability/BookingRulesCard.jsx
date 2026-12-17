import { RotateCcw } from 'lucide-react';
import { BookingRuleDropdown } from './BookingRuleDropdown';

const BREAK_OPTIONS = [
  { value: 0, label: '0 min' },
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
];

const NOTICE_OPTIONS = [
  { value: 1, label: '1 hour' },
  { value: 3, label: '3 hours' },
  { value: 6, label: '6 hours' },
  { value: 12, label: '12 hours' },
  { value: 24, label: '24 hours' },
  { value: 48, label: '48 hours' },
];

const WINDOW_OPTIONS = [
  { value: 7, label: '7 days ahead' },
  { value: 14, label: '14 days ahead' },
  { value: 30, label: '30 days ahead' },
  { value: 60, label: '60 days ahead' },
  { value: 90, label: '90 days ahead' },
];

export function BookingRulesCard({ rules, onChangeRule, onResetRecommended }) {
  return (
    <section className="avail-card" aria-label="Booking rules">
      <div className="avail-card__header">
        <h2 className="avail-card__title">Booking rules</h2>
        <p className="avail-card__desc">
          Recommended settings — most creators keep these.
        </p>
      </div>

      <div className="rules-stack">
        <BookingRuleDropdown
          id="rule-break"
          label="Break between calls"
          value={rules.breakBetweenCalls}
          options={BREAK_OPTIONS}
          onChange={(val) => onChangeRule('breakBetweenCalls', val)}
        />

        <BookingRuleDropdown
          id="rule-notice"
          label="Notice before a booking"
          value={rules.noticeBeforeBooking}
          options={NOTICE_OPTIONS}
          onChange={(val) => onChangeRule('noticeBeforeBooking', val)}
        />

        <BookingRuleDropdown
          id="rule-window"
          label="Book up to"
          value={rules.bookUpToDays}
          options={WINDOW_OPTIONS}
          onChange={(val) => onChangeRule('bookUpToDays', val)}
        />
      </div>

      <button
        type="button"
        className="reset-rules-btn"
        onClick={onResetRecommended}
      >
        <RotateCcw size={13} />
        <span>Reset to Recommended</span>
      </button>
    </section>
  );
}
