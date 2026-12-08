import { IGameRenderer } from "../../common/IGameRenderer";
import { IWindowManager } from "./IWindowManager";

/**
 * OS-agnostic service for rendering the game.
 */
export abstract class AbstractAppRenderer implements IGameRenderer {

    private readonly windows: IWindowManager;

    public constructor(windows: IWindowManager) {
        this.windows = windows;
    }

    get width(): number {
        throw new Error("Method not implemented.");
    }

    get height(): number {
        throw new Error("Method not implemented.");
    }
    
    draw(x: number, y: number, color: number): void {
        throw new Error("Method not implemented.");
    }
}