const COLORS = {
  DRAFT: { bg: "#e8f0fe", text: "#1967d2" },
  PENDING: { bg: "#fef7e0", text: "#b06000" },
  APPROVED: { bg: "#e6f4ea", text: "#137333" },
  REJECTED: { bg: "#fce8e6", text: "#c5221f" },
  CANCELLED: { bg: "#f1f3f4", text: "#5f6368" },
};

const StatusBadge = ({ status }) => {
  const c = COLORS[status] || COLORS.CANCELLED;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: 600,
        backgroundColor: c.bg,
        color: c.text,
      }}
    >
      {status}
    </span>
  );
};

export default StatusBadge;