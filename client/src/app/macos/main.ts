import { Game } from "../../common/Game";
import { MacOSInputManager } from "./MacOSInputManager";
import { MacOSGameRenderer } from "./MacOSGameRenderer";
import { MacOSWindowManager } from "./MacOSWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new MacOSWindowManager();
const input = new MacOSInputManager(windows);
const render = new MacOSGameRenderer(windows);
Game.init(input, render);
