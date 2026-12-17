export function BarterCollaborationsCard({ barterEligibility }) {
  const followerCount = Number(barterEligibility?.followerCount ?? 4800);
  const isEligible = followerCount < 10000;

  return (
    <section className="avail-card" aria-label="Barter collaborations">
      <div className="avail-card__header">
        <h2 className="avail-card__title">Barter collaborations</h2>
        <p className="avail-card__desc">
          Whether brands can offer you a product-exchange deal instead of a
          paid one — based on your Instagram follower count.
        </p>
      </div>

      <div
        className={`barter-status-pill ${
          isEligible
            ? 'barter-status-pill--eligible'
            : 'barter-status-pill--ineligible'
        }`.trim()}
      >
        <span className="barter-status-pill__dot" aria-hidden="true" />
        <span>
          {isEligible
            ? 'Available to you — under 10,000 Instagram followers.'
            : 'Paid collabs only — 10,000+ Instagram followers.'}
        </span>
      </div>

      <p className="barter-note">
        AI never takes a barter call, even if your AI agent is on. You&apos;ll
        handle those yourself.
      </p>
    </section>
  );
}
