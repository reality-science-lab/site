// Plays what the engine rendered ahead of time in a worker (ahead-worker.js). The audio
// thread only copies samples here, so loading the next song, which stops the engine for
// several milliseconds, is not heard: the worker catches up while this queue plays on.
// The engine's reports on where the music is (position, swapped, …) travel with the audio
// and go to the page when their sample is played, as they do when the engine runs here.
const REPORT = 8; // blocks between reports to the worker

class AheadProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    // Frames that must wait in the queue before sound starts, and again after it ran dry.
    this.prime = options.processorOptions?.prime ?? 8192;
    this.queue = [];
    this.offset = 0; // frames played of the first chunk
    this.buffered = 0;
    this.played = 0;
    this.primed = false;
    // False once the engine has stopped rendering: the queue then plays to its end.
    this.open = false;
    this.events = [];
    this.spent = [];
    this.gaps = 0;
    this.tick = 0;
    this.disposed = false;
    this.worker = null;
    this.port.onmessage = ({ data }) => {
      if (data.type === "link") {
        this.worker = data.port;
        this.worker.onmessage = (event) => this.receive(event.data);
      } else if (data.type === "dispose") {
        this.disposed = true;
        this.worker?.close();
        this.worker = null;
        this.queue = [];
      }
    };
  }
  receive(data) {
    if (data.type === "hello") this.port.postMessage({ type: "linked" });
    else if (data.type === "audio") {
      this.open = true;
      this.queue.push(data);
      this.buffered += data.frames;
      for (const event of data.events) this.events.push(event);
    } else if (data.type === "idle") this.open = false;
  }
  process(_inputs, outputs) {
    const out = outputs[0],
      frames = out[0].length;
    if (!this.primed && this.buffered >= this.prime) this.primed = true;
    if ((this.primed || !this.open) && this.buffered > 0) {
      let done = 0;
      while (done < frames && this.queue.length) {
        const chunk = this.queue[0],
          samples = chunk.samples,
          count = Math.min(chunk.frames - this.offset, frames - done);
        for (let i = 0, at = this.offset * 2; i < count; i++, at += 2) {
          out[0][done + i] = samples[at];
          if (out[1]) out[1][done + i] = samples[at + 1];
        }
        done += count;
        this.offset += count;
        if (this.offset >= chunk.frames) {
          this.spent.push(samples);
          this.queue.shift();
          this.offset = 0;
        }
      }
      this.played += done;
      this.buffered -= done;
      if (done < frames) {
        // The worker did not keep up: wait until the queue has filled again.
        this.primed = false;
        if (this.open)
          this.port.postMessage({ type: "underrun", count: ++this.gaps });
      }
    }
    while (this.events.length && this.events[0].at <= this.played)
      this.port.postMessage(this.events.shift().data);
    if (++this.tick % REPORT === 0 && this.worker) {
      const spent = this.spent;
      this.spent = [];
      this.worker.postMessage(
        { type: "played", played: this.played, spent },
        spent.map((samples) => samples.buffer),
      );
    }
    return !this.disposed;
  }
}
registerProcessor("music-ahead", AheadProcessor);
