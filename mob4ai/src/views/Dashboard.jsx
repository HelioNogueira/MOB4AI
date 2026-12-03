import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { getBatteryData } from "../controllers/batteryController";
import { getTemperatureData } from "../controllers/temperatureController";
import BatteryChart from "../components/BatteryChart";
import CurrentChart from "../components/CurrentChart";
import CpuTempChart from "../components/CpuTempChart";
import TemperatureChart from "../components/TemperatureChart";
import Sidebar from "../components/Sidebar";
import styles from "../styles/Dashboard.module.css";

const groupDataByInterval = (data, intervalMs = 60000) => {
  const grouped = new Map();

  for (let i = 0; i < data.length; i++) {
    const entry = data[i];
    const timeGroup = Math.floor(entry.timestamp / intervalMs) * intervalMs;
    let bucket = grouped.get(timeGroup);
    if (!bucket) {
      bucket = {
        timestamp: timeGroup,
        count: 0,
        inst_curr: 0,
        rem_cap: 0,
        voltage: 0,
        battery_level: 0,
        temp_bat: 0,
        temp_cpu: 0,
        battery_status: entry.battery_status,
        plug_type: entry.plug_type,
      };
      grouped.set(timeGroup, bucket);
    }
    bucket.count += 1;
    bucket.inst_curr += entry.inst_curr ?? 0;
    bucket.rem_cap += entry.rem_cap ?? 0;
    bucket.voltage += entry.voltage ?? 0;
    bucket.battery_level += entry.battery_level ?? 0;
    bucket.temp_bat += entry.temp_bat ?? 0;
    bucket.temp_cpu += entry.temp_cpu ?? 0;
  }

  const result = [];
  for (const b of grouped.values()) {
    const n = b.count || 1;
    result.push({
      timestamp: b.timestamp,
      formattedTime: new Date(b.timestamp).toLocaleTimeString("pt-BR"),
      inst_curr: b.inst_curr / n,
      rem_cap: b.rem_cap / n,
      voltage: b.voltage / n,
      battery_level: b.battery_level / n,
      battery_status: b.battery_status,
      plug_type: b.plug_type,
      temp_bat: b.temp_bat / n,
      temp_cpu: b.temp_cpu / n,
    });
  }

  result.sort((a, b) => a.timestamp - b.timestamp);
  return result;
};

const downsampleData = (data, maxPoints = 250) => {
  if (data.length <= maxPoints) return data;

  const bucketSize = data.length / maxPoints;
  const sampled = [];

  for (let i = 0; i < maxPoints; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.min(Math.floor((i + 1) * bucketSize), data.length);
    if (start >= end) continue;

    let inst_curr = 0;
    let rem_cap = 0;
    let voltage = 0;
    let battery_level = 0;
    let temp_bat = 0;
    let temp_cpu = 0;
    const count = end - start;

    for (let j = start; j < end; j++) {
      const item = data[j];
      inst_curr += item.inst_curr ?? 0;
      rem_cap += item.rem_cap ?? 0;
      voltage += item.voltage ?? 0;
      battery_level += item.battery_level ?? 0;
      temp_bat += item.temp_bat ?? 0;
      temp_cpu += item.temp_cpu ?? 0;
    }

    const mid = data[Math.floor((start + end - 1) / 2)];
    sampled.push({
      timestamp: mid.timestamp,
      formattedTime: mid.formattedTime,
      inst_curr: inst_curr / count,
      rem_cap: rem_cap / count,
      voltage: voltage / count,
      battery_level: battery_level / count,
      battery_status: mid.battery_status,
      plug_type: mid.plug_type,
      temp_bat: temp_bat / count,
      temp_cpu: temp_cpu / count,
    });
  }

  return sampled;
};

const findClosestByTimestamp = (sortedTemps, targetTs) => {
  let lo = 0;
  let hi = sortedTemps.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sortedTemps[mid].timestamp < targetTs) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0) {
    const prevDiff = Math.abs(sortedTemps[lo - 1].timestamp - targetTs);
    const currDiff = Math.abs(sortedTemps[lo].timestamp - targetTs);
    if (prevDiff < currDiff) return sortedTemps[lo - 1];
  }
  return sortedTemps[lo];
};

const mergeDataByTimestamp = (batteryData, tempData) => {
  if (!tempData.length) return batteryData;

  const sortedTemps = [...tempData].sort((a, b) => a.timestamp - b.timestamp);

  return batteryData.map((bat) => {
    const closestTemp = findClosestByTimestamp(sortedTemps, bat.timestamp);
    return {
      ...bat,
      temp_bat: closestTemp?.temp_bat,
      temp_cpu: closestTemp?.temp_cpu,
    };
  });
};

const Dashboard = () => {
  const [mergedData, setMergedData] = useState([]);
  const [highlightedData, setHighlightedData] = useState(null);
  const [resolution, setResolution] = useState("auto");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const [battery, temperature] = await Promise.all([
          getBatteryData(),
          getTemperatureData(),
        ]);

        if (!battery.length || !temperature.length) {
          throw new Error("Dados não disponíveis");
        }

        const merged = mergeDataByTimestamp(battery, temperature);
        setMergedData(merged);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, []);

  const chartData = useMemo(() => {
    if (!mergedData.length) return [];
    if (resolution === "10s") return groupDataByInterval(mergedData, 10000);
    if (resolution === "1m") return groupDataByInterval(mergedData, 60000);
    if (resolution === "5m") return groupDataByInterval(mergedData, 300000);
    const grouped = groupDataByInterval(mergedData, 60000);
    return downsampleData(grouped, 250);
  }, [mergedData, resolution]);

  useEffect(() => {
    if (chartData.length > 0) {
      setHighlightedData(chartData[chartData.length - 1]);
    }
  }, [chartData]);

  const hoverRafRef = useRef(null);

  const handleHover = useCallback((point) => {
    if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
    hoverRafRef.current = requestAnimationFrame(() => {
      setHighlightedData((prev) =>
        prev?.timestamp === point?.timestamp ? prev : point
      );
    });
  }, []);

  if (loading) {
    return (
      <div className={styles.stateScreen}>
        <div className={styles.spinner} />
        <p>Carregando dados de telemetria...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.stateScreen}>
        <div className={styles.errorBox}>
          <strong>Erro ao carregar dados:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <header className={styles.topBar}>
        <div className={styles.brandGroup}>
          <span className={styles.brandDot} />
          <div>
            <h1 className={styles.brandTitle}>MOB4AI Telemetry</h1>
            <span className={styles.brandSub}>Monitoramento de Bateria &amp; Temperatura</span>
          </div>
        </div>
        <div className={styles.topActions}>
          <select
            className={styles.resolutionSelect}
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            aria-label="Resolução dos gráficos"
          >
            <option value="auto">Otimizado (~250 pts)</option>
            <option value="5m">Agrupado (5 min)</option>
            <option value="1m">Agrupado (1 min)</option>
            <option value="10s">Detalhado (10s)</option>
          </select>
          <span className={styles.metaBadge}>
            {chartData.length.toLocaleString("pt-BR")} pts exibidos
          </span>
        </div>
      </header>

      <div className={styles.dashboardContainer}>
        <aside className={styles.sidebarWrapper}>
          <Sidebar data={highlightedData} />
        </aside>
        <main className={styles.chartWrapper}>
          <BatteryChart data={chartData} onHover={handleHover} />
          <CurrentChart data={chartData} onHover={handleHover} />
          <TemperatureChart data={chartData} onHover={handleHover} />
          <CpuTempChart data={chartData} onHover={handleHover} />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
