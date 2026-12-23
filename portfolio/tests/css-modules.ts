import Module from "node:module";

/** Import this first, so a test can render a component with a CSS module: each class keeps its written name. */
const loaders = (Module as unknown as { _extensions: Record<string, (module: { exports: unknown }) => void> })._extensions;
loaders[".css"] = (module) => {
  module.exports = { __esModule: true, default: new Proxy({}, { get: (_, name) => name }) };
};
