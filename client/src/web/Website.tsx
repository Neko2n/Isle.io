import { StrictMode, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { WebInputManager } from "./WebInputManager";
import { Game } from "../common/Game";
import { WebGameRenderer } from "./WebGameRenderer";
import { SharedConstants } from "../common/SharedConstants";

/**
 * The page displayed in the browser.
 * Contains the canvas where the game is drawn.
 */
export function Website() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        Game.init(new WebInputManager(), new WebGameRenderer());
    }, []);

    return (
        <main>
            <h1>{SharedConstants.GAME_TITLE}</h1>
            <canvas ref={canvasRef} id="game" />
        </main>
    );
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Website />
    </StrictMode>,
);