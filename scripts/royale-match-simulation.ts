/**
 * Typing Royale - RESISTANCE METRICS SIMULATOR
 * Run with: bun scripts/royale-match-simulation.ts
 */

const METRICS = {
    STARTING_HEALTH: 15,
    KEY_HEALTH_BONUS: 0.1,
    STREAK_BONUS_MODIFIER: 0.05,
    WORD_HEALTH_BONUS: 2.0,
    TYPO_PENALTY: 3.0,
    MAX_HEALTH: 30,
};

class Player {
    id: string;
    wpm: number;
    accuracy: number;
    health: number = METRICS.STARTING_HEALTH;
    isAlive: boolean = true;
    charsTyped: number = 0;
    streak: number = 0;
    timeDied: number | null = null;
    rank: number = 0;

    constructor(id: string, wpm: number, accuracy: number) {
        this.id = id;
        this.wpm = wpm;
        this.accuracy = accuracy;
    }

    tick(dt: number, totalTime: number, circleBonus: number) {
        if (!this.isAlive) return;

        // Resistance Drain Logic
        const speedDrain = (this.wpm / 80);
        const baseDrain = 0.5;
        const totalDrain = (baseDrain + speedDrain) * circleBonus;
        
        this.health -= dt * totalDrain;

        // Typing logic
        const charsPerSec = (this.wpm * 5) / 60;
        const charsThisTick = charsPerSec * dt;
        
        for (let i = 0; i < charsThisTick; i++) {
            const isCorrect = Math.random() < this.accuracy;
            this.charsTyped++;
            
            if (isCorrect) {
                this.streak++;
                const streakBonus = Math.floor(this.streak / 10) * METRICS.STREAK_BONUS_MODIFIER;
                this.health = Math.min(METRICS.MAX_HEALTH, this.health + METRICS.KEY_HEALTH_BONUS + streakBonus);
                
                if (this.charsTyped % 5 === 0) {
                    this.health = Math.min(METRICS.MAX_HEALTH, this.health + METRICS.WORD_HEALTH_BONUS);
                }
            } else {
                this.streak = 0;
                this.health -= METRICS.TYPO_PENALTY;
            }
        }

        if (this.health <= 0) {
            this.isAlive = false;
            this.timeDied = totalTime;
        }
    }
}

function runSim(playerWpm: number, playerAcc: number) {
    const players: Player[] = [];
    players.push(new Player("YOU", playerWpm, playerAcc));

    for (let i = 1; i <= 99; i++) {
        let wpm, acc;
        const r = Math.random();
        if (r < 0.6) { wpm = 35 + Math.random() * 25; acc = 0.96 + Math.random() * 0.04; } // High Acc / Slow
        else if (r < 0.9) { wpm = 70 + Math.random() * 30; acc = 0.92 + Math.random() * 0.04; } // Med speed / Med Acc
        else { wpm = 100 + Math.random() * 40; acc = 0.95 + Math.random() * 0.05; } // Pro but error prone
        players.push(new Player(`Bot_${i}`, wpm, acc));
    }

    let currentTime = 0;
    const dt = 1.0;
    let aliveCount = 100;

    while (aliveCount > 1 && currentTime < 600) {
        currentTime += dt;
        const circleBonus = 1 + (((100 - aliveCount) / 100) * 1.5); // Up to 2.5x

        for (const p of players) {
            if (p.isAlive) {
                p.tick(dt, currentTime, circleBonus);
                if (!p.isAlive) {
                    p.rank = aliveCount;
                    aliveCount--;
                }
            }
        }
    }

    console.log(`\n📊 RESISTANCE SIMULATION REPORT`);
    console.log(`Your Profile: ${playerWpm} WPM / ${playerAcc*100}% Accuracy`);
    console.log(`Match Result: Rank #${players[0].rank || 1} | Survived ${Math.round(players[0].timeDied || currentTime)}s`);
    console.log("------------------------------------------");

    const sorted = [...players].sort((a,b) => (b.timeDied || 9999) - (a.timeDied || 9999));
    console.log("RANK\tNAME\t\tWPM\tACC%\tDURATION");
    for (let i = 0; i < 10; i++) {
        const p = sorted[i];
        if (!p) break;
        const dur = p.isAlive ? "WINNER" : `${Math.round(p.timeDied || 0)}s`;
        console.log(`#${i+1}\t${p.id.padEnd(12)}\t${Math.round(p.wpm)}\t${Math.round(p.accuracy*100)}%\t${dur}`);
    }
}

// Case A: Slow but PERFECT player (The Resistance Player)
console.log("--- CASE A: THE RESISTANCE (45 WPM / 100% ACC) ---");
runSim(45, 1.0);

// Case B: Fast but ERROR-PRONE player (The Sprinter)
console.log("\n--- CASE B: THE SPRINTER (110 WPM / 95% ACC) ---");
runSim(110, 0.95);
