export class Event<T> implements IEventSignal<T>, IEventHook<T> {
    private readonly listeners: EventListener<T>[] = [];

    post(payload: T): void {
        this.listeners.forEach(listener => listener(payload));
    }

    subscribe(listener: EventListener<T>): void {
        this.listeners.push(listener);
    }
}

export interface IEventHook<T> {
    subscribe(listener: EventListener<T>): void;
}

export interface IEventSignal<T> {
    post(payload: T): void;
}

export type EventListener<T> = (payload: T) => void;