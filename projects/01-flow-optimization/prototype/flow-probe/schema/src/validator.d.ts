import Ajv2020, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import type { Manifest } from "./types.js";
export type AjvError = ErrorObject;
export type ValidationResult = {
    valid: true;
    data: Manifest;
} | {
    valid: false;
    errors: AjvError[];
};
export declare function registerCustomFormats(ajv: Pick<Ajv2020, "addFormat">): void;
export declare const validator: ValidateFunction<Manifest>;
export declare function validateManifest(data: unknown): ValidationResult;
//# sourceMappingURL=validator.d.ts.map