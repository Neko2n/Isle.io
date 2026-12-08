import { Game } from "../../common/Game";
import { Window } from "../common/lib/IWindowManager";
import { LinuxInputManager } from "./LinuxInputManager";
import { LinuxGameRenderer } from "./LinuxGameRenderer";
import { LinuxWindowManager } from "./LinuxWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new LinuxWindowManager();
const gameWindow: Window = windows.open();
const input = new LinuxInputManager(gameWindow);
const render = new LinuxGameRenderer(gameWindow);
Game.init(input, render);
Game.get().events.stopping.subscribe(() => {
    gameWindow.close();
});
