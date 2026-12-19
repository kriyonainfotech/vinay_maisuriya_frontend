const STATUS_COLORS = {
  New: { bg: 'var(--color-gold-soft)', color: 'var(--color-primary)' },
  Reviewed: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
  Pending: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning)' },
  Confirmed: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
  Paid: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
  Completed: { bg: 'var(--color-info-soft)', color: 'var(--color-info)' },
  Cancelled: { bg: 'var(--color-danger-soft)', color: 'var(--color-danger)' },
};

export function Badge({ status }) {
  const palette = STATUS_COLORS[status] || {
    bg: 'var(--color-bg-subtle)',
    color: 'var(--color-text-secondary)',
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: '12px',
        fontWeight: 600,
        background: palette.bg,
        color: palette.color,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </span>
  );
}
