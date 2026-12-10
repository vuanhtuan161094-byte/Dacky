// Owner-approved local player economy override; canonical D08/D06 source rows remain unchanged.
export const PLAYER_PRODUCTION_MULTIPLIER=5;
// Applied to the final paid player order duration, including its original minimum.
export const PLAYER_TRAINING_SPEED_MULTIPLIER=10;

// Owner R2: accelerate newly calculated PLAYER travel, not NPC warnings or other queues.
export const PLAYER_MARCH_SPEED_MULTIPLIER=20;
export const playerMarchDuration=milliseconds=>Math.max(1000,Math.ceil(milliseconds/PLAYER_MARCH_SPEED_MULTIPLIER));
