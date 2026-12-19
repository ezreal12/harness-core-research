import { type Server } from "node:http";
import type { ResponseItem } from "./types.ts";
export interface ServerOptions {
    port?: number;
    host?: string;
    seed?: number;
    queue?: ResponseItem[];
    deterministic?: boolean;
    prefillPerTokMs?: number;
    decodePerTokMs?: number;
    jitterMs?: number;
}
export interface ServerHandle {
    port: number;
    host: string;
    url: string;
    server: Server;
    close(): Promise<void>;
    reset(seed?: number, queue?: ResponseItem[]): void;
}
/**
 * Start the mock LLM HTTP server. Resolves once the socket is bound and
 * listening, so the caller can immediately issue requests.
 */
export declare function startServer(opts?: ServerOptions): Promise<ServerHandle>;
//# sourceMappingURL=server.d.ts.map