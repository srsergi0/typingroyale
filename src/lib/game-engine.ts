export class TypingEngine {
	private text: string;
	private currentIndex: number = 0;
	private correctChars: number = 0;
	private startTime: number | null = null;
	private gameStarted: boolean = false;
	private chars: HTMLElement[] = [];
	
	private onUpdate: (data: { index: number, started: boolean, wpm: number }) => void;

	constructor(text: string, charElements: HTMLElement[], onUpdate: (data: { index: number, started: boolean, wpm: number }) => void) {
		this.text = text;
		this.chars = charElements;
		this.onUpdate = onUpdate;
	}

	public handleInput(input: string) {
		if (!this.gameStarted) {
			this.gameStarted = true;
			this.startTime = Date.now();
		}

		if (this.currentIndex < this.text.length) {
			const expected = this.text[this.currentIndex];
			const span = this.chars[this.currentIndex];

			if (input === expected) {
				span.classList.add('correct');
				span.classList.remove('incorrect');
				this.correctChars++;
			} else {
				span.classList.add('incorrect');
				span.classList.remove('correct');
			}

			this.currentIndex++;
			this.emitUpdate();
		}
	}

	public handleBackspace() {
		if (this.currentIndex > 0) {
			this.currentIndex--;
			const span = this.chars[this.currentIndex];
			if (span.classList.contains('correct')) {
				this.correctChars--;
			}
			span.classList.remove('correct', 'incorrect');
			this.emitUpdate();
		}
	}

	public reset() {
		this.currentIndex = 0;
		this.correctChars = 0;
		this.startTime = null;
		this.gameStarted = false;
		this.chars.forEach(span => span.classList.remove('correct', 'incorrect'));
		this.emitUpdate();
	}

	private emitUpdate() {
		this.onUpdate({
			index: this.currentIndex,
			started: this.gameStarted,
			wpm: this.calculateWPM()
		});
	}

	private calculateWPM(): number {
		if (!this.startTime || this.correctChars === 0) return 0;
		
		const now = Date.now();
		const elapsedMinutes = (now - this.startTime) / 1000 / 60;
		
		if (elapsedMinutes < 0.01) return 0; // Avoid division by very small numbers at start
		
		const wpm = (this.correctChars / 5) / elapsedMinutes;
		return Math.round(wpm);
	}

	public getCurrentIndex() { return this.currentIndex; }
	public isStarted() { return this.gameStarted; }
}
