// TASK: layout + palette constants for RAINROOT (960x540 canvas, classic scripts).

const VIEW_W = 960;
const VIEW_H = 540;

// Garden grid: 3 terraced rows x 4 plots. Rows step down-right like a slope.
const GRID_COLS = 4;
const GRID_ROWS = 3;
const PLOT_W = 142;
const PLOT_H = 100;
const PLOT_GAP_X = 16;
const PLOT_GAP_Y = 30;
const GARDEN_X = 24;
const GARDEN_Y = 104;
const ROW_STEP_X = 16;

// Right panel.
const PANEL_X = 692;
const PANEL_W = 244;

const SEASON_DAYS = 14;
const SEASON_SHIFT_DAY = 8; // day 8: Spring -> Summer

const COLORS = {
  skyTop: '#a8d8e8',
  skyBottom: '#e8f3d8',
  hillFar: '#9cc184',
  hillNear: '#7aa95c',
  terrace: '#c9a06a',
  terraceEdge: '#a87f4c',
  soilDry: '#a4713f',
  soilMid: '#7d5233',
  soilWet: '#54341f',
  channel: '#6b4a2e',
  water: '#2fb7c9',
  waterDeep: '#1d86a3',
  ink: '#22301c',
  paper: '#fff7e0',
  panel: '#2e4a2a',
  panelEdge: '#1d331b',
  gold: '#f2b63c',
  red: '#d84f3d',
  leaf: '#4d9b47',
  leafDark: '#35702f',
};
