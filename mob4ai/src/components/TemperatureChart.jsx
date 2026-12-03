import { memo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import UnifiedTooltip from "./UnifiedTooltip";
import styles from "../styles/Dashboard.module.css";

const TemperatureChart = memo(({ data, onHover }) => (
  <section className={styles.chartCard}>
    <div className={styles.chartHeader}>
      <h2 className={styles.chartTitle}>Temperatura da Bateria</h2>
      <span className={styles.chartUnit}>°C</span>
    </div>
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <LineChart
          data={data}
          onMouseMove={(e) => {
            const point =
              e?.activePayload?.[0]?.payload ??
              (typeof e?.activeTooltipIndex === "number"
                ? data[e.activeTooltipIndex]
                : null);
            if (point) onHover?.(point);
          }}
        >
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(ts) =>
              new Date(ts).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            }
            stroke="#64748b"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            minTickGap={45}
          />
          <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} width={36} />
          <Tooltip content={<UnifiedTooltip />} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="temp_bat"
            name="Temperatura Bateria"
            stroke="#34d399"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </section>
));

export default TemperatureChart;
