import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/**
 * MSW Server Instance for Node.js test environment
 * Per TESTING.md §5: msw for intercepting native fetch calls
 */

export const server = setupServer(...handlers);
