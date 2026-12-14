export const IPC_CHANNELS = {
  GET_USERS: 'balanceact:get-users',
  GET_ACTIVE_USER: 'balanceact:get-active-user',
  SELECT_USER: 'balanceact:select-user',
  CREATE_USER: 'balanceact:create-user',
  DELETE_USER: 'balanceact:delete-user',
  GET_SETTINGS: 'balanceact:get-settings',
  UPDATE_SETTINGS: 'balanceact:update-settings',
  GET_GAMES: 'balanceact:get-games',
  SAVE_CHECKPOINT: 'balanceact:save-checkpoint',
  DISCARD_GAME: 'balanceact:discard-game',
  GET_STORAGE_PATH: 'balanceact:get-storage-path',
} as const;
