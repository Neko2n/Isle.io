import { IInputManager } from "../../common/IInputManager";
import { IWindowManager } from "./IWindowManager";

/**
 * OS-agnostic service for handling the user's inputs.
 */
export abstract class AbstractAppInputManager implements IInputManager {

    private readonly windows: IWindowManager;

    public constructor(windows: IWindowManager) {
        this.windows = windows;
    }
}