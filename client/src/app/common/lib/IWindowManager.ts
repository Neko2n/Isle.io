/**
 * OS-agnostic service for creating and displaying windows.
 */
export interface IWindowManager {
    
    /**
     * Opens a new window
     * @returns The newly opened window
     */
    open(): Window;
    
    /**
     * Closes a window
     * @param window The window to close
     */
    close(window: Window): void;
}

/**
 * Data type representing a "window".
 */
export class Window {

    public readonly manager: IWindowManager;

    public constructor(manager: IWindowManager) {
        this.manager = manager;
    }
    
    /**
     * Closes the window
     */
    public close(): void {
        this.manager.close(this);
    }
}