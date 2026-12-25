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
  /** Extra external links shown beside `link`. */
  links?: { label: string; href: string }[];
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
      "An 11.6% fixed-file install regression, four hypotheses falsified on bare metal, and a three-patch RFC that drew review on the list and was not merged.",
    project: "Linux io_uring",
    link: { label: "RFC on lore", href: LORE_RFC },
    links: [
      {
        label: "bare-metal evidence",
        href: "https://github.com/lcf0399/linux-regression-evidence/tree/af2bf8eaae547d940c64ae8dcd1803baf31f2139/io-uring-msg-ring-send-fd-install/bare-metal/uzair-v3-prefill",
      },
    ],
    body: [
      {
        type: "p",
        text: "In August 2026 I started from an unclaimed regression report on `io-uring@vger.kernel.org`. By September it was a three-patch `[RFC PATCH 0/3]` series with bare-metal numbers on both the wins and the losses. It drew review on the list and was not merged. This note is the mechanism, the hypotheses that died, and the tradeoff the RFC put in front of the reviewers.",
      },
      { type: "h", text: "the regression and the source mechanism" },
      {
        type: "p",
        text: "In October 2024 Jens Axboe committed `7029acd8a950` (\"io_uring/rsrc: get rid of per-ring io_rsrc_node list\"). It removed a per-ring list of resource nodes and with it a locking and reclaim bottleneck. The side effect: every fixed-file install now allocates its own `struct io_rsrc_node`.",
      },
      {
        type: "p",
        text: "On August 7, 2026, Chengfeng Lin reported an **11.6%** per-install slowdown, **102.476 -> 114.441 ns/install**, filling a 4,096-slot sparse fixed-file table through `MSG_RING`/`SEND_FD`. He bisected it to that commit and asked whether the cost was acceptable. Nobody replied.",
      },
      {
        type: "p",
        text: "Reading `rsrc.c`, `filetable.c`, `alloc_cache.c` and `msg_ring.c` showed why the existing node cache could not absorb it:",
      },
      {
        type: "ul",
        items: [
          "`io_alloc_cache_init()` starts with `nr_cached = 0`. Only `io_alloc_cache_put()` on the free path puts anything in the cache.",
          "A first fill into a sparse table frees nothing: `io_reset_rsrc_node()` returns early on a `NULL` slot. Every install on a first fill is a guaranteed cache miss, by construction.",
          "`IO_ALLOC_CACHE_MAX` is **128**, so warming or prefilling the existing cache cannot cover a 4,096-slot fill. The target had to be the per-install allocation itself.",
        ],
      },
      {
        type: "p",
        text: "I sent that correction, and Chengfeng accepted it in writing and narrowed the scope of his own claim to match. A refill is a different case, because frees from what was already installed can populate the cache.",
      },
      { type: "h", text: "who measured what" },
      {
        type: "p",
        text: "I owned the source analysis, the patch design, the kernel builds and correctness testing. Chengfeng owned the bisect, the benchmark harness, the ablations and every timing number, on bare metal: an Intel i7-12700KF, the workload pinned to CPU 2, turbo disabled, performance governor, and a fresh boot per point. A shared-vCPU cloud VM cannot resolve a 12 ns delta, and numbers from one would rightly be discounted.",
      },
      { type: "h", text: "four hypotheses, falsified on bare metal" },
      {
        type: "ul",
        items: [
          "**Slab merging.** SLUB merged the new dedicated cache into `:A-0000032`, which looked like it could defeat locality. Booting with `slab_nomerge` measured **129.586 vs 129.721 ns/install**, about 0.1%, noise. Dead.",
          "**Size-class lookup.** Even unmerged, the object's size rounds from 24 to 32 bytes, the same bucket as `kmalloc-32`. There was no size-class advantage to win. Dead.",
          "**Allocator call overhead.** Patch 2 replaced **73,985** single-object allocations with **2,313** full 32-object `kmem_cache_alloc_bulk()` calls, confirmed by a mechanism probe. Timing changed by **+0.007%**. Dead.",
          "**Fresh slab-page creation.** Chengfeng's slab-prime ablation allocated and freed 4,096 objects up front and kept 33 page anchors, so the timed fill triggered zero `allocate_slab()` calls. Timing changed by **+0.927%**. Dead.",
        ],
      },
      {
        type: "p",
        text: "**The SLAB_ACCOUNT catch.** Before any of that settled, the first version of patch 1 regressed about **8.5%**. I had copied `SLAB_ACCOUNT` from `req_cachep` for consistency, and it silently added per-allocation memcg accounting that plain `kmalloc(GFP_KERNEL)` never did. A single-variable isolation, same kernel with only that flag removed, recovered **9.4%** (**130.326 -> 118.099 ns/install**). Every flag needs its own justification.",
      },
      {
        type: "p",
        text: "What remained was the per-object work inside SLUB's allocation path itself: freelist handling, post-allocation hooks, zeroing. The only way to take that off the install path is to not allocate there.",
      },
      { type: "h", text: "the three-patch RFC" },
      {
        type: "p",
        text: "`[RFC PATCH 0/3]`, 94 lines, `checkpatch --strict` clean (0/0/0), posted September 14, 2026:",
      },
      {
        type: "ul",
        items: [
          "**1/3** adds an optional `struct kmem_cache *slab` to `struct io_alloc_cache` and a dedicated `io_rsrc_node_cachep`, without `SLAB_ACCOUNT`. The pointer is `NULL` by default, so `imu_cache` and every other `io_alloc_cache` user is unchanged. Neutral on its own; it exists so the next patches can bulk-allocate.",
          "**2/3** refills the cache in bulk on a miss with `kmem_cache_alloc_bulk()`, stashing the remainder with KASAN poisoning and handling partial or zero returns. Also neutral on the reported workload, and kept because 3/3 uses the same machinery.",
          "**3/3** prefills, best-effort, when a fixed-file table is registered empty (`!fds`): it grows `ctx->node_cache` to `min(nr_args, 4096)` and bulk-fills it up front. The cap is 160 KiB, 128 KiB of nodes plus a 32 KiB pointer array. Non-sparse registrations are untouched, and any allocation failure leaves the cache valid.",
        ],
      },
      { type: "h", text: "results, including the losses" },
      {
        type: "ul",
        items: [
          "**Reported 4,096-slot first fill:** **119.423 -> 107.731 ns/install**, **-9.8%** vs unpatched, with zero cache-miss allocations during the target-ring fills.",
          "**Same-ring 4,096-file remove/refill churn** (`FILES_UPDATE(-1)` then `SEND_FD`): **712.451 -> 578.365 µs**, **-18.8%**, max CV 0.105%. Not predicted: the grown cache retains the freed nodes instead of going back to the allocator.",
          "**One-shot register-through-fill:** **518.387 -> 526.873 µs**, **+1.6%**, a wash. Registration rose from **6.032 -> 71.881 µs**, so the cost moved rather than disappeared.",
          "**Register 4,096, use 64:** **20.361 -> 84.407 µs**, materially worse: about 60 µs of wasted prefill, and 4,032 idle nodes held until teardown.",
        ],
      },
      {
        type: "p",
        text: "Because of the register-many-use-few penalty, the cover letter stated both losing workloads and offered an opt-in registration flag, so a program that intends to fill the table can ask for the prefill and nobody else pays.",
      },
      { type: "h", text: "verification" },
      {
        type: "p",
        text: "Nine targeted `liburing` tests passed on the patched kernel. Chengfeng ran 15 sanitizer tests (ASan, UBSan, LeakSanitizer) through the `alloc_cache.c` allocation-failure and cleanup paths, and verified that an 8,192-slot table prefills 4,096 and falls through to bulk allocation for the rest. The full `liburing` suite did not complete on my build VM, because its networking tests take the interface down.",
      },
      { type: "h", text: "review and status" },
      {
        type: "p",
        text: "The series was posted as `[RFC PATCH 0/3]` to `io-uring@vger.kernel.org` in September 2026. Gabriel Krisman Bertazi reviewed it on September 15. He was unconvinced by prefill as a default: it mostly helps initialization, and he questioned pre-allocating up to 192KB for sparse tables that might use only a couple of those nodes. On patch 1 he noted the dedicated slab looked unnecessary and that `kfree()` already handles `kmem_cache` objects.",
      },
      {
        type: "p",
        text: "I replied on September 25. I agreed the reported workload is a microbenchmark, and pushed back on one point: the node cache holds 128 entries, so a same-ring remove-and-refill of 4,096 files kept allocating, 3,968 new nodes per cycle unpatched, and the 18.8% came from the larger cache retaining those nodes, not from the one-time prefill. I proposed dropping the prefill and only letting the cache capacity follow the table size, capped, which gives up the first-fill win but keeps the churn win.",
      },
      {
        type: "p",
        text: "His reply the same day was that cached nodes have no reclaim mechanism, so growing the cache for every ring would hold a larger pile of unreclaimable memory, and that he would consider bulk refilling the existing 128 nodes on an empty-cache miss, keeping the cache size fixed. He also asked for bulk refill on the shared slab without a separate `kmem_cache`.",
      },
      {
        type: "p",
        text: "**The series was not merged.** That is a normal outcome for an RFC on a memory-vs-latency policy tradeoff. The point of posting it was to characterize the mechanism cleanly, measure the costs as carefully as the wins, and put the tradeoff in front of the people who decide it.",
      },
      { type: "h", text: "credit" },
      {
        type: "p",
        text: "Chengfeng Lin reported the regression and owns every timing number and ablation. He is `Reported-by` and `Tested-by` on all three patches, and `Co-developed-by` and `Signed-off-by` on patch 3. His evidence repository has the reproducers, logs and the v3 measurements.",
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
