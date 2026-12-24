/**
 * Engineering notes. Every fact and number here comes from the resume
 * or from copy already on this site. No new benchmarks.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] };

export type Note = {
  slug: string;
  title: string;
  /** Work period from the resume, not a publication date. */
  period: string;
  tags: string[];
  summary: string;
  /** Project name on the homepage this note belongs to, if any. */
  project?: string;
  link?: { label: string; href: string };
  body: Block[];
};

export const LORE_RFC =
  "https://lore.kernel.org/io-uring/20260914092049.130079-1-uzairbeg11@gmail.com/T/";

export const writing: Note[] = [
  {
    slug: "io-uring-fixed-file-regression",
    title: "Why a first fill in Linux io_uring always misses the node cache",
    period: "Aug – Oct 2026",
    tags: ["C", "Linux", "io_uring"],
    summary:
      "An 11.6% fixed-file install regression, a correction the reporter accepted in writing, and a three-patch RFC.",
    project: "Linux io_uring",
    link: { label: "RFC on lore", href: LORE_RFC },
    body: [
      {
        type: "p",
        text: "The investigation started from an **11.6%** `io_uring` fixed-file install regression. The easy reading was that the node cache had stopped doing its job, and that the regression was about how nodes were reused.",
      },
      {
        type: "p",
        text: "That reading does not hold up against the source. The question is not only how big the cache is. It is when the cache gets anything in it.",
      },
      { type: "h", text: "the cache is only populated on free" },
      {
        type: "p",
        text: "The node cache holds **128** entries. A fixed-file table can have **4,096** slots. A node goes back into that cache when it is freed, not when it is allocated.",
      },
      {
        type: "p",
        text: "A first fill into a sparse table frees nothing. There is no earlier occupant to release, so nothing is returned to the cache, so the cache has nothing to hand back. Every allocation on that first fill misses.",
      },
      {
        type: "p",
        text: "That is the whole claim: a first table fill always misses a 128-entry node cache at 4,096 slots. The cache was not emptied by the regression. On a first fill it was never filled.",
      },
      {
        type: "p",
        text: "A refill is a different case, because frees from what was already in the table can populate the cache. Treating the first fill and the refill as the same case hides the miss. I sent that correction, and the reporter accepted it in writing.",
      },
      { type: "h", text: "the three-patch series" },
      {
        type: "p",
        text: "The follow-up was a three-patch series. I wrote it and boot-tested it, and it was posted as a public RFC on lore:",
      },
      {
        type: "ul",
        items: [
          "a dedicated `io_rsrc_node` slab cache",
          "bulk refill",
          "sized prefill",
        ],
      },
      {
        type: "p",
        text: "In the reporter's bare-metal runs, the series cut install cost **9.8%** on first fill and **18.8%** on refill.",
      },
      {
        type: "p",
        text: "The useful part was not the percentage. It was separating \"the cache missed\" from \"the cache was supposed to hit.\" A first fill of a sparse table cannot hit a cache that is only populated on free.",
      },
    ],
  },
  {
    slug: "kalshi-market-maker-hot-path",
    title: "Designing a lock-free C++ hot path from raw sockets up",
    period: "Nov 2026 – Present",
    tags: ["C++", "Linux", "low latency"],
    summary:
      "Venue adapters, swappable strategies, and shared risk, with a hot path built around no locks, allocation, or disk I/O.",
    project: "Kalshi Market Maker",
    body: [
      {
        type: "p",
        text: "I am building a market-making engine for Kalshi in C++ on Linux, from raw sockets up. Starting that low means the pieces most engines get from a library are mine to write and mine to account for: an `epoll` event loop, OpenSSL TLS, RFC 6455 WebSockets, and a hand-written SBE decoder.",
      },
      {
        type: "p",
        text: "The SBE decoder is the part I trust least until it is checked, so it is checked against JSON. If the binary parse disagrees with the JSON view of the same message, that is a bug I can see, rather than a silent mismatch.",
      },
      { type: "h", text: "three parts" },
      {
        type: "p",
        text: "The engine is split into venue adapters, swappable strategies, and shared risk.",
      },
      {
        type: "ul",
        items: [
          "**Venue adapters** own the wire: the sockets, TLS, WebSocket framing, and decoding for a venue.",
          "**Swappable strategies** decide what to quote. Because the strategy is separate, changing it does not mean rewriting the connection underneath it.",
          "**Shared risk** sits apart from any one strategy, so a strategy change does not get its own copy of the limits.",
        ],
      },
      {
        type: "p",
        text: "The split is what lets each piece be reasoned about on its own. The adapter can be checked against the protocol, the strategy can be swapped, and risk stays in one place.",
      },
      { type: "h", text: "what stays off the hot path" },
      {
        type: "p",
        text: "The latency target is microsecond-level p99. That is a target, not a measured result, and I am not reporting a latency number here. The hot path is designed around no locks, no allocation, and no disk I/O.",
      },
      {
        type: "ul",
        items: [
          "**Fixed-point prices.** Prices are fixed-point.",
          "**A lock-free SPSC queue to a background recorder.** Records leave the hot path through a lock-free single-producer, single-consumer queue to a background recorder, so the hot path does not do the disk I/O itself.",
          "**Per-stage timestamps.** Each stage is timestamped, so time can be attributed to a stage instead of guessed from the total.",
        ],
      },
      {
        type: "p",
        text: "No locks means the hot path does not wait on another thread to finish with shared state. No allocation means it does not stop for the heap. No disk I/O means it does not stop for storage. Each of those is a source of tail latency, which is why the p99 target is what the design is organized around.",
      },
      {
        type: "p",
        text: "The engine is still in progress. The split into adapters, strategies, and shared risk, and keeping locks, allocation, and disk I/O off the hot path, is how it is set up to be measured against that microsecond-level p99 target.",
      },
    ],
  },
  {
    slug: "jetson-orin-vision-bottleneck",
    title: "When slow GPU inference is actually JPEG decoding",
    period: "Jan – May 2026",
    tags: ["Jetson AGX Orin", "TensorRT", "NVJPEG"],
    summary:
      "Profiling ResNet50 on an NVIDIA Jetson AGX Orin traced slow vision inference to image loading, not the model.",
    body: [
      {
        type: "p",
        text: "At Ohio State's ICICLE NSF AI Institute, I profiled ResNet50 on an NVIDIA Jetson AGX Orin. The vision inference was slow, and slow inference makes the model look like the obvious suspect. If the GPU is the thing running the network, the network is where you look first.",
      },
      {
        type: "p",
        text: "It was not the model.",
      },
      { type: "h", text: "where the time went" },
      {
        type: "p",
        text: "Profiling traced the slowdown to image loading, not the model. The breakdown was specific: preprocessing took up to **64%** of run time, and JPEG decoding took up to **87%** of preprocessing.",
      },
      {
        type: "p",
        text: "Read together, those two numbers say most of the run could be spent getting pixels ready, and most of that preprocessing time was spent decoding JPEGs. The model was waiting on its input. Tuning the model, or the GPU kernels behind it, would have been aimed at the wrong stage.",
      },
      {
        type: "p",
        text: "That is the reason to profile the stages before changing anything. A slow end-to-end number does not tell you which stage owns it, and the stage that owns it here was the one in front of the model.",
      },
      { type: "h", text: "what changed" },
      {
        type: "p",
        text: "The comparison was the best CPU-decoding design. Against that, ResNet50 throughput rose **30%**, from **383 to 498 images/s**, at 2560x1440.",
      },
      {
        type: "p",
        text: "That came from two changes together:",
      },
      {
        type: "ul",
        items: [
          "running **3** INT8 TensorRT pipelines in parallel on the GPU",
          "splitting JPEG decoding between the CPU and NVJPEG hardware",
        ],
      },
      {
        type: "p",
        text: "Decode was no longer only a CPU step in front of the model. Part of the JPEG work that had been dominating preprocessing moved to NVJPEG, and the rest stayed on the CPU. On the inference side, 3 INT8 TensorRT pipelines ran in parallel on the GPU instead of the work going through a single path.",
      },
      {
        type: "p",
        text: "The 30% is measured against the best CPU-decoding design, at that resolution, for ResNet50. It is not a claim about other models or other input sizes.",
      },
      { type: "h", text: "the narrow lesson" },
      {
        type: "p",
        text: "If vision inference is slow, profile the stages before tuning the model. On this Orin setup, the bottleneck was image loading, and inside that, JPEG decoding. Once that was clear, the fix was about feeding the GPU, not about changing the network.",
      },
    ],
  },
];

export function getNote(slug: string) {
  return writing.find((n) => n.slug === slug);
}
