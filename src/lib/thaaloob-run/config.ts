/**
 * Physical constants shared by the simulation, the track generator and the
 * renderer. Units are metres and seconds. Changing a value here changes the
 * game and the generator's fairness checks together, so they cannot drift.
 */
export const LANE_WIDTH = 2.4;
export const GRAVITY = 38;
export const JUMP_HEIGHT = 1.75;
export const JUMP_VELOCITY = Math.sqrt(2 * GRAVITY * JUMP_HEIGHT);
/** Time in the air for a normal jump on flat ground. */
export const AIR_TIME = (2 * JUMP_VELOCITY) / GRAVITY;
/** Super jump with the flying boots. */
export const BOOTS_JUMP_HEIGHT = 4.3;
export const BOOTS_JUMP_VELOCITY = Math.sqrt(2 * GRAVITY * BOOTS_JUMP_HEIGHT);
export const SLIDE_TIME = 0.7;
/** Seconds to move one lane. */
export const LANE_CHANGE_TIME = 0.17;
export const FLY_HEIGHT = 3.4;

/** The player's collision box. */
export const PLAYER_HALF_WIDTH = 0.32;
export const PLAYER_HALF_DEPTH = 0.3;
export const PLAYER_HEIGHT = 1.45;
export const PLAYER_SLIDE_HEIGHT = 0.62;

/** Obstacles fill a lane minus this margin on each side. */
export const OBSTACLE_HALF_WIDTH = 0.82;
export const LOW_HEIGHT = 0.85;
export const HIGH_BOTTOM = 0.95;
export const HIGH_TOP = 2.7;
export const BLOCK_HEIGHT = 3.1;

export const laneX = (lane: number, lanes: number) => (lane - (lanes - 1) / 2) * LANE_WIDTH;

/** The simulation runs in fixed steps so a run is deterministic. */
export const SIM_STEP = 1 / 120;
