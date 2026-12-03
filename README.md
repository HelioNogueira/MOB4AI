# MOB4AI — Telemetry Dashboard

Dashboard interativo em **React + Vite** para monitoramento de telemetria de dispositivos (bateria e temperatura), desenvolvido para o Desafio Técnico Front-End da **MOB4AI**.

---

## 1. Estrutura do Projeto

O projeto segue o padrão **MVC (Model-View-Controller)** dentro de `mob4ai/src/`:

| Pasta / Arquivo      | Responsabilidade                                                                 |
|----------------------|----------------------------------------------------------------------------------|
| `models/`            | Tratamento e normalização dos dados (`batteryModel.js`, `temperatureModel.js`)   |
| `controllers/`       | Consumo das rotas da API via Axios (`batteryController.js`, `temperatureController.js`) |
| `services/`          | Instância do Axios (`api.js`) integrada ao proxy do Vite (`vite.config.js`)      |
| `views/`             | Telas principais: `Welcome.jsx` e `Dashboard.jsx`                                |
| `components/`        | `Sidebar.jsx`, `UnifiedTooltip.jsx`, `Video.jsx` e os 4 gráficos                 |
| `styles/`            | CSS Modules isolados por componente (`Welcome`, `Dashboard`, `Sidebar`, `Video`) |
| `App.jsx`            | Navegação entre a tela inicial (`Welcome`) e o `Dashboard`                       |

---

## 2. Tecnologias Utilizadas

- **React 19 + Vite 6** — SPA rápida com HMR e proxy de desenvolvimento (`/battery` e `/temperature` → `http://localhost:8080`)
- **Axios** — Requisições HTTP para a API de sensores
- **Recharts** — Gráficos responsivos (`AreaChart` e `LineChart`) com tooltip unificada
- **CSS Modules** — Estilização modular em tema escuro com layout responsivo
- **Ktor (Kotlin) + Docker** — Backend fornecedor dos dados em JSON

---

## 3. Funcionalidades Implementadas

### Tela Inicial (`Welcome`)
- Vídeo de fundo em loop (`public/videos/backgroundVideos.mp4`)
- Botão **Entrar** que direciona para o dashboard

### Dashboard (`Dashboard`)
Consome em paralelo as rotas `GET /battery` e `GET /temperature` e exibe **4 gráficos** em grid 2×2:
1. **Nível da Bateria (%)** — Gráfico de área (`BatteryChart.jsx`)
2. **Corrente Instantânea (mAh)** — Gráfico de linha (`CurrentChart.jsx`)
3. **Temperatura da Bateria (°C)** — Gráfico de linha (`TemperatureChart.jsx`)
4. **Temperatura da CPU (°C)** — Gráfico de linha (`CpuTempChart.jsx`)

### Tooltip Unificada & Barra Lateral Sincronizada (`Sidebar`)
- **Tooltip (`UnifiedTooltip.jsx`)**: exibe data/hora (`DD/MM/AA - HH:MM:SS`), corrente (`mAh`), capacidade (`%`), temperatura da bateria (`°C`) e temperatura da CPU (`°C`).
- **Sidebar (`Sidebar.jsx`)**: fixa à esquerda, inicializada com o último ponto da série e atualizada em tempo real via `onMouseMove` nos gráficos, exibindo `Plug Type`, `Status`, `Voltage (mV)`, `Corrente Instantânea (mAh)`, `Capacidade (%)`, `Temp. Bateria (°C)` e `Temp. CPU (°C)`.

### Tratamento de Dados e Otimizações
- **Conversão de códigos**:
  - `plug_type`: `0 → Unplugged`, `1 → AC`, `2 → USB`, `3 → Wireless`
  - `battery_status`: `1 → Unknown`, `2 → Charging`, `3 → Discharging`, `4 → Not Charging`, `5 → Full`, `6 → Wireless`
- **Normalização de unidades**: conversão automática de temperaturas em milésimos de grau para `°C` (ex.: `27000 → 27.0 °C`) e exibição da tensão em `mV`.
- **Performance com grandes volumes**:
  - Junção de `/battery` e `/temperature` por timestamp via **busca binária** (`O(N log M)`)
  - Agrupamento por intervalo com seletor de resolução no topo (**Otimizado ~250 pts**, `5 min`, `1 min` e `10s`)
  - Gráficos memoizados com `React.memo`, animações SVG desativadas e atualização de hover com `requestAnimationFrame`
  - Eixo X numérico baseado em `timestamp` (`DD/MM HH:mm`), suportando séries de múltiplos dias sem colisão de horários

---

## 4. Como Executar

### 1. Backend (API na porta `8080`)
Clone o repositório do backend e suba via Docker:
```bash
git clone https://github.com/vmelchiors/DesafioFrontend.git
cd DesafioFrontend
docker-compose up --build
```

### 2. Front-end (`mob4ai/`)
Em outro terminal, instale as dependências e inicie o servidor de desenvolvimento:
```bash
cd mob4ai
npm install
npm run dev
```
Acesse no navegador a URL exibida pelo Vite (por padrão `http://localhost:5173/`).
