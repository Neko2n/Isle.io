import { StrictMode, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { WebInputManager } from "./WebInputManager";
import { Game } from "../common/Game";
import { WebGameRenderer } from "./WebGameRenderer";
import { GAME_TITLE } from "../common/SharedConstants";

/**
 * The page displayed in the browser.
 * Contains the canvas where the game is drawn.
 */
export function Website() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
            if (!canvas) return;
        const renderer = new WebGameRenderer(canvas);
        Game.init(new WebInputManager(), renderer);
        return () => Game.dispose();
    }, []);

    return (
        <main>
            <h1>{GAME_TITLE}</h1>
            <canvas ref={canvasRef} id="game" width={320} height={240} />
        </main>
    );
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Website />
    </StrictMode>,
);