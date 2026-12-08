export type GameSfx =
    | 'paddle'
    | 'wall'
    | 'enemy'
    | 'score'
    | 'miss'
    | 'explosion'
    | 'threatStart'
    | 'threatEnd'
    | 'gameOver'
    | 'victory'
    | 'unlock';

type AlarmNodes = {
    oscillator: OscillatorNode;
    gain: GainNode;
};

class Sound {
    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;
    private alarmNodes: AlarmNodes | null = null;
    private muted = false;

    private ensure(): AudioContext | null {
        if (typeof window === 'undefined') return null;
        if (!this.ctx) {
            const AudioContextClass =
                window.AudioContext ||
                (window as unknown as {
                    webkitAudioContext?: typeof AudioContext;
                }).webkitAudioContext;
            if (!AudioContextClass) return null;

            this.ctx = new AudioContextClass();
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.5;
            this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            void this.ctx.resume();
        }
        return this.ctx;
    }

    unlock() {
        this.ensure();
    }

    unlockAudio() {
        this.unlock();
    }

    setMuted(muted: boolean) {
        this.muted = muted;
        if (this.master) {
            this.master.gain.value = muted ? 0 : 0.5;
        }
    }

    isMuted() {
        return this.muted;
    }

    private beep(
        freq: number,
        dur: number,
        type: OscillatorType,
        vol: number,
        slideTo?: number,
    ) {
        const ctx = this.ensure();
        if (!ctx || !this.master || this.muted) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo !== undefined) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
        }
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + dur);
    }

    play(effect: GameSfx) {
        switch (effect) {
            case 'paddle':
                this.beep(260, 0.06, 'square', 0.12, 420);
                break;
            case 'wall':
                this.beep(180, 0.05, 'square', 0.08, 140);
                break;
            case 'enemy':
                this.beep(220, 0.06, 'triangle', 0.1, 300);
                break;
            case 'score':
                this.beep(520, 0.12, 'sine', 0.12, 820);
                break;
            case 'miss':
                this.beep(180, 0.18, 'sawtooth', 0.1, 70);
                break;
            case 'explosion':
                this.beep(90, 0.35, 'sawtooth', 0.16, 30);
                break;
            case 'threatStart':
                this.startAlarm();
                break;
            case 'threatEnd':
                this.stopAlarm();
                break;
            case 'gameOver':
                this.beep(220, 0.45, 'sawtooth', 0.14, 55);
                break;
            case 'victory':
                this.beep(440, 0.38, 'triangle', 0.13, 880);
                break;
            case 'unlock':
                this.beep(330, 0.32, 'square', 0.1, 660);
                break;
        }
    }

    private startAlarm() {
        const ctx = this.ensure();
        if (!ctx || !this.master || this.muted || this.alarmNodes) return;

        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'square';
        oscillator.frequency.value = 880;
        gain.gain.value = 0.08;
        oscillator.connect(gain);
        gain.connect(this.master);
        oscillator.start();
        this.alarmNodes = { oscillator, gain };
    }

    private stopAlarm() {
        if (!this.alarmNodes) return;
        this.alarmNodes.oscillator.stop();
        this.alarmNodes.oscillator.disconnect();
        this.alarmNodes.gain.disconnect();
        this.alarmNodes = null;
    }
}

export const sound = new Sound();
