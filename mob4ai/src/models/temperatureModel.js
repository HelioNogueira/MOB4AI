const normalizeCelsius = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  // Alguns datasets retornam temperatura em milésimos de grau (ex.: 80300 -> 80.3 °C)
  return num > 200 ? num / 1000 : num;
};

export const formatTemperatureData = (raw) => {
  return raw.map((item) => ({
    timestamp: item.timestamp,
    formattedTime: new Date(item.timestamp).toLocaleString("pt-BR"),
    temp_bat: normalizeCelsius(item.temp_bat),
    temp_front: normalizeCelsius(item.temp_front),
    temp_back: normalizeCelsius(item.temp_back),
    temp_cpu: normalizeCelsius(item.temp_cpu),
  }));
};
