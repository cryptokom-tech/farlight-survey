// Farlight Survey tuning: chart size, ship handling, mission limits, scoring.
export const CHART_W = 2600;
export const CHART_H = 1700;

export const START_FUEL = 100;
export const START_HULL = 100;
export const MISSION_DAYS = 30;
export const SCIENCE_GOAL = 120;

export const THRUST = 210;          // px/s^2 while a thrust key is held
export const BOOST_MULT = 1.9;      // Shift multiplies thrust and fuel burn
export const DRAG = 0.55;           // velocity kept per second is exp(-DRAG*dt)
export const MAX_SPEED = 330;       // px/s soft cap under boost
export const FUEL_PER_THRUST = 1.55; // fuel per second of full thrust
export const FUEL_PER_BOOST = 3.4;
export const IDLE_FUEL = 0.012;     // life support trickle per second

export const SCAN_RANGE = 460;      // pulse radius that identifies a site
export const SCAN_COST = 1.2;       // fuel per pulse
export const SURVEY_RANGE = 120;    // must be this close to survey or dock
export const SURVEY_SECONDS = 2.6;  // hold-E survey time

export const DAY_SECONDS = 26;      // real seconds per mission day at rest
export const TRAVEL_DAY_RATE = 0.55; // extra day fraction per 1000px travelled

export const STORM_DPS = 2.6;       // hull damage per second inside a storm lane
export const NEBULA_DRAG = 1.7;     // extra drag multiplier inside nebula
export const CACHE_FUEL = 26;       // fuel salvaged from a derelict cache

export const COLORS = {
  ink: '#05070f',
  brass: '#f2b04e',
  paper: '#f4e9c8',
  signal: '#7fd8e8',
  danger: '#ff8a7a',
  grid: 'rgba(90,130,190,0.13)',
};
