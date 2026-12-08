import { IGameRenderer } from "../common/IGameRenderer";

export class WebGameRenderer implements IGameRenderer {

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