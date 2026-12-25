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
      "An 11.6% fixed-file install regression, four hypotheses ruled out on bare metal, and a three-patch RFC that was discussed on-list and not merged.",
    project: "Linux io_uring",
    link: { label: "RFC on lore", href: LORE_RFC },
    body: [
      {
        type: "p",
        text: "I started from a regression report on `io-uring@vger.kernel.org` and ended with a three-patch `[RFC PATCH 0/3]` series, backed by bare-metal numbers on both the wins and the losses. This note covers what I found in the source, what I ruled out, what I built, and the tradeoff the series raised.",
      },
      { type: "h", text: "the problem and the root cause" },
      {
        type: "p",
        text: "Commit `7029acd8a950` removed a per-ring list of `io_rsrc_node` objects to fix a locking bottleneck. The side effect was that every fixed-file install now allocates its own node, which added about **11.6%** per-install overhead on 4,096-slot sparse `MSG_RING`/`SEND_FD` fills.",
      },
      {
        type: "p",
        text: "Reading `rsrc.c`, `filetable.c`, `alloc_cache.c` and `msg_ring.c` showed why the per-ring node cache could not absorb that cost:",
      },
      {
        type: "ul",
        items: [
          "`ctx->node_cache` starts empty (`io_alloc_cache_init()` sets `nr_cached = 0`) and only fills when nodes are freed (`io_alloc_cache_put()`).",
          "A first fill into a sparse table frees nothing, because `io_reset_rsrc_node()` returns early on a `NULL` slot. Every install in a first fill misses the cache by construction.",
          "The cache is capped at **128** entries (`IO_ALLOC_CACHE_MAX`), so warming it cannot cover a 4,096-slot fill. The fix had to target the per-install allocation itself.",
        ],
      },
      { type: "h", text: "what didn't explain it" },
      {
        type: "p",
        text: "Before changing the allocation path, I worked through the candidate causes one at a time, each checked with bare-metal measurements:",
      },
      {
        type: "ul",
        items: [
          "**Slab merging.** SLUB merged the new dedicated cache into the generic 32-byte cache. Booting with `slab_nomerge` landed within noise. Ruled out.",
          "**Size-class lookup.** The object's size rounds to 32 bytes either way, the same bucket as `kmalloc-32`. Ruled out.",
          "**Allocator call overhead.** Bulk refill cut allocator entries by about 32x, from 73,985 single allocations to 2,313 full 32-object `kmem_cache_alloc_bulk()` calls, and timing moved **+0.007%**. Ruled out.",
          "**Fresh slab pages.** Priming the slab so the timed fill made zero `allocate_slab()` calls moved timing **+0.9%**. Ruled out.",
        ],
      },
      {
        type: "p",
        text: "**A mistake I caught.** The first version of the dedicated-cache patch regressed about **8.5%**. I had copied `SLAB_ACCOUNT` from `req_cachep` for consistency, which silently added per-allocation memcg accounting that plain `kmalloc(GFP_KERNEL)` never did. Isolating that single variable and removing the flag recovered the loss. Every flag needs its own justification.",
      },
      {
        type: "p",
        text: "That narrowed the bottleneck to the per-object work inside SLUB's allocation path itself. The only way to take it off the install path is to not allocate there.",
      },
      { type: "h", text: "the three-patch RFC" },
      {
        type: "ul",
        items: [
          "**1/3: dedicated kmem_cache.** Adds an optional `struct kmem_cache *slab` to `struct io_alloc_cache` and a dedicated `io_rsrc_node_cachep`, without `SLAB_ACCOUNT`. The pointer is `NULL` by default, so every other cache user is unchanged. It exists so the next patches can bulk-allocate.",
          "**2/3: bulk refill on miss.** Refills the node cache in batches with `kmem_cache_alloc_bulk()`, handling partial returns and KASAN poisoning of stashed objects.",
          "**3/3: bounded prefill.** When a fixed-file table is registered empty (`!fds`), grows `ctx->node_cache` to `min(nr_args, 4096)` and bulk-fills it up front, best-effort. The cap is 4,096 nodes, 160 KiB including the pointer array. Non-sparse registrations are untouched, and an allocation failure leaves the cache valid.",
        ],
      },
      { type: "h", text: "results and tradeoffs" },
      {
        type: "ul",
        items: [
          "**4,096-slot first fill:** **119.4 -> 107.7 ns/install**, **-9.8%**.",
          "**Steady-state 4,096-file remove/refill churn on one ring:** **712 -> 578 µs**, **-18.8%**. The grown cache retains freed nodes instead of returning to the allocator.",
          "**One-shot register plus fill:** **+1.6%**, a wash. Prefill moves the allocation cost to registration rather than removing it.",
          "**Register 4,096, use 64:** **20 -> 84 µs**, materially worse, with thousands of prefilled nodes left idle until teardown.",
        ],
      },
      {
        type: "p",
        text: "The cover letter stated both losing workloads and offered an opt-in registration flag, so only programs that intend to fill the table would pay for the prefill.",
      },
      { type: "h", text: "status" },
      {
        type: "p",
        text: "I posted the series as `[RFC PATCH 0/3]` to `io-uring@vger.kernel.org`, where it was discussed on-list around the memory-vs-latency tradeoff: holding unreclaimable per-ring memory against an opt-in flag or a smaller, bulk-refilled cache. It was not merged.",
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
        text: "As an undergraduate researcher in Ohio State's ICICLE NSF AI Institute lab, my work focused on profiling and optimizing ResNet50 edge inference on an NVIDIA Jetson AGX Orin. The vision inference was slow, and slow inference makes the model look like the obvious suspect. If the GPU is the thing running the network, the network is where you look first.",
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
      {
        type: "p",
        text: "This note describes my own undergraduate research contribution in the ICICLE NSF AI Institute lab at Ohio State. The wider lab effort belongs to ICICLE and its researchers.",
      },
    ],
  },
];

export function getNote(slug: string) {
  return writing.find((n) => n.slug === slug);
}
