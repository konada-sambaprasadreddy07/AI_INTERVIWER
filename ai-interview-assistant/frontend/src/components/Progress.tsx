export default function Progress({ step }: { step: number }) {
  const labels = ["Profile", "Resume", "ATS Report", "Interview", "Report"];
  return (
    <div className="progress">
      {labels.map((label, index) => (
        <div className={index + 1 <= step ? "progress-step active" : "progress-step"} key={label}>
          <span>{index + 1}</span><small>{label}</small>
        </div>
      ))}
    </div>
  );
}
