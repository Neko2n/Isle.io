import { IRenderer } from "../common/lib/IRenderer";

/**
 * The web implementation of the game's renderer.
 * Draws the game to an HTML canvas element.
 */
export class WebGameRenderer implements IRenderer {

    private readonly ctx: CanvasRenderingContext2D;
    private readonly canvas: HTMLCanvasElement;

    public constructor(canvas: HTMLCanvasElement) {
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("2D canvas context not supported");
        this.ctx = ctx;
        this.canvas = canvas;
    }

    public flush(): void {
        const image: ImageData = this.ctx.createImageData(this.canvas.width, this.canvas.height);
        this.ctx.putImageData(image, 0, 0);
    }
}