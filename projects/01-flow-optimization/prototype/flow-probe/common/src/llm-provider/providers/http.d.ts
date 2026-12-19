export interface HttpRequestOptions {
    baseURL: string;
    path: string;
    apiKey?: string;
    body: unknown;
    timeoutMs: number;
    maxRetries: number;
    providerName: string;
    extraHeaders?: Record<string, string>;
}
export declare function postJson<T>(opts: HttpRequestOptions): Promise<T>;
//# sourceMappingURL=http.d.ts.map