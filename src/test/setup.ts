import '@testing-library/jest-dom';

// jsdom logs a noisy "Not implemented" message on every canvas.getContext() call.
// Returning null cleanly exercises our canvas fallback paths without cluttering test output.
if (typeof HTMLCanvasElement !== 'undefined') {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        configurable: true,
        writable: true,
        value: () => null,
    });
}
