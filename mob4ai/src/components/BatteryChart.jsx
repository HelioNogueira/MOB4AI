import { memo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import UnifiedTooltip from "./UnifiedTooltip";
import styles from "../styles/Dashboard.module.css";

const BatteryChart = memo(({ data, onHover }) => (
  <section className={styles.chartCard}>
    <div className={styles.chartHeader}>
      <h2 className={styles.chartTitle}>Nível da Bateria</h2>
      <span className={styles.chartUnit}>%</span>
    </div>
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <AreaChart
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
          <defs>
            <linearGradient id="batteryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
            </linearGradient>
          </defs>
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
          <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} width={36} />
          <Tooltip content={<UnifiedTooltip />} isAnimationActive={false} />
          <Area
            type="monotone"
            dataKey="battery_level"
            stroke="#38bdf8"
            strokeWidth={2}
            fill="url(#batteryGradient)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>
));

export default BatteryChart;
