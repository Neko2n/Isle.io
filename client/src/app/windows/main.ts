import { Game } from "../../common/Game";
import { WindowsInputManager } from "./WindowsInputManager";
import { WindowsGameRenderer } from "./WindowsGameRenderer";
import { WindowsWindowManager } from "./WindowsWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new WindowsWindowManager();
const input = new WindowsInputManager(windows);
const render = new WindowsGameRenderer(windows);
Game.init(input, render);
