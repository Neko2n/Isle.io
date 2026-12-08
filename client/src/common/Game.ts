import { IInputManager } from "./lib/IInputManager";
import { IRenderer } from "./lib/IRenderer";
import { Event, IEventHook } from "./lib/Event";
import { TICK_INTERVAL, TICKS_PER_MILLISECOND, TICKS_PER_SECOND } from "./SharedConstants";

const requestFrame: (cb: (now: number) => void) => void =
    typeof requestAnimationFrame === "function"
        ? (cb) => requestAnimationFrame(cb)
        : (cb) => setTimeout(() => cb(performance.now()), 1000 / 60);

/**
 * The maximum number of ticks to "catch up" on after the tick loop resumes from being paused.
 */
const MAX_MS_CATCHUP: number = TICKS_PER_MILLISECOND * 10;

type GameEvents = {
    readonly render: IEventHook<RenderEventPayload>,
    readonly tick: IPhasedEventHook<void>,
    readonly stopping: IEventHook<void>
}

type RenderEventPayload = {
    readonly deltaTime: number
}

/**
 * Singleton class representing the game.
 */
export class Game {

    private static readonly NONE: () => Game = () => {
        throw new Error("Game not initialized");
    };

    /**
     * Returns the active game instance.
     */
    public static get: () => Game = Game.NONE;

    /**
     * Initializes the game instance.
     * @param input The input system to use
     * @param render The rendering system to use
     * @throws If the game is already initialized
     */
    public static init(input: IInputManager, render: IRenderer) {
        if (Game.get != Game.NONE) {
            throw new Error("Game already active");
        }
        const game: Game = new Game(input, render);
        Game.get = () => game;
        game.start();
    }

    /**
     * Disposes the active game instance.
     * @throws If there is no active game
     */
    public static dispose() {
        const game: Game = Game.get();
        game.stop();
        Game.get = Game.NONE;
    }

    public readonly input: IInputManager;
    public readonly renderer: IRenderer;

    private readonly tickEvent: PhasedEvent<void> = new PhasedEvent();
    private readonly renderEvent: Event<RenderEventPayload> = new Event();
    private readonly stoppingEvent: Event<void> = new Event();
    public readonly events: GameEvents = {
        tick: this.tickEvent,
        render: this.renderEvent,
        stopping: this.stoppingEvent
    };

    private running: boolean = false;
    private lastFrameTime: number = 0;
    private tickTimer?: ReturnType<typeof setInterval>;
    private lastTickTime: number = 0;
    private tickAccumulator: number = 0;

    private constructor(input: IInputManager, renderer: IRenderer) {
        this.input = input;
        this.renderer = renderer;
    }

    /**
     * Runs when the game is first initialized.
     */
    private start(): void {
        this.running = true;

        // Hook up the render loop
        this.lastFrameTime = performance.now();
        const frame = (frameTime: number) => {
            if (!this.running) return;
            const delta = frameTime - this.lastFrameTime;
            this.lastFrameTime = frameTime;
            this.render(delta / 1000);
            requestFrame(frame);
        };
        requestFrame(frame);

        // Hook up the tick loop
        this.lastTickTime = performance.now();
        this.tickTimer = setInterval(() => {
            const now = performance.now();
            this.tickAccumulator += Math.min(now - this.lastTickTime, MAX_MS_CATCHUP);
            this.lastTickTime = now;
            while (this.tickAccumulator >= TICK_INTERVAL) {
                this.tick();
                this.tickAccumulator -= TICK_INTERVAL;
            }
        }, TICK_INTERVAL);
    }

    /**
     * Runs when the game is disposed of.
     */
    private stop(): void {
        this.stoppingEvent.post();
        this.running = false;
        clearInterval(this.tickTimer);
        this.tickTimer = undefined;
    }

    /**
     * Renders the game.
     * Called every frame update.
     */
    private render(deltaTime: number): void {
        this.renderer.flush();
        this.renderEvent.post({
            deltaTime: deltaTime
        });
    }

    /**
     * Updates the game.
     * Called at a fixed rate per second.
     */
    private tick(): void {
        this.tickEvent.pre.post();
        this.tickEvent.post.post();
    }
}

class PhasedEvent<T> implements IPhasedEventHook<T> {
    public readonly pre: Event<T> = new Event();
    public readonly post: Event<T> = new Event();
}

interface IPhasedEventHook<T> {
    readonly pre: Event<T>;
    readonly post: Event<T>;
}