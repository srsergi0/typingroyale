/**
 * Typing Royale - Single Player Balance Simulator (NEURAL EDITION)
 * Run with: bun scripts/balance-simulation.ts
 */

const CONFIG = {
    STARTING_HEALTH: 15,
    KEY_HEALTH_BONUS: 0.1,
    WORD_HEALTH_BONUS: 1.5,
    TYPO_PENALTY: 2.5,
    MAX_HEALTH: 30,
    ATTACK_PENALTY: 1.5,
};

function simulate(wpm: number, accuracy: number) {
    let health = CONFIG.STARTING_HEALTH;
    let time = 0;
    let totalChars = 0;
    const MAX_TIME = 600;
    
    const charsPerSec = (wpm * 5) / 60;
    const timePerChar = 1 / charsPerSec;

    while (health > 0 && time < MAX_TIME) {
        time += timePerChar;

        // Neural Drain Algorithm
        const healthRatio = health / CONFIG.MAX_HEALTH;
        let drainMultiplier = 1.0 + (wpm / 150);
        
        if (healthRatio < 0.2) drainMultiplier *= 0.7; // Mercy

        // Circle intensity simulation (approximated over time)
        const circleBonus = 1 + (time / MAX_TIME); 
        
        health -= timePerChar * drainMultiplier * circleBonus;

        // Random attacks (simulated frequency)
        if (Math.random() < 0.1 * timePerChar) {
            health -= CONFIG.ATTACK_PENALTY;
        }

        if (health <= 0) break;

        const isCorrect = Math.random() < accuracy;
        totalChars++;
        if (isCorrect) {
            health += CONFIG.KEY_HEALTH_BONUS;
            if (totalChars % 5 === 0) health += CONFIG.WORD_HEALTH_BONUS;
        } else {
            health -= CONFIG.TYPO_PENALTY;
        }
        health = Math.min(CONFIG.MAX_HEALTH, health);
    }

    return { time: Math.round(time), isSustainable: time >= MAX_TIME };
}

console.log("\n🚀 NEURAL BALANCE SIMULATION REPORT");
console.log("====================================");
const wpms = [50, 70, 90, 120];
const accs = [0.95, 0.98, 1.0];

console.log("WPM\tACC%\tSURVIVAL\tSTATUS");
for (const wpm of wpms) {
    for (const acc of accs) {
        const res = simulate(wpm, acc);
        const survival = res.isSustainable ? "INFINITE" : `${res.time}s`;
        const status = res.isSustainable ? "✅ FLOW" : "❌ TERMINATED";
        console.log(`${wpm}\t${acc*100}%\t${survival}\t\t${status}`);
    }
    console.log("------------------------------------");
}
