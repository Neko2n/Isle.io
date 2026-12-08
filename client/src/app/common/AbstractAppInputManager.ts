import { IInputManager } from "../../common/lib/IInputManager";
import { Window } from "./lib/IWindowManager";

/**
 * OS-agnostic service for handling the user's inputs.
 */
export abstract class AbstractAppInputManager implements IInputManager {

    private readonly window: Window;

    public constructor(window: Window) {
        this.window = window;
    }
}