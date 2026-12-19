"use strict";
// flowprobe-schema — Ajv-backed validator for the 14-event manifest.
// Uses ajv 2020-12 dialect (ajv/dist/2020). Does NOT depend on ajv-formats.
// Formats `date-time`, `uuid`, and `uri` are registered manually via regex
// because the offline install does not include ajv-formats and the schema uses
// `format: "date-time"` and `format: "uri"` in a small number of places.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validator = void 0;
exports.registerCustomFormats = registerCustomFormats;
exports.validateManifest = validateManifest;
const node_fs_1 = require("node:fs");
const node_url_1 = require("node:url");
const node_path_1 = require("node:path");
const _2020_js_1 = __importDefault(require("ajv/dist/2020.js"));
const ISO_8601_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const URI_GENERIC = /^[a-zA-Z][a-zA-Z0-9+\-.]*:[^\s]*$/;
function registerCustomFormats(ajv) {
    ajv.addFormat("date-time", ISO_8601_DATETIME);
    ajv.addFormat("uuid", UUID_V4);
    ajv.addFormat("uri", URI_GENERIC);
}
function loadSchema() {
    const here = (0, node_path_1.dirname)((0, node_url_1.fileURLToPath)(import.meta.url));
    const schemaPath = (0, node_path_1.resolve)(here, "..", "flowprobe.schema.json");
    const raw = (0, node_fs_1.readFileSync)(schemaPath, "utf8");
    return JSON.parse(raw);
}
const schemaJson = loadSchema();
const ajv = new _2020_js_1.default({
    allErrors: true,
    strict: false,
    allowUnionTypes: true,
});
registerCustomFormats(ajv);
exports.validator = ajv.compile(schemaJson);
function validateManifest(data) {
    if ((0, exports.validator)(data)) {
        return { valid: true, data: data };
    }
    return {
        valid: false,
        errors: (exports.validator.errors ?? []),
    };
}
//# sourceMappingURL=validator.js.map