import { Game } from "../../common/Game";
import { Window } from "../common/lib/IWindowManager";
import { WindowsInputManager } from "./WindowsInputManager";
import { WindowsGameRenderer } from "./WindowsGameRenderer";
import { WindowsWindowManager } from "./WindowsWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new WindowsWindowManager();
const gameWindow: Window = windows.open();
const input = new WindowsInputManager(gameWindow);
const render = new WindowsGameRenderer(gameWindow);
Game.init(input, render);
Game.get().events.stopping.subscribe(() => {
    gameWindow.close();
});
