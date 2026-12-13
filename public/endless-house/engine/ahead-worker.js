// Runs the engine off the audio thread and keeps a short stretch of its sound rendered
// ahead of what is heard; ahead.js, on the audio thread, plays that. The engine is the
// processor of worklet.js itself, given the few things of an audio worklet that it uses, so
// both ways of playing share one implementation.
const BLOCK = 128; // as an audio worklet renders
const CHUNK = 8; // blocks per message to the audio thread
// Reports that say where the music is: they reach the page when their sample is played.
const TIMED = new Set(["position", "paused", "ended", "swapped"]);

let Engine;
let processor;
let link;
let target = 0; // frames kept rendered ahead
let rendered = 0;
let played = 0;
let idle = true;
// Reports of the block being rendered, and the frame at which it ends.
let events = null;
let at = 0;
const pool = [];
const left = new Float32Array(BLOCK),
  right = new Float32Array(BLOCK),
  out = [[left, right]];

const port = {
  onmessage: null,
  postMessage(data) {
    if (events && TIMED.has(data.type)) events.push({ at, data });
    else self.postMessage(data);
  },
  close() {},
};
globalThis.AudioWorkletProcessor = class {
  constructor() {
    this.port = port;
  }
};
globalThis.registerProcessor = (_name, processorClass) => {
  Engine = processorClass;
};

function pump() {
  if (!processor || !link) return;
  while (processor.running && rendered - played < target) {
    const samples = pool.pop() ?? new Float32Array(CHUNK * BLOCK * 2);
    let frames = 0;
    events = [];
    for (let block = 0; block < CHUNK && processor.running; block++) {
      at = rendered + frames + BLOCK;
      processor.process([], out);
      for (let i = 0, to = frames * 2; i < BLOCK; i++, to += 2) {
        samples[to] = left[i];
        samples[to + 1] = right[i];
      }
      frames += BLOCK;
    }
    rendered += frames;
    link.postMessage({ type: "audio", samples, frames, events }, [
      samples.buffer,
    ]);
    events = null;
    idle = false;
  }
  if (!processor.running && !idle) {
    idle = true;
    link.postMessage({ type: "idle" });
  }
}

self.onmessage = async ({ data }) => {
  if (data.type === "init") {
    globalThis.sampleRate = data.sampleRate;
    target = data.target;
    link = data.port;
    link.onmessage = (event) => {
      if (event.data.type !== "played") return;
      played = event.data.played;
      for (const samples of event.data.spent)
        if (pool.length < 64) pool.push(samples);
      pump();
    };
    importScripts("worklet.js");
    processor = new Engine();
    link.postMessage({ type: "hello" });
    return;
  }
  await port.onmessage?.({ data });
  pump();
};
