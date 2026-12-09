/**
 * Compatibility shim for pre-release Node 27 alpha builds where http.IncomingMessage.headers
 * uses a null prototype (missing .hasOwnProperty), causing Next.js 16 internal header
 * and HMR WebSocket upgrade checks to throw TypeError.
 */
const http = require("node:http");

const originalEmit = http.Server.prototype.emit;
http.Server.prototype.emit = function patchedEmit(event, ...args) {
  if (
    (event === "request" || event === "upgrade") &&
    args[0] &&
    args[0].headers
  ) {
    const headers = args[0].headers;
    if (typeof headers.hasOwnProperty !== "function") {
      Object.setPrototypeOf(headers, Object.prototype);
    }
  }
  return originalEmit.apply(this, [event, ...args]);
};
