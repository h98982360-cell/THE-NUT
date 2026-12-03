export const CANVAS_WIDTH =800;
export const CANVAS_HEIGHT =500;

export const PADDLE_WIDTH = 12;
export const PADDLE_HEIGHT = 90;
export const PADDLE_MARGIN =24;

export const BALL_RADIUS = 8;
export const BALL_R = BALL_RADIUS;

export const WINNING_SCORE = 100;

export const SERIAL_KEY ='REV-7X42-VOID-2024';

export type GameMode = 'normal' | 'secret';
export type Gamemode = GameMode;

export type GameStatus = 'title' | 'playing' | 'gameover' | 'victory';

export interface GameScore {
    player_name: string;
    score: number;
    mode: GameMode;
    unlocked_secret: boolean;
    created_at: string;
}

export interface HighScore extends GameScore {
    id: number;
}