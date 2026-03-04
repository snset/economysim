import { useEffect } from 'react';
import { useEconomyStore } from '../store/useEconomyStore';

export function useGameLoop() {
    const gameSpeed = useEconomyStore((s) => s.gameSpeed);
    const tick = useEconomyStore((s) => s.tick);

    useEffect(() => {
        if (gameSpeed === 0) return;

        // Base interval for 1 hour of game time
        let baseMs = 500; // 1x = 500ms
        if (gameSpeed === 2) baseMs = 250; // 2x = 250ms
        if (gameSpeed === 3) baseMs = 125; // 3x = 125ms

        const intervalId = setInterval(() => {
            tick();
        }, baseMs);

        return () => clearInterval(intervalId);
    }, [gameSpeed, tick]);
}
