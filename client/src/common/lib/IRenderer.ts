/**
 * Handles rendering to the screen.
 * Implementations are platform-dependent.
 */
export interface IRenderer {

    /**
     * Draws a frame to the screen.
     */
    flush(): void;
}