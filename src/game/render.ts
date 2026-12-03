import {
    BALL_R,
    CANVAS_HEIGHT,
    CANVAS_WIDTH,
    PADDLE_HEIGHT,
    PADDLE_MARGIN,
    PADDLE_WIDTH,
} from './constants';
import type { EngineState } from './engine';

const NEON = '#22d3ee';
const SECRET = '#a3e635';

export function render(
    ctx: CanvasRenderingContext2D,
    s: EngineState,
    time: number,
): void {
    ctx.save();

    const shake = s.shake * 5;
    ctx.translate(
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake,
    );

    if (s.mode === 'secret') {
        ctx.fillStyle = '#0d1107';
        ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.12)';
    } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    }
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 20) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 40) {
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
    }
    ctx.stroke();

    ctx.setLineDash([8, 14]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.strokeStyle = s.mode === 'secret' ? SECRET : NEON;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    const accent = s.mode === 'secret' ? SECRET : NEON;

    if (s.status === 'playing') {
        for (let i = 1; i <= 5; i++) {
            const t = i / 6;
            ctx.beginPath();
            ctx.arc(
                s.ballX - s.ballVX * t * 3,
                s.ballY - s.ballVY * t * 3,
                BALL_R * (1 - t * 0.75),
                0,
                Math.PI * 2,
            );
            ctx.fillStyle = accent;
            ctx.globalAlpha = 0.14 * (1 - t);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.arc(s.ballX, s.ballY, BALL_R, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fillRect(PADDLE_MARGIN, s.playerY, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(
        CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH,
        s.enemyY,
        PADDLE_WIDTH,
        PADDLE_HEIGHT,
    );
    ctx.shadowBlur = 0;

    if (s.rally >= 3) {
        ctx.font = '600 14px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText(`RALLY ${s.rally}`, CANVAS_WIDTH / 2, 34);
    }

    if (s.flash > 0) {
        ctx.fillStyle = `rgba(244, 63, 94, ${s.flash * 0.28})`;
        ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);
    }

    if (s.mode === 'secret') {
        ctx.fillStyle = 'rgba(163, 230, 53, 0.04)';
        const y = (time * 0.5) % 40;
        ctx.fillRect(-10, y, CANVAS_WIDTH + 20, 80);
    }

    ctx.restore();
}
\r\n