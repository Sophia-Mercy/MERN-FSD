const Message = ({ type = "info", text, errors = [] }) => {
  if (!text && (!errors || errors.length === 0)) return null;

  const styles = {
    success: { background: "#e6f4ea", color: "#137333", border: "1px solid #ceead6" },
    error: { background: "#fce8e6", color: "#c5221f", border: "1px solid #fad2cf" },
    info: { background: "#e8f0fe", color: "#1967d2", border: "1px solid #d2e3fc" },
  };

  return (
    <div style={{ padding: "10px 14px", borderRadius: "6px", margin: "12px 0", ...styles[type] }}>
      {text && <div>{text}</div>}
      {errors.length > 0 && (
        <ul style={{ margin: "6px 0 0 18px", padding: 0 }}>
          {errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Message;