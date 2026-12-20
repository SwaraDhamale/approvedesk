export function BrandLogo({ showTagline = true, light = true }) {
  return (
    <div className="brand-lockup">
      <div className="brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M4.5 12.5L9.5 17.5L19.5 6.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="17.5" r="2.2" fill="currentColor" fillOpacity="0.8" />
        </svg>
      </div>
      <div className="brand-text">
        <span
          className="brand-name"
          style={{ color: light ? '#FFFFFF' : 'var(--text-primary)' }}
        >
          ApproveDesk
        </span>
        {showTagline && (
          <span
            className="brand-tagline"
            style={{ color: light ? '#94A3B8' : 'var(--text-muted)' }}
          >
            Simplifying Business Approvals.
          </span>
        )}
      </div>
    </div>
  );
}
