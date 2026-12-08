import './style.css';
import { CANVAS_HEIGHT, CANVAS_WIDTH, SERIAL_KEY } from './game/constants';
import type { GameMode } from './game/constants';
import { createEngineState, step } from './game/engine';
import type { EngineState } from './game/engine';
import { render } from './game/render';
import { sound } from './game/lib/sound';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app element');

const keys = new Set<string>();
let secretUnlocked = false;
let animationFrame = 0;

function escapeHtml(value: string): string {
    const element = document.createElement('span');
    element.textContent = value;
    return element.innerHTML;
}

function showTitle() {
    cancelAnimationFrame(animationFrame);
    app!.innerHTML = `
        <h1 class="title">THE-NUT</h1>
        <section class="panel">
            <p>Move the paddle with W/S or the arrow keys.</p>
            <div class="actions">
                <button id="normal">Normal mode</button>
                ${secretUnlocked
                    ? '<button id="secret" class="secret">Secret mode</button>'
                    : '<button id="unlock">Enter serial</button>'}
            </div>
        </section>
    `;

    document.querySelector('#normal')?.addEventListener('click', () => startGame('normal'));
    document.querySelector('#secret')?.addEventListener('click', () => startGame('secret'));
    document.querySelector('#unlock')?.addEventListener('click', showUnlock);
}

function showUnlock() {
    app!.innerHTML = `
        <h1 class="title">THE-NUT</h1>
        <section class="panel">
            <p>Enter the serial key to unlock secret mode.</p>
            <input id="serial" aria-label="Serial key" autocomplete="off" />
            <p id="unlockMessage"></p>
            <div class="actions">
                <button id="confirmUnlock">Unlock</button>
                <button id="back">Back</button>
            </div>
        </section>
    `;

    const input = document.querySelector<HTMLInputElement>('#serial')!;
    const confirm = document.querySelector<HTMLButtonElement>('#confirmUnlock')!;
    const message = document.querySelector<HTMLElement>('#unlockMessage')!;

    const attemptUnlock = () => {
        if (input.value.trim().toUpperCase() === SERIAL_KEY) {
            secretUnlocked = true;
            sound.play('unlock');
            message.textContent = 'Secret mode unlocked.';
            confirm.textContent = 'Continue';
            confirm.onclick = showTitle;
        } else {
            message.textContent = 'Invalid serial key.';
        }
    };

    confirm.addEventListener('click', attemptUnlock);
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') attemptUnlock();
    });
    document.querySelector('#back')?.addEventListener('click', showTitle);
    input.focus();
}

function startGame(mode: GameMode) {
    sound.unlock();
    keys.clear();
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    canvas.setAttribute('aria-label', 'THE-NUT game');
    app!.innerHTML = `
        <h1 class="title">${mode === 'secret' ? 'SECRET PROTOCOL' : 'THE-NUT'}</h1>
        <div class="hud"><span id="score">Score 0</span><span id="health"></span></div>
    `;
    app!.append(canvas);

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context unavailable');

    const state = createEngineState(mode);
    const health = app!.querySelector<HTMLElement>('#health')!;
    const score = app!.querySelector<HTMLElement>('#score')!;
    let previousStatus = state.status;
    let previousHealth = state.health;
    let previousScore = state.score;
    let previousBallX = state.ballX;
    let previousTime = performance.now();

    const loop = (now: number) => {
        const dt = (now - previousTime) / 1000;
        previousTime = now;

        let moveDir = 0;
        if (keys.has('w') || keys.has('arrowup')) moveDir -= 1;
        if (keys.has('s') || keys.has('arrowdown')) moveDir += 1;

        step(state, moveDir, dt);

        if (state.health < previousHealth) sound.play('miss');
        if (state.score > previousScore) sound.play('score');
        if (
            state.status === 'playing'
            && previousBallX < 0
            && state.ballVX > 0
        ) sound.play('wall');
        if (state.status !== previousStatus) {
            sound.play(state.status === 'victory' ? 'victory' : 'gameOver');
        }

        previousHealth = state.health;
        previousScore = state.score;
        previousBallX = state.ballX;
        previousStatus = state.status;
        health.textContent = `Integrity ${'♥'.repeat(state.health)}`;
        score.textContent = `Score ${state.score}`;

        render(context, state, now / 1000);
        if (state.status === 'playing') {
            animationFrame = requestAnimationFrame(loop);
        } else {
            showResult(state);
        }
    };

    animationFrame = requestAnimationFrame(loop);
}

function showResult(state: EngineState) {
    setTimeout(() => {
        app!.innerHTML = `
            <h1 class="title">${escapeHtml(state.status === 'victory' ? 'VICTORY' : 'GAME OVER')}</h1>
            <section class="panel">
                <p>Final score: ${state.score}</p>
                <div class="actions">
                    <button id="again">Play again</button>
                    <button id="menu">Main menu</button>
                </div>
            </section>
        `;
        document.querySelector('#again')?.addEventListener(
            'click',
            () => startGame(state.mode),
        );
        document.querySelector('#menu')?.addEventListener('click', showTitle);
    }, 650);
}

window.addEventListener('keydown', (event) => {
    keys.add(event.key.toLowerCase());
});

window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
});

showTitle();
