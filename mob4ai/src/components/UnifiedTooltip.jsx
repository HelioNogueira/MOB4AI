const formatDateTime = (timestamp) =>
  new Date(timestamp)
    .toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(", ", " - ");

const UnifiedTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload;

    return (
      <div
        translate="no"
        style={{
          background: "#0f172a",
          color: "#f1f5f9",
          padding: "12px 14px",
          border: "1px solid rgba(56, 189, 248, 0.35)",
          borderRadius: 10,
          fontSize: 13,
          lineHeight: 1.6,
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.45)",
          pointerEvents: "none",
        }}
      >
        <div style={{ color: "#38bdf8", fontWeight: 600, marginBottom: 6 }}>
          {formatDateTime(d.timestamp)}
        </div>
        <div><strong>Corrente:</strong> {d.inst_curr?.toFixed(1)} mAh</div>
        <div>
          <strong>Capacidade:</strong>{" "}
          {(d.rem_cap <= 100 ? d.rem_cap : d.battery_level)?.toFixed(1)} %
        </div>
        <div><strong>Temp. Bateria:</strong> {d.temp_bat?.toFixed(1)} °C</div>
        <div><strong>Temp. CPU:</strong> {d.temp_cpu?.toFixed(1)} °C</div>
      </div>
    );
  }

  return null;
};

export default UnifiedTooltip;
