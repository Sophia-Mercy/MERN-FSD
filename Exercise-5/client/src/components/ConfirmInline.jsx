const ConfirmInline = ({ message, onConfirm, onCancel, disabled }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 12px",
        background: "#fff8e1",
        border: "1px solid #ffe082",
        borderRadius: "6px",
        marginTop: "8px",
      }}
    >
      <span>{message}</span>
      <button type="button" onClick={onConfirm} disabled={disabled}>
        Yes
      </button>
      <button type="button" onClick={onCancel} disabled={disabled}>
        No
      </button>
    </div>
  );
};

export default ConfirmInline;