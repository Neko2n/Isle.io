import { IWindowManager, Window } from "../common/IWindowManager";

export class WindowsWindowManager implements IWindowManager {
    open(): Window {
        throw new Error("Method not implemented.");
    }
    close(window: Window): void {
        throw new Error("Method not implemented.");
    }
}
