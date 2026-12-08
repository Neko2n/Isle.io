import { Texture } from "./lib/Texture";

/**
 * Handles rendering the game to the screen.
 * Implementations are platform-dependent.
 */
export interface IGameRenderer {

    /**
     * @returns The width of the screen to draw to, in texels.
     */
    get width(): number;

    /**
     * @returns The height of the screen to draw to, in texels.
     */
    get height(): number;

    /**
     * Sets the given screen texel to the given color.
     * @param x The x coordinate of the texel on the screen
     * @param y The y coordinate of the texel on the screen
     * @param color The color to set the texel to
     */
    draw(x: number, y: number, color: number): void;
}