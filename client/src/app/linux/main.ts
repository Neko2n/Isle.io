import { Game } from "../../common/Game";
import { LinuxInputManager } from "./LinuxInputManager";
import { LinuxGameRenderer } from "./LinuxGameRenderer";
import { LinuxWindowManager } from "./LinuxWindowManager";

/**
 * Entry point of the app executable.
 */
const windows = new LinuxWindowManager();
const input = new LinuxInputManager(windows);
const render = new LinuxGameRenderer(windows);
Game.init(input, render);
