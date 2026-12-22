export default function Meter({ done, total, label }) {
  const pct = total ? Math.round((100 * done) / total) : 0;
  return (
    <div className="meter-wrap">
      <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={label}>
        <i style={{ width: pct + '%' }} />
      </div>
      <span className="mut small">{label}</span>
    </div>
  );
}
