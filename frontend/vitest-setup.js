import "@testing-library/jest-dom/vitest";
import { Window } from "happy-dom";

// Node's own localStorage global hides happy-dom's, and is undefined without --localstorage-file
Object.defineProperty(globalThis, "localStorage", { value: new Window().localStorage, configurable: true });
