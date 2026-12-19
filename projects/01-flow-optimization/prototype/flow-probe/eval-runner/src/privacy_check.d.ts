import type { PrivacyResult } from "./types.ts";
/**
 * Run the privacy check over `jsonlPath`. Returns violations with line
 * numbers, event type / id, and a truncated sample of the leaked text.
 */
export declare function checkPrivacy(jsonlPath: string): Promise<PrivacyResult>;
//# sourceMappingURL=privacy_check.d.ts.map