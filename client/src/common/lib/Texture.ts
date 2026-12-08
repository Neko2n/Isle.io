/**
 * Data type representing a drawn texture.
 */
export class Texture {

    public readonly width: number;
    public readonly height: number;
    private readonly texels: Uint32Array;

    public constructor(width: number, height: number) {
        if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
            throw new RangeError(`Invalid texture size ${width}x${height}`);
        }
        this.width = width;
        this.height = height;
        this.texels = new Uint32Array(this.width * this.height);
    }

    private index(x: number, y: number): number {
        if (!Number.isInteger(x) || !Number.isInteger(y) ||
            x < 0 || y < 0 || x >= this.width || y >= this.height) {
            throw new RangeError(`Texel (${x}, ${y}) out of bounds`);
        }
        return y * this.width + x;
    }

    /**
     * Reads the color of the given texel in the texture.
     * @param x The x coordinate of the texel in the texture
     * @param y The y coordinate of the texel in the texture
     * @return The color of the texel
     */
    public get(x: number, y: number): number {
        return this.texels[this.index(x, y)];
    }

    /**
     * Sets the color of the given texel in the texture.
     * @param x The x coordinate of the texel in the texture
     * @param y The y coordinate of the texel in the texture
     * @param color The color to set the texel to
     */
    public set(x: number, y: number, color: number): void {
        this.texels[this.index(x, y)] = color;
    }

    /**
     * Read-only view of the texture's texel buffer.
     */
    public get data(): Readonly<Uint32Array> {
        return this.texels;
    }
}
