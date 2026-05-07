import { GAME_CONFIG } from '../constants/game';

export type GameState = {
	index: number;
	health: number;
	wpm: number;
	started: boolean;
	gameOver: boolean;
	streak: number;
};

export class ParagraphTypingEngine {
	private text: string;
	private currentIndex: number = 0;
	private health: number = GAME_CONFIG.STARTING_HEALTH;
	private started: boolean = false;
	private gameOver: boolean = false;
	private streak: number = 0;
	private startTime: number | null = null;
	private correctChars: number = 0;
	private timer: any = null;

	private onUpdate: (state: GameState) => void;
	private onJuice: (type: 'correct' | 'error' | 'word-complete' | 'death') => void;
	public externalDrainBonus: number = 1.0;

	constructor(
		text: string, 
		onUpdate: (state: GameState) => void,
		onJuice: (type: 'correct' | 'error' | 'word-complete' | 'death') => void
	) {
		this.text = text;
		this.onUpdate = onUpdate;
		this.onJuice = onJuice;
	}

	public start() {
		if (this.started) return;
		this.started = true;
		this.startTime = Date.now();
		this.timer = setInterval(() => this.tick(), 100);
		this.emitUpdate();
	}

	private tick() {
		if (!this.started || this.gameOver) return;

		// --- RESISTANCE ENGINE: Stability over Speed ---
		const currentWpm = this.calculateWPM();
		
		// Base drain is very low (0.5s per second)
		// Speed is "tiring": Drain scales up steeply with WPM.
		// A 40 WPM player has low drain. A 120 WPM player has extreme drain.
		const speedDrain = (currentWpm / 80); 
		const baseDrain = 0.5;
		
		const totalDrain = (baseDrain + speedDrain) * this.externalDrainBonus;

		this.health -= 0.1 * totalDrain;

		if (this.health <= 0) {
			this.die();
		}
		this.emitUpdate();
	}

	public handleInput(char: string) {
		if (this.gameOver) return;
		if (!this.started) this.start();

		if (this.currentIndex < this.text.length) {
			const expected = this.text[this.currentIndex];

			if (char === expected) {
				this.correctChars++;
				this.streak++;
				
				// Streak Reward: Every 10 correct chars, give extra stamina
				const streakBonus = Math.floor(this.streak / 10) * (GAME_CONFIG as any).STREAK_BONUS_MODIFIER;
				this.health = Math.min(GAME_CONFIG.MAX_HEALTH, this.health + GAME_CONFIG.KEY_HEALTH_BONUS + streakBonus);
				
				this.onJuice('correct');

				// Only grant word bonus if the terminating character (space/end) is correct
				if (expected === ' ' || this.currentIndex + 1 === this.text.length) {
					this.completeWord();
				}
			} else {
				this.onJuice('error');
				this.streak = 0;
				this.health -= GAME_CONFIG.TYPO_PENALTY;
			}

			this.currentIndex++;
			this.emitUpdate();
		}
	}

	public handleBackspace() {
		// Deletion disabled as per user request
	}

	private completeWord() {
		this.health = Math.min(GAME_CONFIG.MAX_HEALTH, this.health + GAME_CONFIG.WORD_HEALTH_BONUS);
		this.streak++;
		this.onJuice('word-complete');
	}

	private die() {
		this.health = 0;
		this.gameOver = true;
		this.started = false;
		clearInterval(this.timer);
		this.onJuice('death');
	}

	public reset() {
		this.health = GAME_CONFIG.STARTING_HEALTH;
		this.currentIndex = 0;
		this.gameOver = false;
		this.started = false;
		this.streak = 0;
		this.correctChars = 0;
		this.startTime = null;
		if (this.timer) clearInterval(this.timer);
		this.emitUpdate();
	}

	private emitUpdate() {
		this.onUpdate({
			index: this.currentIndex,
			health: this.health,
			wpm: this.calculateWPM(),
			started: this.started,
			gameOver: this.gameOver,
			streak: this.streak
		});
	}

	private calculateWPM(): number {
		if (!this.startTime || this.correctChars === 0) return 0;
		const elapsedMinutes = (Date.now() - this.startTime) / 1000 / 60;
		return Math.round((this.correctChars / 5) / (elapsedMinutes || 0.01));
	}

	public isGameOver() { return this.gameOver; }
	public isStarted() { return this.started; }
	public getCurrentIndex() { return this.currentIndex; }
}
