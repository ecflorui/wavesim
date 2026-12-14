/* ==========================================================================
   CONTENT: every word on the site lives here.
   Strings may contain simple HTML (<em>, <b>, <sub>, <sup>, <a>).

   Experience and Projects are split into pages. Each page has a `body`: a list
   of blocks, rendered in order:
     { h: "Heading" }                      numbered subsection heading
     { p: "Paragraph" }
     { list: ["item", ...] }
     { table: { caption, head: [...], rows: [[...], ...] } }   a row may be "Group label"
     { figs: [{ src, caption, wide?, ratio? }, ...] }         a missing src shows a frame naming the path
     { eq: "HTML equation" }
     { chart: { caption, unit, data: [[label, value], ...], ref } }
     { live: true }                        the interactive wave figure
   ========================================================================== */
window.SITE = {
  name: "Krish Singh",
  part: "KS-2027",
  affiliation: "Electrical & Computer Engineering · The University of Texas at Austin",
  email: "cout.krishsingh@gmail.com",
  cv: "assets/resume.pdf",                       // drop your PDF here
  links: [
    ["GitHub", "https://github.com/ecflorui"],
    ["LinkedIn", "https://www.linkedin.com/in/krishsingh2006/"]
  ],
  caption: "KS-2027 in a 48-lead quad flat package, turning slowly. Six of the leads are wired to the sections of this page. Select one, or drag to spin it.",

  /* The six navigation pins, in order. `id` must match a key in `sections`. */
  pins: [
    ["about", "About", "abstract & coursework"],
    ["experience", "Experience", "Longhorn Silicon · Cadence"],
    ["research", "Research", "wireless & GPU systems"],
    ["projects", "Projects", "silicon, simulators, CUDA"],
    ["skills", "Skills", "tools & languages"],
    ["contact", "Contact", "correspondence"]
  ],

  sections: {
    /* ------------------------------------------------------------------ about */
    about: {
      abstract:
        "I study Electrical and Computer Engineering at The University of Texas at Austin. My work sits between the transistor and the program: physical design and timing closure of digital ICs, design for test, GPU computing, and computer architecture. This summer at Cadence I took a mixed-signal SoC and a RISC-V core from RTL to a signed-off GDSII database on SkyWater 130&thinsp;nm; on Longhorn Silicon’s physical-design team I added scan test to a student-built neural-processing chip. I am looking for roles in digital design, physical design, and GPU or CPU architecture.",
      terms: "VLSI, physical design, static timing analysis, design for test, CUDA, computer architecture",
      portrait: { src: "assets/img/portrait.jpg", caption: "The author." },
      education: [
        ["The University of Texas at Austin", "B.S. Electrical & Computer Engineering", "Dec. 2027"]
      ],
      /* Math and engineering courses taken at UT (no credit by exam). */
      courses: {
        caption: "Mathematics and engineering coursework at UT Austin",
        head: ["Course", "Title", "Term"],
        rows: [
          "Electrical & computer engineering",
          ["ECE 302", "Introduction to Electrical Engineering", "Fall 2024"],
          ["ECE 306", "Introduction to Computing", "Fall 2024"],
          ["ECE 319H", "Introduction to Embedded Systems (Honors)", "Spring 2025"],
          ["ECE 411", "Circuit Theory", "Spring 2025"],
          ["ECE 312H", "Software Design &amp; Implementation I (Honors)", "Spring 2025"],
          ["ECE 316", "Digital Logic Design", "Fall 2025"],
          ["ECE 438", "Fundamentals of Electronic Circuits I Laboratory", "Fall 2025"],
          ["ECE", "Computer Architecture", "2026"],
          ["ECE", "Digital System Design with Verilog HDL (lab)", "2026"],
          ["ECE 379K", "Multithreaded Programming, Architecture &amp; Tools", "Fall 2026"],
          ["ECE 460R", "VLSI Laboratory", "Fall 2026"],
          "Mathematics",
          ["M 408D", "Sequences, Series &amp; Multivariable Calculus", "Fall 2024"],
          ["M 427J", "Differential Equations with Linear Algebra", "Spring 2025"],
          ["M 340L", "Matrices and Matrix Calculations", "Fall 2025"]
        ]
      }
    },

    /* ------------------------------------------------------------- experience */
    experience: {
      intro: "Two roles in chip implementation: physical design on a student tape-out team, and a summer of RTL-to-GDSII at an EDA company. Each has its own page.",
      pages: [
        {
          id: "longhorn",
          short: "Longhorn Silicon",
          title: "Longhorn Silicon: Scan Test for a Neural-Processing Chip",
          role: "Physical Design Team",
          where: "UT Austin",
          when: "Fall 2026 – present",
          abstract:
            "Longhorn Silicon is a student organization at UT Austin that takes real designs to tape-out. This term the team is implementing Google’s open-source <em>CoralNPU</em> neural-processing core on the SkyWater 130&thinsp;nm process, inside ChipFoundry’s Double-Wide OpenFrame multi-project wafer, using a Cadence Genus / Innovus flow. My part was design for test: adding muxed-scan DFT to the synthesis flow so every flip-flop on the chip can be shifted, captured and observed by a tester, then measuring what that costs in area, power, timing and routing.",
          body: [
            { h: "What scan insertion is" },
            { p: "Muxed scan puts a 2-to-1 multiplexer in front of each flip-flop. In functional mode the flop loads its normal data; with <code>scan_en</code> high it loads the previous flop’s output instead, so every register on the die links into long shift registers. A tester shifts a pattern in, pulses the clock once to capture the logic’s response, and shifts the result out. Automatic test-pattern generation (ATPG) uses this to find manufacturing defects." },
            { figs: [{ src: "assets/img/dft-chain.jpg", caption: "A scan chain. Each scan flop takes SI from the previous flop when SE = 1, or D from functional logic when SE = 0.", wide: true }] },

            { h: "What I did" },
            { list: [
              "Added scan to both synthesis stages of the flow (generic synthesis and iSpatial physical synthesis in Genus) with three additions per stage script: DFT setup, scan insertion, and a scan-DEF export so placement can reorder chains.",
              "Debugged the first run, where only 0.5% of flops were scannable. The cause was in the RTL: the integrated clock gates had their test-enable pin tied to 0, so with the core’s 98.6% clock gating almost every flop lost its clock in shift mode. I rewired the gates’ test-enable to the new <code>scan_en</code> port inside Genus, leaving the RTL untouched, which took coverage to 100%.",
              "Stitched 92,325 flops into 8 chains with zero DFT rule violations, and wrote Python and Tcl scripts to pull placement density, utilization change and chain routes out of the tools for review.",
              "Quantified the cost against the golden (no-DFT) design and wrote it up for the team’s design review, along with the open items: a scan pin plan on shared GPIOs, place-and-route on the DFT netlist, IR re-analysis and ATPG."
            ] },
            { figs: [
              { src: "assets/img/dft-coverage.jpg", caption: "Share of flip-flops passing Genus DFT rules, per run. Run 1 had clock-gate test-enables tied off; runs 2 and 3 drive them from <code>scan_en</code>." },
              { src: "assets/img/dft-chains.jpg", caption: "Flops per chain, equal to shift cycles per pattern: five balanced 18,109-flop chains on the core clock plus three short chains on other clock domains." }
            ] },

            { h: "Results" },
            { table: {
              caption: "Physical synthesis, with DFT vs. golden",
              head: ["Metric", "Golden", "With DFT", "Change"],
              rows: [
                ["Scannable flip-flops", "—", "92,325", "100%"],
                ["DFT rule violations", "—", "0", ""],
                ["Scan chains / new ports", "—", "8 / 18", ""],
                ["Cell area", "10.74 mm²", "11.38 mm²", "+6.0%"],
                ["Setup WNS, slow corner", "+9.2 ps", "+9.2 ps", "unchanged"],
                ["Clock-gated flops", "98.64%", "98.64%", "unchanged"],
                ["Power, typical corner", "438.5 mW", "490.8 mW", "≈ +12%"],
                ["Early-route overflow H / V", "1.41 / 4.53%", "2.25 / 5.07%", "+0.8 / +0.5 pt"]
              ]
            } },
            { p: "Scan went in clean and timing did not move. The cost is about 6% area, mostly in register-heavy blocks such as the matrix-engine register files, and about 12% estimated power, which matters most because power integrity was already the design’s tightest margin. Congestion rose slightly and evenly with no new hotspot. Because Genus already orders chains by placement (11–18&thinsp;µm between neighbouring flops, about 1.5&thinsp;m of scan wire in total), later chain reordering has little left to recover." },
            { figs: [
              { src: "assets/img/dft-die.jpg", caption: "All eight scan chains drawn on the placed die. Each long chain snakes through two to five regions of the core." },
              { src: "assets/img/dft-util.jpg", caption: "Placement utilization, DFT minus golden. The extra area is spread across the core rather than piling up in one place." },
              { src: "assets/img/dft-blocks.jpg", caption: "Cell-area growth by block. Register-heavy blocks grow most; logic-heavy blocks barely change.", wide: true }
            ] },
            { p: "<em>Context.</em> The CoralNPU RTL, the wrapper and the rest of the implementation flow are the work of the wider team; this page covers only the DFT work." }
          ],
          links: []
        },
        {
          id: "cadence",
          short: "Cadence",
          title: "Cadence Design Systems",
          role: "Digital IC Design Intern",
          where: "San Jose, CA",
          when: "May – Aug. 2026",
          abstract:
            "A summer taking two designs from RTL to a signed-off layout on the SkyWater 130&thinsp;nm PDK with Cadence’s digital flow: a mixed-signal SoC with analog hard macros, and the 15K-instance CV32E40S RISC-V core.",
          body: [
            { h: "Work" },
            { list: [
              "Took a mixed-signal SoC (PLL, ADC, I/O-pad hard macros) through the full RTL-to-GDSII flow (Genus, Innovus), cutting digital area 51% and power 45%.",
              "Closed timing on the CV32E40S RISC-V core from 50 to 200&thinsp;MHz using path-group optimization and ECO cell swaps, automating the flow with a Flowkit YAML/TCL pipeline and a custom Python STA tool.",
              "Implemented floorplanning, congestion-driven pin assignment, power planning, CTS and routing on the same core; restored missing power-stripe vias caught in Voltus rail analysis and cleared max-cap and max-tran DRVs with ECO repeater insertion.",
              "Signed off a DRC-clean database by clearing antenna and design-rule violations with diode insertion and layer hopping; restored full scannability by resolving 89 DFT clock-rule violations on the core’s architectural clock gates.",
              "Tuned Cadence Cerebrus (an RL-based PPA optimizer) via parallel LSF sweeps and cost-function weighting to cut power and area by about 9% each; presented PPA results in engineering design reviews."
            ] },
            { table: {
              caption: "Implementation results, SkyWater 130&thinsp;nm",
              head: ["Design", "Metric", "Result"],
              rows: [
                ["Mixed-signal SoC", "Digital area", "−51%"],
                ["Mixed-signal SoC", "Power", "−45%"],
                ["CV32E40S core", "Clock frequency", "50 → 200 MHz"],
                ["CV32E40S core", "DFT clock-rule violations fixed", "89"],
                ["CV32E40S core", "Cerebrus tuning, power / area", "≈ −9% / −9%"],
                ["CV32E40S core", "DRC at signoff", "clean"]
              ]
            } },
            { figs: [{ src: "assets/img/cadence-layout.jpg", caption: "Routed layout of the core (screenshot to add)." }] }
          ],
          links: []
        }
      ]
    },

    /* --------------------------------------------------------------- research */
    research: {
      org: "Next Generation Networks and Systems Lab",
      role: "Undergraduate Researcher",
      where: "Austin, TX",
      when: "Jul. 2025 – present",
      items: [
        "Co-authored an IEEE MILCOM 2026 submission on digital-twin reinforcement learning for covert wireless communication, deploying the trained policy on a hardware-in-the-loop USRP / channel-emulator testbed.",
        "Building a live 5G demo with InterDigital for the Brooklyn 6G Summit that replaces codebook CSI feedback with a neural encoder/decoder; integrating C hooks with lock-free ring buffers that drive CUDA/TensorRT inference inside OpenAirInterface on an NVIDIA DGX Spark.",
        "Developed UtSIM, an interactive NVIDIA Sionna RT tool for placing transmitters and receivers in 3D scenes and visualizing coverage; adopted as a teaching aid in undergraduate wireless courses."
      ],
      /* Replace with the real citation once it's public. */
      publications: [
        "Co-author. Digital-twin reinforcement learning for covert wireless communication. <em>Submitted to IEEE MILCOM</em>, 2026."
      ],
      figures: [
        { src: "assets/video/6g-demo.mp4", type: "video", caption: "Neural CSI feedback running in OpenAirInterface (video to add)." },
        { src: "assets/img/utsim-coverage.png", caption: "UtSIM coverage map in a Sionna RT scene (image to add)." }
      ]
    },

    /* --------------------------------------------------------------- projects */
    projects: {
      intro: "Seven projects, from logic gates to GPUs. Each page is a short breakdown: what it is, how it works, and what came out of it.",
      pages: [
        {
          id: "wavesim",
          short: "WaveSim",
          title: "WaveSim: A GPU-Accelerated 3D Acoustic Wave Simulator",
          meta: "C++17, CUDA, Python · ECE 379K team project · Sep. – Dec. 2026",
          abstract:
            "WaveSim simulates sound spreading through a closed 3D room: pulses expand, reflect off the walls and interfere. The same physics runs four ways (a serial CPU reference, a multithreaded CPU version, CUDA on an NVIDIA A100, and a hybrid in which the CPU and GPU each own part of the room) so we could measure exactly how much parallel hardware buys, and prove every version gives the same answer. I worked across all of it, mainly the CPU and GPU code.",
          body: [
            { h: "The physics" },
            { p: "Pressure obeys the wave equation. Finite-difference time-domain (FDTD) leapfrog stepping with a 7-point Laplacian gives one update per cell per step:" },
            { eq: "<i>p</i><span class=ss><span><i>n</i>+1</span><span><i>ijk</i></span></span> = 2<i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span> − <i>p</i><span class=ss><span><i>n</i>−1</span><span><i>ijk</i></span></span> + <i>C</i><sup>2</sup> Δ<sub><i>h</i></sub><i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span>,&emsp; <i>C</i> = <i>c</i>Δ<i>t</i>/Δ<i>x</i> = 0.5" },
            { p: "The first two terms keep each cell moving the way it was going; the Laplacian pulls it toward its six neighbours. The scheme is stable only for <i>C</i> ≤ 1/√3 ≈ 0.577 in 3D; a test runs it at 0.6 and watches the checkerboard mode blow up. Our benchmark is 128³ = 2.1 million cells for 1,000 steps: 2.1 billion updates, with a 2&thinsp;kHz Ricker pulse as the source." },
            { live: true },

            { h: "Four backends, one kernel" },
            { list: [
              "<em>Shared physics.</em> The update, source and indexing live in one header compiled as <code>__host__ __device__</code>, so the CPU and GPU cannot disagree on the formula; neighbours are summed in a fixed order so both round alike.",
              "<em>Serial CPU reference.</em> x-fastest layout, k→j→i loops for sequential memory access, three buffers rotated by pointer swap. About 0.75 billion cell updates per second on one core: the answer key every other backend is checked against.",
              "<em>CUDA.</em> One thread per cell in 32×4×4 blocks, so each warp reads 32 consecutive floats in one coalesced load. Fields stay on the GPU for the whole run, and stream ordering replaces per-step synchronization.",
              "<em>Hybrid CPU–GPU.</em> The room is split along z; each slab keeps one ghost plane per side, and the CPU and GPU step concurrently and swap one boundary plane each way per step. Built against an abstract slab, the split runs with two CPU slabs and must equal the serial solver bit for bit, which tested the decomposition before any GPU time.",
              "<em>Tooling.</em> A test suite (zero field, symmetry, stability, reference values, split equivalence), a Slurm results pipeline for TACC’s Lonestar6, and a live browser view of the real C++ solver."
            ] },
            { figs: [
              { src: "assets/img/wavesim-1.jpg", caption: "One pulse after reflecting off the walls (z-slice of the 3D field).", ratio: "1/1" },
              { src: "assets/img/wavesim-2.jpg", caption: "Two pulses interfering.", ratio: "1/1" },
              { src: "assets/img/wavesim-3.jpg", caption: "Above the CFL limit: the checkerboard instability.", ratio: "1/1" }
            ] },

            { h: "Results" },
            { chart: {
              caption: "End-to-end A100 speedup over one EPYC core, by grid size (1,000 steps, setup included)",
              unit: "×",
              ref: 1,
              data: [["64³", 0.68], ["128³", 5.38], ["192³", 16.21], ["256³", 34.88]]
            } },
            { table: {
              caption: "Lonestar6: NVIDIA A100 vs. one AMD EPYC 7763 core, 128³",
              head: ["Measurement", "Result"],
              rows: [
                ["End-to-end speedup (target 5×)", "5.38×"],
                ["Speedup inside the simulation loop", "86.8×"],
                ["32-thread CPU speedup", "16.5×"],
                ["Hybrid, 2 CPU layers", "4.98×"],
                ["Max relative L2 error vs. CPU (limit 1%)", "2.6 × 10⁻⁶"],
                ["Races (ThreadSanitizer, Compute Sanitizer)", "none"]
              ]
            } },
            { p: "Both proposal targets were met. The interesting part is where the time went: CUDA start-up was 93% of the GPU’s 526&thinsp;ms at 128³, so a 64³ grid actually ran faster on the CPU while 256³ won by 35×, a textbook case of Amdahl’s law. The hybrid was correct, and Nsight Systems showed the CPU and GPU overlapping 99.6% of the time, but one CPU core simply cannot keep pace with the A100, so GPU-only remained the fast path. Nsight Compute showed the kernel is memory-bound, and moving from 8×8×8 to 32×4×4 blocks cut stepping time 29% through better coalescing." }
          ],
          links: [["Source code", "https://github.com/ecflorui/wavesim"]]
        },
        {
          id: "armsoc",
          short: "ARM SoC",
          title: "An ARM SoC with a Custom TinyML Accelerator",
          meta: "Verilog, VCS, Design Compiler, Innovus · ECE 460R, individual · Oct. – Nov. 2026",
          abstract:
            "A small system-on-chip, taken from RTL to a routed layout: I designed a dot-product accelerator for neural-network layers, then the bus and clocking needed to attach it to a provided ARM-2 processor that runs on two-phase clocks and has no wait or interrupt pin.",
          body: [
            { figs: [{ src: "assets/img/soc-arch.jpg", caption: "System architecture. Gray blocks were provided; the colored blocks are my design, and the dashed teal box is what was synthesized and placed-and-routed.", wide: true }] },
            { h: "The accelerator" },
            { p: "Software pushes 32-bit words, each packing four signed bytes, into activation and weight FIFOs, writes a command with the vector length, then reads back a 32-bit result. Five memory-mapped registers sit at 0x10000–0x10004." },
            { list: [
              "Three 4-entry × 32-bit circular FIFOs (activations, weights, results) with synchronous resets, since the 45&thinsp;nm library has no asynchronous-reset flops.",
              "A four-lane signed 8×8 multiply-accumulate unit: four products feed an adder tree into a 32-bit accumulator, one word pair per cycle.",
              "A control FSM (IDLE → LOAD → COMPUTE → DONE) with a one-deep pending-command buffer, so a new command can arrive while one is running."
            ] },
            { h: "Integration" },
            { p: "The central problem: one ARM cycle is four system clocks and the processor holds each bus access for all four, but the accelerator acts on every clock edge, and the ARM cannot be told to wait. Three pieces of the design bridge that gap." },
            { list: [
              "<em>Wishbone master and slave.</em> The master turns the ARM bus into Wishbone transactions; the slave decodes address bit 16 to route each access to instruction memory or the accelerator, and a <code>sent</code> flag makes each four-clock access produce exactly one accelerator transfer instead of four.",
              "<em>Clock management unit.</em> A 2-bit counter generates registered, glitch-free, non-overlapping phase clocks and sequences reset so the latch-based core sees clock pulses while held in reset. When a FIFO is full, it holds the counter where no phase pulses, freezing the CPU mid-instruction while the accelerator keeps running.",
              "<em>Read-data hold register.</em> My own two-result test exposed a race: the result FIFO popped at the select edge, so the output changed before the slower processor sampled it. A register now captures the value and holds it for the rest of the access."
            ] },
            { figs: [{ src: "assets/img/soc-wave.jpg", caption: "Full-system simulation in DVE: the ARM program pushes data, issues commands and reads the result, ending with R0 = 0x3F4C.", wide: true }] },
            { h: "Verification and implementation" },
            { p: "Beyond the two provided testbenches I wrote ARM assembly programs: a two-command test with an empty-status read, and a stall test that fills a FIFO to show the clock-gated freeze. They caught four real design bugs, each fixed with waveform debugging. I then synthesized the SoC in Design Compiler under three constraint sets and placed and routed it in Innovus (floorplan, power ring, placement, NanoRoute)." },
            { table: {
              caption: "Synthesis of the full SoC hardware, 45&thinsp;nm",
              head: ["Run", "Clock", "Area", "Critical path", "Slack"],
              rows: [
                ["Unconstrained", "20 ns", "14,720", "4.31 ns", "+15.64 ns"],
                ["Area-optimized", "20 ns", "14,669", "4.31 ns", "+15.64 ns"],
                ["Timing-optimized", "3 ns", "16,475", "2.94 ns", "0.00 ns (met)"]
              ]
            } },
            { p: "Timing closed at 3&thinsp;ns (about 333&thinsp;MHz) for 12% more area. The bus and clock logic add about 1,400 area units but never sit on the critical path, which stays in the MAC’s multipliers and adder tree; pipelining it is the next step." },
            { figs: [{ src: "assets/img/soc-layout.jpg", caption: "Routed layout of the SoC in Cadence Innovus.", ratio: "1026/890" }] },
            { p: "<em>Note.</em> The ARM core, memory model and two testbenches were provided by the course; course rules keep the source private." }
          ],
          links: []
        },
        {
          id: "mips",
          short: "MIPS on FPGA",
          title: "A MIPS Processor with Custom ISA Extensions on FPGA",
          meta: "Verilog, Basys3 FPGA · Apr. 2026",
          abstract:
            "A word-addressable MIPS processor in Verilog, running on a Basys3 FPGA, extended with seven ARM-style instructions.",
          body: [
            { h: "Design" },
            { list: [
              "Instruction memory, register file, datapath and control unit on a 7-bit PC and address path, with a clock divider and halt logic driven from the board’s switches so programs can be stepped and observed on the LEDs and seven-segment display.",
              "Seven new instructions (JAL, LUI, ADD8, RBIT, REV, SADD, SSUB), each requiring changes to the decoder, ALU and control logic: byte-wise addition, bit and byte reversal, and saturating arithmetic."
            ] },
            { table: {
              caption: "Custom instructions",
              head: ["Instruction", "Operation"],
              rows: [
                ["JAL", "jump and link: save the return address, then jump"],
                ["LUI", "load a 16-bit immediate into the upper half"],
                ["ADD8", "four independent byte-wise additions"],
                ["RBIT", "reverse the order of all 32 bits"],
                ["REV", "reverse the order of the four bytes"],
                ["SADD / SSUB", "add / subtract, saturating on overflow"]
              ]
            }, wrap: true },
            { h: "Verification" },
            { p: "Self-checking testbenches load hand-assembled machine code through Verilog text I/O and compare every register against expected values, which caught decoder and datapath bugs before any bitstream was generated." },
            { figs: [{ src: "assets/img/mips-board.jpg", caption: "The processor running on the Basys3 board (photo to add)." }] }
          ],
          links: []
        },
        {
          id: "lc3b",
          short: "LC-3b",
          title: "A Cycle-Accurate LC-3b Simulator, Microcoded and Pipelined",
          meta: "C · Computer Architecture · Feb. – Apr. 2026",
          abstract:
            "A cycle-accurate simulator of the LC-3b, built in stages: first the microprogrammed machine, then interrupts, exceptions and virtual memory, and finally a five-stage pipeline.",
          body: [
            { h: "Microcoded machine" },
            { p: "I wrote the 64-entry control store and the microsequencer, datapath and memory routines that evaluate each microinstruction cycle by cycle." },
            { h: "Interrupts and virtual memory" },
            { p: "I added timer interrupts and exception handling, then one-level page-table virtual memory. This needed new microstates, switching between user and supervisor stacks, the RTI instruction, and translation of virtual addresses through the PTBR." },
            { h: "Pipeline" },
            { p: "Finally I reimplemented the processor as a five-stage pipeline. Dependency-check logic stalls and inserts bubbles on data and control hazards, and the output was verified against cycle-by-cycle reference traces." },
            { figs: [{ src: "assets/img/lc3b-datapath.png", caption: "Pipelined datapath (image to add)." }] }
          ],
          links: []
        },
        {
          id: "cpu8",
          short: "8-bit CPU",
          title: "An 8-bit CPU from Logic Gates",
          meta: "Logisim · personal project · May – Jul. 2025",
          abstract:
            "A complete 8-bit computer designed in Logisim from the bottom up, with its own instruction set and assembly language, built one abstraction layer at a time from latches to a running stored-program machine.",
          body: [
            { h: "Built from the bottom up" },
            { table: {
              caption: "Circuit hierarchy, lowest level first",
              head: ["Level", "Circuits"],
              rows: [
                ["Storage", "SR latch → 1-bit memory cell → byte register with enable"],
                ["Memory", "256-byte RAM addressed through 4×16 decoders"],
                ["Arithmetic", "half and full adders → 8-bit adder; shifters; NOT, AND, OR, XOR; zero detect"],
                ["ALU", "operation select with carry/overflow and compare flags"],
                ["Control", "internal clock, cycled stepper, 3×8 instruction decoder"],
                ["System", "shared 8-bit bus with accumulator, temp and instruction registers"]
              ]
            }, wrap: true },
            { h: "How it runs" },
            { list: [
              "A stepper divides each instruction into fetch and execute steps. On each step the decoder enables exactly one register onto the shared bus and latches one or more registers off it.",
              "The instruction register’s opcode selects ALU operations, loads and stores, and jumps; comparison flags drive conditional branches, enough to write loops in the custom assembly language.",
              "Programs are entered into RAM and stepped clock by clock, so the bus, registers and flags can be watched as each instruction executes."
            ] },
            { figs: [{ src: "assets/img/cpu8-main.png", caption: "Top-level schematic in Logisim (screenshot to add)." }] }
          ],
          links: [["Source (Logisim files)", "https://github.com/ecflorui/computerSim"]]
        },
        {
          id: "tanks",
          short: "TI-Tanks",
          title: "TI-Tanks: A Two-Player Game on a Microcontroller and Custom PCB",
          meta: "C++, ARM assembly, KiCad · ECE 319H, with Connor McDonald · Mar. – May 2025",
          abstract:
            "A top-down two-player tank battle on the TI MSPM0G3507 (Arm Cortex-M0+) with a color LCD, analog controls and sound, assembled on a custom PCB we designed in KiCad.",
          body: [
            { h: "Gameplay" },
            { p: "Each player turns their tank with a slide potentiometer and has three buttons: drive, fire and power-up. Bullets ricochet off walls without losing speed and hurt anyone they hit, including the shooter. Players can dash to dodge. Each tank charges a random power-up (a speed boost, a shield, or double-speed bullets) every few seconds; once triggered it lasts about ten seconds. The game has ten maps, 1–7 hit points per player, start and end menus, and four languages: English, Spanish, Portuguese and French." },
            { figs: [{ src: "assets/img/tanks-sprites.png", caption: "Game sprites, drawn as 16-bit bitmaps: a tank, the bullet, shield and speed power-up icons, a heart and a bullet.", wide: true, ratio: "920/208", pixel: true }] },
            { h: "Hardware and firmware" },
            { list: [
              "<em>Display.</em> An ST7735R 160×128 color LCD driven over SPI.",
              "<em>Input.</em> The ADC samples each slide pot for rotation; buttons are read as GPIO switches.",
              "<em>Sound.</em> Effects for firing, hits and power-up availability, played through the internal 12-bit DAC from a SysTick interrupt.",
              "<em>Timing.</em> A 30&thinsp;Hz TimerG12 interrupt runs the game engine (movement, bullets, collisions) while the main loop redraws the screen. A finite-state machine moves between menu, play and end screens.",
              "<em>PCB.</em> A two-layer board in KiCad that carries the microcontroller LaunchPad, LCD, both control sets, the audio path and power-up indicator LEDs."
            ] },
            { figs: [
              { src: "assets/img/tanks-pcb.jpg", caption: "Top side of the custom PCB, rendered from our Gerber files.", ratio: "1100/1159" },
              { src: "https://www.youtube.com/embed/Xj_KYZfzogk", type: "embed", caption: "Gameplay demo (opens YouTube).", ratio: "1100/1159" }
            ] }
          ],
          links: [["Source code", "https://github.com/ecflorui/TI-Tanks"], ["Demo video", "https://www.youtube.com/shorts/Xj_KYZfzogk"]]
        },
        {
          id: "robot",
          short: "ESP32 Robot",
          title: "An ESP32 Robot: First Place, IEEE RAS Robotathon 2024",
          meta: "C++, ESP-IDF, Arduino core · team project · Aug. – Nov. 2024",
          abstract:
            "A gamepad-driven ESP32 robot with three autonomous modes. Our team, Kinsolving Problems, built it for UT IEEE RAS’s semester-long Robotathon and took first place.",
          body: [
            { h: "System" },
            { list: [
              "<em>Controller.</em> An ESP32 running ESP-IDF with the Arduino core, paired to a Bluetooth gamepad through Bluepad32. Face buttons switch modes and LEDs and a buzzer report state.",
              "<em>Drive.</em> Two DC motors on a dual H-bridge driver with PWM speed control, plus a servo-driven mechanism on the shoulder buttons.",
              "<em>Sensing.</em> An APDS-9960 color sensor over I²C, a QTR reflectance array for line following, and two Sharp IR distance sensors for walls."
            ] },
            { h: "Modes" },
            { table: {
              caption: "Operating modes",
              head: ["Mode", "How it works"],
              rows: [
                ["Manual", "Arcade drive: the joystick’s x and y axes are mixed into left and right motor speeds."],
                ["Color search", "Samples the starting floor color, drives until it sees a different color, then searches until it finds the original color again (sum of absolute RGB differences, against a threshold)."],
                ["Line following", "Calibrated reflectance readings steer the robot; when the outer sensors see black it commits to a sharp turn until the center sensor reacquires the line."],
                ["Wall following", "Keeps the robot centered between walls using the two IR distances, and backs up and pivots into openings to work through the maze."]
              ]
            }, wrap: true },
            { figs: [{ src: "assets/img/robot.jpg", caption: "The robot (photo to add)." }] }
          ],
          links: [["Source code", "https://github.com/cjvb/kinscookers"]]
        }
      ]
    },

    skills: [
      ["Languages", "C, C++, CUDA, Python, Verilog, SystemVerilog, VHDL, TCL, Bash, ARM assembly"],
      ["EDA tools", "Genus, Innovus, Cerebrus, Voltus, Tempus, Design Compiler, VCS, Vivado, Logisim, KiCad"],
      ["Methods", "STA, floorplanning, CTS, place & route, DFT scan insertion, ECO, DRC signoff"],
      ["Parallel computing", "CUDA, multithreading, Nsight Systems / Compute, TensorRT, PyTorch"],
      ["Embedded", "MSPM0 (Cortex-M0+), ESP32, SPI, I²C, ADC/DAC, interrupts"],
      ["Other", "Git, LSF, Slurm, Flowkit, Linux"]
    ],

    contact: {
      text: "I'm looking for internships and new-graduate roles in digital design, physical design, and GPU or CPU architecture. Email is the best way to reach me."
    }
  }
};
