import { IInputManager } from "./IInputManager";
import { IGameRenderer } from "./IGameRenderer";
import { Texture } from "./lib/Texture";

/**
 * Singleton class representing the game.
 */
export class Game {

    /**
     * Returns the active game instance.
     */
    public static get: () => Game = () => {
        throw new Error("Game not initialized");
    };

    /**
     * Initializes the game instance.
     * @param input The input system to use
     * @param render The rendering system to use
     */
    public static init(input: IInputManager, render: IGameRenderer) {
        const game: Game = new Game(input, render);
        Game.get = () => game;
        game.start();
    }

    public readonly input: IInputManager;
    public readonly renderer: IGameRenderer;

    private constructor(input: IInputManager, render: IGameRenderer) {
        this.input = input;
        this.renderer = render;
    }

    /**
     * Runs when the game is first initialized.
     */
    private start(): void {
        // TODO hook up render loop
        // TODO hook up tick loop
    }

    /**
     * Renders the game.
     * Called every frame update.
     */
    private render(): void {
        const texture: Texture = new Texture(this.renderer.width, this.renderer.height);
        // TODO build texture
        for (let x = 0; x < texture.width; x++) {
            for (let y = 0; y < texture.height; y++) {
                const texelColor: number = texture.get(x, y);
                this.renderer.draw(x, y, texelColor);
            }
        }
    }

    /**
     * Updates the game.
     * Called at a fixed rate per second.
     */
    private tick(): void { }
}