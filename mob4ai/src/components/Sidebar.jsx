import React from "react";
import styles from "../styles/Sidebar.module.css";

const getStatusClass = (status) => {
  if (status === "Charging") return styles.statusCharging;
  if (status === "Discharging") return styles.statusDischarging;
  if (status === "Full") return styles.statusFull;
  return "";
};

const Sidebar = ({ data }) => {
  if (!data) {
    return (
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <h3 className={styles.title}>MOB4AI Dashboard</h3>
        </div>
        <p className={styles.hint}>Passe o mouse sobre os gráficos para inspecionar os dados.</p>
      </div>
    );
  }

  const {
    timestamp,
    plug_type,
    battery_status,
    voltage,
    inst_curr,
    rem_cap,
    temp_bat,
    temp_cpu,
  } = data;

  const formattedDate = new Date(timestamp)
    .toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(", ", " - ");

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Dados do Ponto</h3>
          <div className={styles.timestamp}>{formattedDate}</div>
        </div>
      </div>

      <div className={styles.badgeRow}>
        <div className={styles.pillCard}>
          <div className={styles.pillLabel}>Plug Type</div>
          <div className={styles.pillValue}>{plug_type || "N/A"}</div>
        </div>
        <div className={styles.pillCard}>
          <div className={styles.pillLabel}>Status</div>
          <div className={`${styles.pillValue} ${getStatusClass(battery_status)}`}>
            {battery_status || "N/A"}
          </div>
        </div>
      </div>

      <div className={styles.metricsList}>
        <div className={styles.metricRow}>
          <span className={styles.metricLabel}>Voltage</span>
          <span className={styles.metricValue}>{voltage?.toFixed(0)} mV</span>
        </div>
        <div className={styles.metricRow}>
          <span className={styles.metricLabel}>Corrente Instantânea</span>
          <span className={styles.metricValue}>{inst_curr?.toFixed(1)} mAh</span>
        </div>
        <div className={styles.metricRow}>
          <span className={styles.metricLabel}>Capacidade</span>
          <span className={styles.metricValue}>
            {(rem_cap <= 100 ? rem_cap : data.battery_level)?.toFixed(1)} %
          </span>
        </div>
        <div className={styles.metricRow}>
          <span className={styles.metricLabel}>Temp. Bateria</span>
          <span className={styles.metricValue}>{temp_bat?.toFixed(1)} °C</span>
        </div>
        <div className={styles.metricRow}>
          <span className={styles.metricLabel}>Temp. CPU</span>
          <span className={styles.metricValue}>{temp_cpu?.toFixed(1)} °C</span>
        </div>
      </div>

      <p className={styles.hint}>Sincronizado ao passar o mouse nos gráficos</p>
    </div>
  );
};

export default Sidebar;
