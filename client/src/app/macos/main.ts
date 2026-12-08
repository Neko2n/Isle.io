import { Game } from "../../common/Game";
import { Window } from "../common/lib/IWindowManager";
import { MacOSInputManager } from "./MacOSInputManager";
import { MacOSGameRenderer } from "./MacOSGameRenderer";
import { MacOSWindowManager } from "./MacOSWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new MacOSWindowManager();
const gameWindow: Window = windows.open();
const input = new MacOSInputManager(gameWindow);
const render = new MacOSGameRenderer(gameWindow);
Game.init(input, render);
Game.get().events.stopping.subscribe(() => {
    gameWindow.close();
});
