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
 * OS-agnostic data type representing a "window".
 */
export class Window {
    
}