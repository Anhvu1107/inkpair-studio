import { benchmark } from "../shared/testing/load.mjs";
import { createApi } from "../src/server.ts";
import * as domain from "../src/domain.ts";

const resource = "/api/palettes";
const command = (version) => ({
  type: version % 2 ? "remove" : "save",
  pair: { fg: "#000000", bg: "#ffffff" },
});
await benchmark(import.meta.url, createApi, domain, resource, command);
