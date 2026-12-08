import { IRenderer } from "../../common/lib/IRenderer";
import { Window } from "./lib/IWindowManager";

/**
 * OS-agnostic service for rendering the game.
 */
export abstract class AbstractAppRenderer implements IRenderer {

    private readonly window: Window;

    public constructor(window: Window) {
        this.window = window;
    }
    
    flush(): void {
        // TODO draw to the window
        throw new Error("Method not implemented.");
    }
}