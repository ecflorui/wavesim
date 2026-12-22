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
  tagline: ["ECE at UT Austin", "digital and physical design", "graduating Dec. 2027"],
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
    ["research", "Research", "AI-native 6G · GPU tools"],
    ["projects", "Projects", "silicon, simulators, CUDA"],
    ["skills", "Skills", "tools & languages"],
    ["contact", "Contact", "correspondence"]
  ],

  sections: {
    /* ------------------------------------------------------------------ about */
    about: {
      abstract: [
        "I study Electrical and Computer Engineering at The University of Texas at Austin. My work sits between the transistor and the program: physical design and timing closure of digital ICs, design for test, GPU computing, and computer architecture.",
        "In summer 2026 I was a digital IC design intern at Cadence, taking designs from RTL to a signed-off layout. Since fall 2026 I have been on Longhorn Silicon’s physical-design team, where I added scan test to a student-built neural-processing chip."
      ],
      seeking: "Internships and new-graduate roles in digital design, physical design, and GPU or CPU architecture.",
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
          ["ECE 460N", "Computer Architecture", "Spring 2026"],
          ["ECE 460M", "Digital System Design Using HDLs", "Spring 2026"],
          ["ECE 422C", "Software Design &amp; Implementation II", "Spring 2026"],
          ["ECE 313", "Linear Systems and Signals", "Fall 2026"],
          ["ECE 379K", "Multithreaded Programming, Architecture &amp; Tools", "Fall 2026"],
          ["ECE 460R", "Introduction to VLSI Design", "Fall 2026"],
          "Mathematics",
          ["M 408D", "Sequences, Series &amp; Multivariable Calculus", "Fall 2024"],
          ["M 427J", "Differential Equations with Linear Algebra", "Spring 2025"],
          ["M 340L", "Matrices and Matrix Calculations", "Fall 2025"],
          ["M 325K", "Discrete Mathematics", "Spring 2026"]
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
            "Longhorn Silicon is a student organization at UT Austin that takes real designs to tape-out. Since fall 2026 the team has been implementing Google’s open-source <em>CoralNPU</em> neural-processing core on the SkyWater 130&thinsp;nm process, inside ChipFoundry’s Double-Wide OpenFrame multi-project wafer, using a Cadence Genus / Innovus flow. My part was design for test: adding muxed-scan DFT to the synthesis flow so every flip-flop on the chip can be shifted, captured and observed by a tester, then measuring what that costs in area, power, timing and routing.",
          body: [
            { h: "What scan insertion is" },
            { p: "Muxed scan puts a 2-to-1 multiplexer in front of each flip-flop. In functional mode the flop loads its normal data; with <code>scan_en</code> high it loads the previous flop’s output instead, so every register on the die links into long shift registers. A tester shifts a pattern in, pulses the clock once to capture the logic’s response, and shifts the result out. Automatic test-pattern generation (ATPG) uses this to find manufacturing defects." },
            { anim: "scan", caption: "A scan chain in motion. With SE = 1 each clock shifts the test pattern one flop down the chain; one clock with SE = 0 captures the logic’s response into every flop; then the response shifts out while the next pattern shifts in." },

            { h: "What I did" },
            { list: [
              "Added scan to both synthesis stages of the flow (generic synthesis and iSpatial physical synthesis in Genus) with three additions per stage script: DFT setup, scan insertion, and a scan-DEF export so placement can reorder chains.",
              "Debugged the first run, where only 0.5% of flops were scannable. The cause was in the RTL: the integrated clock gates had their test-enable pin tied to 0, so with the core’s 98.6% clock gating almost every flop lost its clock in shift mode. I rewired the gates’ test-enable to the new <code>scan_en</code> port inside Genus, leaving the RTL untouched, which took coverage to 100%.",
              "Stitched 92,325 flops into 8 chains with zero DFT rule violations, and wrote Python and Tcl scripts to pull placement density, utilization change and chain routes out of the tools for review.",
              "Quantified the cost against the golden (no-DFT) design and wrote it up for the team’s design review, along with the open items: a scan pin plan on shared GPIOs, place-and-route on the DFT netlist, IR re-analysis and ATPG."
            ] },
            { chart: {
              kind: "bar",
              caption: "Share of flip-flops that are scannable after mapping: two synthesis runs, then physical synthesis. Run 1 had the clock gates’ test enable tied off; later runs drive it from <code>scan_en</code>",
              unit: "%",
              max: 100,
              data: [["Run 1", 0.5], ["Run 2", 100], ["Physical", 100]]
            } },
            { chart: {
              kind: "hbar",
              caption: "Flops per scan chain, which is also the shift cycles per test pattern. Five balanced chains carry the core clock; three short chains serve other clock domains",
              data: [["chain 0 · core clock", 18109], ["chain 4 · core clock", 18109], ["chain 5 · core clock", 18109], ["chain 6 · core clock", 18109], ["chain 7 · core clock", 18109], ["chain 3 · host clock", 1538], ["chain 2 · JTAG rise", 241], ["chain 1 · JTAG fall", 1]]
            } },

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
            { p: "Scan went in clean and timing did not move. The cost is about 6% area, mostly in register-heavy blocks such as the matrix-engine register files, and about 12% estimated power, which matters most because power integrity was already the design’s tightest margin. Congestion rose slightly and evenly with no new hotspot. Because Genus already orders chains by placement (11–18&thinsp;µm between neighboring flops, about 1.5&thinsp;m of scan wire in total), later chain reordering has little left to recover." },
            { figs: [
              { src: "assets/img/dft-die.jpg", caption: "All eight scan chains drawn on the placed die. Each long chain snakes through two to five regions of the core.", plate: true },
              { src: "assets/img/dft-util.jpg", caption: "Placement utilization, DFT minus golden. The extra area is spread across the core rather than piling up in one place.", plate: true }
            ] },
            { chart: {
              kind: "hbar",
              caption: "Cell-area growth from scan, by block. Register-heavy blocks grow most; logic-heavy blocks barely change",
              unit: "%",
              data: [["matrix-engine registers", 21.6], ["processing-element array", 11.6], ["matrix engine", 10.4], ["vector back end", 7.4], ["vector divider", 5.2], ["vector dispatch", 1.2], ["vector permute / reduce", 0.8]]
            } },
            { p: "<em>Context.</em> The CoralNPU RTL, the wrapper and the rest of the implementation flow are the work of the wider team; this page covers only the DFT work." }
          ],
          links: []
        },
        {
          id: "cadence",
          short: "Cadence",
          title: "Cadence Design Systems: RTL to GDSII",
          role: "Digital IC Design Intern",
          where: "San Jose, CA",
          when: "May – Aug. 2026",
          abstract:
            "A summer on the digital team taking designs from RTL to a signed-off layout with Cadence’s digital implementation flow on the SkyWater 130&thinsp;nm PDK, across two projects. The designs and data are confidential, so this page describes the work and the tools rather than the designs themselves.",
          body: [
            { h: "The flow" },
            { flow: ["RTL", "Synthesis", "Floorplan", "Placement", "Clock tree", "Routing", "Signoff"] },
            { p: "I ran every stage myself, on both projects, inside a template-driven flow environment that replaces hand-written Tcl with modular, scripted flow steps. Once each project closed, I went back over it for power, performance and area (PPA)." },
            { h: "Problems I worked through" },
            { list: [
              "<em>Constraints.</em> Diagnosed timing paths that no implementation could close because I/O delays in the constraints exceeded the clock period. I first tried timing exceptions, then argued for realistic constraints instead.",
              "<em>Design for test.</em> Scan insertion found almost no scannable flops. I traced the cause to an architectural clock gate whose test enable wasn’t controllable, fixed the test-mode definition in the flow, and restored full scannability.",
              "<em>Timing closure.</em> Closed post-route setup with targeted path groups and ECO cell swaps (higher drive strength and faster cell variants), and automated the analysis with a small Python STA tool.",
              "<em>Physical cleanup.</em> Cleared antenna violations with diode insertion and layer hopping, max-transition and max-capacitance DRVs with ECO repeater insertion, and missing power-stripe vias found in rail analysis.",
              "<em>Exploration.</em> After closure I pushed for higher clock frequencies and set up Cadence Cerebrus, an ML-driven flow optimizer, distributing its scenarios across an LSF cluster and tuning its cost weights toward power. I also tried iSpatial physical synthesis and IR-drop analysis."
            ] },
            { h: "Results" },
            { chart: {
              kind: "hbar",
              caption: "Selected PPA changes, relative to each project’s starting point (signs as measured; lower power and area and higher slack are better)",
              unit: "%",
              signed: true,
              data: [
                ["Project 1 · power", -46.3],
                ["Project 1 · area", -5.3],
                ["Project 1 · critical-path slack", 6.1],
                ["Project 2 · power, my flow", -5.2],
                ["Project 2 · power, Cerebrus", -12.1],
                ["Project 2 · area", -3.2]
              ]
            } },
            { p: "I also raised the second project’s clock from 50 to 200&thinsp;MHz and signed off a DRC-clean database. I presented the work, with the case studies above, at the team’s final design review." },
            { h: "Tools" },
            { table: {
              caption: "Tools used",
              head: ["Stage", "Tools"],
              rows: [
                ["Synthesis and DFT", "Cadence Genus, iSpatial"],
                ["Place and route, ECO", "Cadence Innovus"],
                ["Power and IR-drop analysis", "Cadence Voltus"],
                ["Flow optimization", "Cadence Cerebrus, LSF"],
                ["Scripting", "Tcl, Python, flow templates (YAML)"]
              ]
            }, wrap: true }
          ],
          links: []
        }
      ]
    },

    /* --------------------------------------------------------------- research */
    research: {
      org: "Next Generation Networks and Systems Lab",
      role: "Undergraduate Researcher",
      where: "UT Austin",
      when: "Jul. 2025 – present",
      abstract:
        "In the lab I work where wireless systems meet GPUs: running neural networks inside a real-time 5G stack, building simulation tools, and testing learned policies on real radios.",
      intro: "Four threads of work in the lab, each on its own page. Citations in the text point to the list below.",
      pages: [
        {
          id: "jscm",
          short: "AI-native 6G demo",
          title: "AI-Native CSI Feedback, Live on Real Radios",
          meta: "OpenAirInterface, CUDA / TensorRT, USRP X410 · with InterDigital · 2026",
          abstract:
            "With InterDigital, the lab built a live hardware demo of <em>JSCM</em> closed-loop channel feedback, in which a neural network replaces the codebook a phone uses to tell the base station what its channel looks like. We presented it at the Brooklyn 6G Summit [<a href=\"#research\">2</a>]. My part was getting the neural networks to run inside the real-time 5G stack.",
          body: [
            { h: "The idea" },
            { p: "In today’s 5G, a phone reports the downlink channel to the base station as an index into a standard codebook (Type-I). When the uplink gets noisy, that report is lost and throughput falls off a cliff. JSCM instead has a neural encoder on the phone turn its channel estimate into analog latents that ride on the same uplink resource, and a decoder at the base station rebuild the precoder from them. As the uplink degrades, the precoder gets noisier rather than disappearing, so throughput slopes down instead of collapsing." },
            { anim: "jscm", caption: "One cycle of the closed loop (top), and the comparison the demo is built to show (bottom). Both phones share one emulated channel and one feedback budget; only the encoding differs. The curves are schematic, not measurements." },
            { h: "The testbed" },
            { p: "The base station and the phone each run on their own host and drive a USRP X410 software radio. Between the radios, a Keysight PROPSIM FS16 channel emulator plays back channels ray-traced in Keysight RaySim from a 3D scene of central Helsinki, so every run sees the same realistic city multipath, for up to four users." },
            { table: {
              caption: "Testbed hardware",
              head: ["Part", "What it is"],
              rows: [
                ["Hosts (base station and UE)", "NVIDIA RTX A4000 GPU, 20-core Intel Xeon W7-2475X, Mellanox ConnectX-6 network card"],
                ["Radios", "NI / Ettus USRP X410 software-defined radios"],
                ["Channel", "Keysight PROPSIM FS16 emulator, four UEs and four antennas"],
                ["Scene", "Channel impulse responses ray-traced in Keysight RaySim from a Helsinki city model"],
                ["Stack", "OpenAirInterface 5G, with the networks running in CUDA / TensorRT"]
              ]
            }, wrap: true },
            { figs: [{ src: "assets/img/raysim-helsinki.jpg", caption: "The RaySim scene: ray paths from the base station on a rooftop to four users in a Helsinki square. These channels are what the emulator replays between the radios.", wide: true, ratio: "1400/1000" }] },
            { h: "My part" },
            { list: [
              "Integrating C hooks into the OpenAirInterface physical layer, with lock-free ring buffers between the real-time stack and CUDA / TensorRT inference, so the encoder and decoder run inside the loop without stalling it.",
              "Working to the budget: the latents fit in 64 complex resource elements of one PUCCH format-2 report, and a full closed loop takes about 5&thinsp;ms, set mostly by waiting for TDD uplink and downlink slots rather than by compute."
            ] }
          ],
          links: []
        },
        {
          id: "utsim",
          short: "UtSIM",
          title: "UtSIM: Wireless Coverage in a Real City",
          meta: "Python, NVIDIA Sionna RT · teaching tool",
          abstract:
            "UtSIM is an interactive tool I built on NVIDIA Sionna RT. You place base stations on a map of the UT Austin campus, set transmit power, noise floor, SNR threshold and carrier frequency, and it ray-traces coverage through the actual buildings. It is now used as a teaching aid in undergraduate wireless courses.",
          body: [
            { figs: [{ src: "assets/video/utsim-demo.mp4", type: "video", controls: true, poster: "assets/img/utsim-poster.jpg", caption: "UtSIM demo: placing base stations on campus, changing radio parameters, and computing coverage with Sionna RT.", wide: true, ratio: "1280/658" }] },
            { h: "Why ray tracing" },
            { p: "Textbook path-loss formulas treat a city as an average. Ray tracing follows actual reflections and diffractions off actual buildings, so students can see why a base station on one corner covers a quad while one across the street leaves it dark, and how coverage shrinks as the carrier frequency rises." }
          ],
          links: []
        },
        {
          id: "covert",
          short: "Learning covert links",
          title: "Learning Covert Communication in a Digital Twin",
          meta: "Reinforcement learning, Sionna, USRP · co-author · 2026",
          abstract:
            "Covert communication means sending a message without an eavesdropper being able to detect or decode it. I co-authored a paper [<a href=\"#research\">1</a>] in which a reinforcement-learning policy learns how to transmit covertly inside a digital twin of the radio environment, and is then deployed on a hardware-in-the-loop testbed built from USRPs and a channel emulator.",
          body: [
            { h: "Why a digital twin" },
            { p: "A learned policy needs thousands of trials, and running them over the air is slow and hard to repeat. A digital twin, a ray-traced copy of the real site, lets the policy train safely and quickly on realistic channels. The same channels then drive a channel emulator wired to real radios, which tests whether what was learned in simulation survives real hardware." }
          ],
          links: []
        },
        {
          id: "superposition",
          short: "Hiding in interference",
          title: "Covert Communication by Shaping Interference",
          meta: "Physical-layer security, beamforming, Sionna, USRP · ongoing",
          abstract:
            "Ongoing work on physical-layer security: instead of encrypting a message, shape what the radio transmits so that only the intended receiver can make sense of it. A transmitter sends its message on top of deliberately structured interference, aimed so that the interference cancels where the receiver is and drowns the signal out everywhere else, even for eavesdroppers whose positions it does not know.",
          body: [
            { anim: "cover", caption: "The idea, drawn for a two-antenna transmitter (Alice). The message (solid) is beamformed toward Bob; the interference (wavy) is sent with a null pointed at Bob. Bob hears the message cleanly, while listeners in other directions (Willies) hear it buried under interference. The patterns are those of an ideal two-element array, for illustration only." },
            { h: "The questions" },
            { list: [
              "How should the message and the interference be shaped so the message gets through only at the intended receiver?",
              "Does that still hold when the transmitter’s view of the channel is imperfect, and when real multipath from buildings bends the interference out of shape?",
              "Can a learning-based optimizer find good transmit settings from data, using a digital twin as a safe, realistic place to train before going on air?"
            ] },
            { h: "What I have learned" },
            { list: [
              "<em>Beamforming and null steering:</em> how a few antennas with the right phases add a signal up in one direction and cancel it in another, and how sharp, or fragile, those nulls are.",
              "<em>The sim-to-real gap:</em> a null that is perfect in simulation can fill in on hardware from channel-estimation error and radio impairments, so ideas have to be checked on real radios, not only in simulation.",
              "<em>Working across the stack:</em> moving between ray-traced simulation in Sionna, channel-emulator testbeds and software radios, and keeping all three describing the same scene."
            ] }
          ],
          links: []
        }
      ],
      /* Replace with the real citations once they're public. */
      publications: [
        "Co-author. Digital-twin reinforcement learning for covert wireless communication. <em>Submitted to IEEE MILCOM</em>, 2026.",
        "Conference presentation (live demonstration). UT Austin and InterDigital, <em>6G@UT demo</em>: AI-native closed-loop CSI feedback on a hardware testbed. <em>Brooklyn 6G Summit</em>, 2026."
      ]
    },

    /* --------------------------------------------------------------- projects */
    projects: {
      intro: "Five projects, from logic gates to GPUs, each with a short breakdown of what it is, how it works, and what came out of it; then a page of smaller projects and hackathons.",
      pages: [
        {
          id: "wavesim",
          short: "WaveSim",
          title: "WaveSim: A GPU-Accelerated 3D Acoustic Wave Simulator",
          meta: "C++17, CUDA, Python · ECE 379K team project · Sep. – Dec. 2026",
          abstract:
            "WaveSim simulates sound spreading through a closed 3D room: pulses expand, reflect off the walls and interfere. The same physics runs four ways (a serial CPU reference, a multithreaded CPU version, CUDA on an NVIDIA A100, and a hybrid in which the CPU and GPU each own part of the room) so we could measure exactly how much parallel hardware buys, and prove every version gives the same answer. I worked across all of it, mainly the CPU and GPU code.",
          key: [
            ["35×", "faster than one CPU core, end to end, at 256³"],
            ["5.4×", "faster end to end at 128³ (target: 5×)"],
            ["87×", "faster inside the simulation loop at 128³"],
            ["2.6 × 10⁻⁶", "maximum relative error against the CPU"]
          ],
          body: [
            { anim: "wave3d", caption: "A 44³ version of the WaveSim update running live in your browser: pressure on three orthogonal slices through the room, positive in one color and negative in the other. Pulses expand, reflect off the rigid walls and interfere. Drag to turn the box; click to fire a new pulse." },
            { h: "The physics" },
            { p: "Pressure obeys the wave equation. Finite-difference time-domain (FDTD) leapfrog stepping with a 7-point Laplacian gives one update per cell per step:" },
            { eq: "<i>p</i><span class=ss><span><i>n</i>+1</span><span><i>ijk</i></span></span> = 2<i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span> − <i>p</i><span class=ss><span><i>n</i>−1</span><span><i>ijk</i></span></span> + <i>C</i><sup>2</sup> Δ<sub><i>h</i></sub><i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span>,&emsp; <i>C</i> = <i>c</i>Δ<i>t</i>/Δ<i>x</i> = 0.5" },
            { p: "The first two terms keep each cell moving the way it was going; the Laplacian pulls it toward its six neighbors. The scheme is stable only for <i>C</i> ≤ 1/√3 ≈ 0.577 in 3D; a test runs it at 0.6 and watches the checkerboard mode blow up. Our benchmark is 128³ = 2.1 million cells for 1,000 steps: 2.1 billion updates, with a 2&thinsp;kHz Ricker pulse as the source." },
            { live: true },

            { h: "Four backends, one kernel" },
            { list: [
              "<em>Shared physics.</em> The update, source and indexing live in one header compiled as <code>__host__ __device__</code>, so the CPU and GPU cannot disagree on the formula; neighbors are summed in a fixed order so both round alike.",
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

            { h: "Mapping onto the A100" },
            { table: {
              caption: "The CUDA solver at 128³",
              head: ["Design choice", "Why"],
              rows: [
                ["One thread per cell, 32×4×4 blocks, 4,096 blocks", "x is innermost, so a warp reads 32 consecutive floats: one 128-byte coalesced load"],
                ["Three 8.4&thinsp;MB fields stay on the GPU", "25&thinsp;MB fits in the 40&thinsp;MB L2, so neighboring rows are reused; nothing crosses PCIe between steps"],
                ["Two kernels per step on one stream", "stream order replaces synchronization; the host just rotates three pointers"],
                ["Read-only inputs, one writer per cell", "race-free with no atomics; coincident sources are summed by one thread in CPU order"],
                ["Shared <code>update_cell()</code>", "the CPU and GPU compile the same formula and sum neighbors in the same order"]
              ]
            }, wrap: true },
            { p: "The kernel does about 11 floating-point operations for every 12 bytes it moves, roughly 0.9 flops per byte against the 12.5 the A100 needs to be compute-bound, so it is limited by memory bandwidth. Nsight Compute agreed: memory throughput at 63% of peak against 53% for the SMs, about 600&thinsp;GB/s from DRAM, a 59% L2 hit rate and 78% achieved occupancy." },
            { h: "The hybrid step" },
            { list: [
              "Launch the GPU’s slab asynchronously.",
              "Meanwhile the CPU updates its own slab, the bottom <i>N</i> layers.",
              "Wait for the GPU, then swap one boundary plane each way (64&thinsp;KB at 128³) into the other side’s ghost layer."
            ] },
            { p: "Only the current field’s ghosts need refreshing, because the update reads neighbors only from “now” and reads “prev” only at the cell itself." },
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
            { table: {
              caption: "Where the GPU’s 526&thinsp;ms goes at 128³",
              head: ["Phase", "Time", "Share"],
              rows: [
                ["CUDA context, allocation, zeroing, sources", "490.9 ms", "93.3%"],
                ["1,000 synchronized steps", "32.5 ms", "6.2%"],
                ["Final copy to host", "2.8 ms", "0.5%"]
              ]
            } },
            { chart: {
              caption: "Multithreaded CPU speedup over the serial solver at 128³, by worker count",
              unit: "×",
              data: [["1", 0.87], ["2", 1.72], ["4", 3.4], ["8", 6.48], ["16", 11.2], ["32", 16.48]]
            } },
            { p: "Both proposal targets were met. The interesting part is where the time went: CUDA start-up was 93% of the GPU’s 526&thinsp;ms at 128³, so a 64³ grid actually ran faster on the CPU while 256³ won by 35×, a textbook case of Amdahl’s law. The hybrid was correct, and Nsight Systems showed the CPU and GPU overlapping 99.6% of the time, but one CPU core simply cannot keep pace with the A100, so GPU-only remained the fast path. Moving from 8×8×8 to 32×4×4 blocks cut stepping time 29% through better coalescing, even though occupancy fell slightly. The threaded CPU stopped scaling near 32 workers because the per-step barrier grew to a third of each worker’s time." }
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
            { figs: [{ src: "assets/img/soc-arch.jpg", caption: "System architecture. Gray blocks were provided; the colored blocks are my design, and the dashed teal box is what was synthesized and placed-and-routed.", wide: true, plate: true }] },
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
          id: "cpu8",
          short: "8-bit CPU",
          title: "An 8-bit CPU from Logic Gates",
          meta: "Logisim · personal project · May – Jul. 2025",
          abstract:
            "An 8-bit computer designed in Logisim from the bottom up, with its own instruction set and assembly language, worked out one abstraction layer at a time from latches to a stored-program design.",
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
            { h: "How it is designed to run" },
            { list: [
              "A stepper divides each instruction into fetch and execute steps. On each step the decoder enables exactly one register onto the shared bus and latches one or more registers off it.",
              "The instruction register’s opcode selects ALU operations, loads and stores, and jumps; comparison flags drive conditional branches, enough to write loops in the custom assembly language.",
              "Programs are meant to be entered into RAM and stepped clock by clock, with the bus, registers and flags visible at every step."
            ] },
            { anim: "cpu8", caption: "The datapath, running one instruction. Each stepper step enables one part onto the shared bus and sets another from it: two fetch steps bring the instruction into IR, the decoder picks the operation, and the execute steps bring the operand into TMP and add it to the accumulator, setting the flags. Values are illustrative; the cycle repeats with a new operand." }
          ],
          links: [["Source (Logisim files)", "https://github.com/ecflorui/computerSim"]]
        },
        {
          id: "tanks",
          short: "TI-Tanks",
          title: "TI-Tanks: A Two-Player Game on a Microcontroller and Custom PCB",
          meta: "C++, ARM assembly, KiCad · ECE 319H, with a partner · Mar. – May 2025",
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
            { figs: [
              { src: "assets/img/robot.jpg", caption: "The robot: laser-cut wood chassis, 3D-printed intake, IR distance sensors up front, and the ESP32 and motor driver under a breadboard harness." },
              { src: "https://www.youtube.com/watch?v=dDdF2ivEGGc", type: "embed", caption: "Robotathon 2024 competition footage (opens YouTube).", ratio: "1280/964", poster: "assets/img/robot.jpg" }
            ] }
          ],
          links: [["Source code", "https://github.com/cjvb/kinscookers"], ["Competition video", "https://www.youtube.com/watch?v=dDdF2ivEGGc"]]
        },
        {
          id: "small",
          short: "Smaller projects",
          title: "Smaller Projects and Hackathons",
          meta: "C++, Python, TypeScript · 2024 – 2025",
          abstract:
            "Three shorter projects: one of the first full programs I wrote, and two hackathon builds with friends. Each is a quick sketch of what it does and how it was made.",
          body: [
            { h: "Fish n’ Ships: generating a world" },
            { p: "One of the first full projects I built, as the spring practicum for Advanced Computer Science at LASA, with a partner. The goal was a game set on an ocean of islands, so the first job was generating the world. We tried two methods in C++ with SFML. A <em>cellular automaton</em> starts from random noise and smooths it into coastlines: an empty cell becomes land when at least six of its eight neighbors are land, and land erodes to water when three or fewer are. <em>Perlin noise</em>, summed over seven octaves, gives smoother, more natural terrain, which we cut at fixed heights into ocean, beach, land and mountain." },
            { anim: "fish", caption: "Both generators re-run live in your browser on the project’s 100 × 60 grid: random seed, five automaton generations, then a fresh Perlin map. The ships and fish are a sketch of the game the world was built for. Each cycle uses a new seed." },
            { h: "RecipEase: recipes from what is in your kitchen" },
            { p: "My first hackathon, HackTX 2024, with a team of four in 25 hours. You sign in, pick the ingredients you have, your dietary restrictions and a cuisine, and RecipEase suggests recipes, each with step-by-step instructions and nutrition information. A pantry remembers your ingredients between visits. Built in Python with Streamlit for the interface and sign-in, Groq’s LLM API to generate the recipes, and SQLite for users and history; we also started a TensorFlow model for adding pantry items from a photo." },
            { h: "WaveWeaver: an AI DJ in the browser" },
            { p: "A web audio mixer built at RecordHacks with a team of four. Upload a song and Demucs, a deep-learning model, separates it into stems (vocals, drums, bass and the rest); WaveWeaver then shows them as a multitrack waveform you can shift in time, loop, and mix with volume envelopes. The front end is Next.js and TypeScript with wavesurfer-multitrack, and a Node.js / Express back end runs the separation jobs. The hard parts were keeping separated stems in sync during playback and keeping large audio files responsive in the browser." },
            { figs: [
              { src: "https://www.youtube.com/watch?v=eCUqaLGWe8o", type: "embed", caption: "RecipEase demo (opens YouTube).", ratio: "16/9", poster: "https://i.ytimg.com/vi/eCUqaLGWe8o/hqdefault.jpg" },
              { src: "https://www.youtube.com/watch?v=V9JlmdZsntE", type: "embed", caption: "WaveWeaver demo (opens YouTube).", ratio: "16/9", poster: "https://i.ytimg.com/vi/V9JlmdZsntE/hqdefault.jpg" }
            ] }
          ],
          links: [
            ["Fish n’ Ships source", "https://github.com/ecflorui/Fish-n-Ships"],
            ["RecipEase source", "https://github.com/stationarybird/RecipEase"],
            ["RecipEase on Devpost", "https://devpost.com/software/recipease-86fq2s"],
            ["WaveWeaver source", "https://github.com/ecflorui/waveweaver"],
            ["WaveWeaver on Devpost", "https://devpost.com/software/waveweaver"]
          ]
        }
      ]
    },

    skills: [
      ["Languages", "C, C++, CUDA, Python, Verilog, SystemVerilog, VHDL, Tcl, Bash, ARM assembly"],
      ["EDA tools", "Genus, Innovus, Cerebrus, Voltus, Tempus, Design Compiler, VCS, Vivado, Logisim, KiCad"],
      ["Methods", "STA, floorplanning, CTS, place & route, DFT scan insertion, ECO, DRC signoff"],
      ["Parallel computing", "CUDA, multithreading, Nsight Systems / Compute, TensorRT, PyTorch"],
      ["Embedded", "MSPM0 (Cortex-M0+), ESP32, SPI, I²C, ADC/DAC, interrupts"],
      ["Other", "Git, LSF, Slurm, Flowkit, Linux"]
    ],

    contact: {
      text: "I’m looking for internships and new-graduate roles in digital design, physical design, and GPU or CPU architecture. Email is the best way to reach me."
    }
  }
};
