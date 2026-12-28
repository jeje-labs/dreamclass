import { CanvasElement } from '@napi-rs/canvas';
globalThis.OffscreenCanvas = CanvasElement;
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
