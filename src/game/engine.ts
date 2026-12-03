import {
    BALL_R,
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_MARGIN,
    PADDLE_WIDTH,
    WINNING_SCORE,
} from './constants';
import type { GameMode } from './constants';

export interface EngineState {
    playerY: number;
    enemyY: number;
    ballX: number;
    ballY: number;
    ballVX: number;
    ballVY: number;
    score: number;
    health: number;
    maxHealth: number;
    mode: GameMode;
    status: 'playing' | 'gameover' | 'victory';
    flash: number;
    shake: number;
    rally: number;
    time: number;
}

const ENEMY_SPEED_NORMAL = 5.2;
const ENEMY_SPEED_SECRET = 7.4;
const SECRET_SPEED_MULTIPLIER = 1.45;
const NORMAL_STARTING_HEALTH = 3;
const SECRET_STARTING_HEALTH = 2;

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

function serve(ballX: number, ballY: number, mode: GameMode) {
    const speed = mode === 'secret' ? 6.5 : 5.5;
    const angle = Math.random() * 0.6 - 0.3;
    const dir = Math.random() < 0.5 ? -1 : 1;

    return {
        ballX,
        ballY,
        ballVX: Math.cos(angle) * speed * dir,
        ballVY: Math.sin(angle) * speed,
    };
}

export function createEngineState(mode: GameMode): EngineState {
    const maxHealth = mode === 'secret'
        ? SECRET_STARTING_HEALTH
        : NORMAL_STARTING_HEALTH;

    return {
        ...serve(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, mode),
        playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
        enemyY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
        score: 0,
        health: maxHealth,
        maxHealth,
        mode,
        status: 'playing',
        flash: 0,
        shake: 0,
        rally: 0,
        time: 0,
    };
}

export function step(s: EngineState, moveDir: number, dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) {
        return;
    }

    dt = Math.min(dt, 0.05);
    s.time += dt;
    s.flash = Math.max(0, s.flash - dt * 3);
    s.shake = Math.max(0, s.shake - dt * 2.5);

    if (s.status !== 'playing') {
        return;
    }

    const isSecret = s.mode === 'secret';
    const speedMultiplier = isSecret ? SECRET_SPEED_MULTIPLIER : 1;
    const paddleSpeed = 460 * dt;

    s.playerY = clamp(
        s.playerY + clamp(moveDir, -1, 1) * paddleSpeed,
        0,
        CANVAS_HEIGHT - PADDLE_HEIGHT,
    );

    const enemySpeed = (
        isSecret ? ENEMY_SPEED_SECRET : ENEMY_SPEED_NORMAL
    ) * dt * 60;
    s.enemyY = clamp(
        s.enemyY + Math.sign(
            s.ballY - (s.enemyY + PADDLE_HEIGHT / 2),
        ) * enemySpeed,
        0,
        CANVAS_HEIGHT - PADDLE_HEIGHT,
    );

    s.ballX += s.ballVX * speedMultiplier * dt * 60;
    s.ballY += s.ballVY * speedMultiplier * dt * 60;

    if (s.ballY - BALL_R <= 0 && s.ballVY < 0) {
        s.ballY = BALL_R;
        s.ballVY = -s.ballVY;
    } else if (
        s.ballY + BALL_R >= CANVAS_HEIGHT
        && s.ballVY > 0
    ) {
        s.ballY = CANVAS_HEIGHT - BALL_R;
        s.ballVY = -s.ballVY;
    }

    const playerX = PADDLE_MARGIN;
    if (
        s.ballVX < 0
        && s.ballX - BALL_R <= playerX + PADDLE_WIDTH
        && s.ballX + BALL_R >= playerX
        && s.ballY >= s.playerY - BALL_R
        && s.ballY <= s.playerY + PADDLE_HEIGHT + BALL_R
    ) {
        s.ballX = playerX + PADDLE_WIDTH + BALL_R;
        const paddleCenter = s.playerY + PADDLE_HEIGHT / 2;
        const relativeHit = clamp(
            (s.ballY - paddleCenter) / (PADDLE_HEIGHT / 2),
            -1,
            1,
        );
        const speed = Math.min(
            Math.hypot(s.ballVX, s.ballVY) * 1.05,
            12,
        );
        const angle = relativeHit * (Math.PI / 3.5);
        s.ballVX = Math.cos(angle) * speed;
        s.ballVY = Math.sin(angle) * speed;
        s.rally += 1;
        s.flash = 1;
    }

    const enemyX = CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH;
    if (
        s.ballVX > 0
        && s.ballX + BALL_R >= enemyX
        && s.ballX - BALL_R <= enemyX + PADDLE_WIDTH
        && s.ballY >= s.enemyY - BALL_R
        && s.ballY <= s.enemyY + PADDLE_HEIGHT + BALL_R
    ) {
        s.ballX = enemyX - BALL_R;
        const paddleCenter = s.enemyY + PADDLE_HEIGHT / 2;
        const relativeHit = clamp(
            (s.ballY - paddleCenter) / (PADDLE_HEIGHT / 2),
            -1,
            1,
        );
        const speed = Math.min(
            Math.hypot(s.ballVX, s.ballVY) * 1.05,
            12,
        );
        const angle = relativeHit * (Math.PI / 3.5);
        s.ballVX = -Math.cos(angle) * speed;
        s.ballVY = Math.sin(angle) * speed;
        s.rally += 1;
    }

    if (s.ballX - BALL_R <= 0) {
        s.health -= 1;
        s.shake = 1;
        s.rally = 0;

        if (s.health <= 0) {
            s.health = 0;
            s.status = 'gameover';
        } else {
            Object.assign(
                s,
                serve(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, s.mode),
            );
        }
    } else if (s.ballX + BALL_R >= CANVAS_WIDTH) {
        s.score += isSecret ? 8 : 5;
        s.rally = 0;
        s.flash = 1;

        if (s.score >= WINNING_SCORE) {
            s.status = 'victory';
            s.score = WINNING_SCORE;
        } else {
            Object.assign(
                s,
                serve(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, s.mode),
            );
        }
    }
}
