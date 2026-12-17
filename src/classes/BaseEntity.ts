import { HeroHeroError } from "../Errors";
import type { RequestHandler } from "../RequestHandler";

/**
 * Formats `priceCents` and `currency` (e.g. `17900` + `"CZK"` -> `"179 CZK"`,
 * `17950` + `"CZK"` -> `"179.50 CZK"`).
 */
export function FormatPriceCZK(priceCents: number, currency = "CZK"): string {
    const whole = Math.trunc(priceCents / 100);
    const rem = Math.abs(priceCents % 100);
    const amount = rem === 0 ? String(whole) : `${whole}.${String(rem).padStart(2, "0")}`;
    return `${amount} ${currency}`;
}

/**
 * Base class for HeroHero API domain models. Stores an optional non-enumerable
 * RequestHandler in a JS private field so instances can invoke API methods
 * directly without polluting JSON serialization.
 */
export class HeroHeroEntity {
    #handler?: RequestHandler;

    AttachHandler(handler?: RequestHandler): this {
        if (handler) this.#handler = handler;
        return this;
    }

    protected GetHandler(): RequestHandler | undefined {
        return this.#handler;
    }

    protected RequireHandler(): RequestHandler {
        if (!this.#handler) {
            throw new HeroHeroError(
                `${this.constructor.name} instance is not attached to a HeroHeroClient / RequestHandler.`,
            );
        }
        return this.#handler;
    }
}
