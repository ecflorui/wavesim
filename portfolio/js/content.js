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
  title: "Krish Singh · Electrical & Computer Engineering, UT Austin",
  url: "https://singhkrish.com/",                // used by tools/build-pages.js
  part: "KS-2027",
  tagline: ["ECE at UT Austin", "digital and physical design", "graduating Dec. 2027"],
  affiliation: "Electrical & Computer Engineering · The University of Texas at Austin",
  email: "cout.krishsingh@gmail.com",
  cv: "assets/resume.pdf",                       // drop your PDF here
  links: [
    ["GitHub", "https://github.com/ecflorui"],
    ["LinkedIn", "https://www.linkedin.com/in/krishsingh2006/"]
  ],
  caption: "A 48-pin chip package. Six of the pins open sections of this site. Click one, or drag the chip to spin it.",

  /* The six navigation pins, in order. `id` must match a key in `sections`. */
  pins: [
    ["about", "About", "background & coursework"],
    ["experience", "Experience", "Longhorn Silicon · Cadence"],
    ["research", "Research", "AI-native 6G · GPU tools"],
    ["projects", "Projects", "chips, simulators, GPU code"],
    ["skills", "Skills", "tools & languages"],
    ["contact", "Contact", "email, LinkedIn, CV"]
  ],

  sections: {
    /* ------------------------------------------------------------------ about */
    about: {
      abstract: [
        "I’m an Electrical and Computer Engineering student at The University of Texas at Austin. I like working close to the hardware: physical design and timing closure for digital chips, design for test, GPU computing, and computer architecture.",
        "In summer 2026 I interned at Cadence as a digital IC designer, taking designs from RTL to a signed-off layout. Since fall 2026 I’ve been on the physical design team at Longhorn Silicon, where I added scan test to a neural-processing chip that students are building."
      ],
      seeking: "internships and new-graduate roles in digital design, physical design, and GPU or CPU architecture.",
      terms: "VLSI, physical design, static timing analysis, design for test, CUDA, computer architecture",
      portrait: { src: "assets/img/portrait.jpg", caption: "The author." },
      education: [
        ["The University of Texas at Austin", "B.S. Electrical & Computer Engineering", "Dec. 2027"]
      ],
      /* Math and engineering courses taken at UT (no credit by exam). */
      courses: {
        caption: "Math and engineering courses at UT Austin",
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
      intro: "I’ve worked on chip implementation in two places: a student team that builds real chips, and a summer internship at Cadence.",
      pages: [
        {
          id: "longhorn",
          short: "Longhorn Silicon",
          title: "Longhorn Silicon: Scan Test for a Neural-Processing Chip",
          role: "Physical Design Team",
          where: "UT Austin",
          when: "Fall 2026 – present",
          abstract:
            "Longhorn Silicon is a student organization at UT Austin that takes real chip designs to tape-out. Since fall 2026 the team has been implementing Google’s open-source <em>CoralNPU</em> neural-processing core on the SkyWater 130&thinsp;nm process, as part of ChipFoundry’s Double-Wide OpenFrame multi-project wafer, using Cadence Genus and Innovus. I worked on design for test. I added scan to the synthesis flow so a tester can load and read every flip-flop on the chip, then measured what that costs in area, power, timing and routing.",
          body: [
            { h: "What scan does" },
            { p: "Scan puts a 2-to-1 multiplexer in front of each flip-flop. Normally the flop loads its usual data. When <code>scan_en</code> is high, it loads the previous flop’s output instead, which links the registers on the chip into long shift registers. A tester can then shift a pattern in, pulse the clock once to capture how the logic responds, and shift the result back out. Automatic test-pattern generation (ATPG) tools use this to find manufacturing defects." },
            { anim: "scan", caption: "A scan chain at work. While SE = 1, each clock moves the test pattern one flop down the chain. One clock with SE = 0 captures the logic’s response in every flop. The response then shifts out as the next pattern shifts in." },

            { h: "What I did" },
            { list: [
              "I added scan to both synthesis stages in Genus: generic synthesis and iSpatial physical synthesis. Each stage’s script got three additions: the DFT setup, the scan insertion itself, and a scan-DEF export so placement can reorder the chains.",
              "In the first run, only 0.5% of the flops could be scanned. The cause was in the RTL: the clock gates had their test-enable pin tied to 0. Since 98.6% of the core is clock-gated, almost every flop lost its clock in shift mode. I rewired those pins to the new <code>scan_en</code> port inside Genus, without touching the RTL, and coverage went to 100%.",
              "I connected 92,325 flops into 8 chains with no DFT rule violations, and wrote Python and Tcl scripts to pull placement density, utilization changes and chain routes out of the tools for review.",
              "I compared the result with the original design without DFT (the “golden” design) and wrote it up for the team’s design review. I also listed what’s left: a plan for sharing scan pins with GPIOs, place-and-route on the DFT netlist, another IR-drop analysis, and ATPG."
            ] },
            { chart: {
              kind: "bar",
              caption: "Share of flip-flops that can be scanned, over two synthesis runs and then physical synthesis. In run 1 the clock gates’ test enable was tied off; after that it was driven by <code>scan_en</code>",
              unit: "%",
              max: 100,
              data: [["Run 1", 0.5], ["Run 2", 100], ["Physical", 100]]
            } },
            { chart: {
              kind: "hbar",
              caption: "Flops in each scan chain, which is also how many clocks it takes to shift in one test pattern. Five balanced chains run on the core clock, and three short ones cover the other clocks",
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
            { p: "Scan went in cleanly and timing didn’t change. It costs about 6% more area, mostly in blocks with a lot of registers, like the matrix engine’s register files. It also adds about 12% to estimated power, which matters more because power integrity was already the tightest part of the design. Routing congestion went up slightly and evenly, with no new hotspots. Genus already orders the chains by placement (11–18&thinsp;µm between neighboring flops, about 1.5&thinsp;m of scan wire in total), so reordering them later won’t gain much." },
            { figs: [
              { src: "assets/img/dft-die.jpg", caption: "All eight scan chains drawn on the placed chip. Each long chain winds through two to five regions of the core.", plate: true },
              { src: "assets/img/dft-util.jpg", caption: "Change in placement utilization after adding DFT. The extra area is spread across the core instead of piling up in one spot.", plate: true }
            ] },
            { chart: {
              kind: "hbar",
              caption: "How much each block’s cell area grew after adding scan. Blocks with lots of registers grew the most, and blocks that are mostly logic barely changed",
              unit: "%",
              data: [["matrix-engine registers", 21.6], ["processing-element array", 11.6], ["matrix engine", 10.4], ["vector back end", 7.4], ["vector divider", 5.2], ["vector dispatch", 1.2], ["vector permute / reduce", 0.8]]
            } },
            { p: "The CoralNPU RTL, the wrapper and the rest of the implementation flow are the work of the wider team. This page only covers my DFT work." }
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
        "I work where wireless systems meet GPUs. That means running neural networks inside a real-time 5G stack, building simulation tools, and testing learned policies on real radios.",
      intro: "I’ve worked on four things in the lab, and each has its own page. The numbers in brackets refer to the list at the bottom.",
      pages: [
        {
          id: "jscm",
          short: "AI-native 6G demo",
          title: "AI-Native CSI Feedback, Live on Real Radios",
          meta: "OpenAirInterface, CUDA / TensorRT, USRP X410 · with InterDigital · 2026",
          abstract:
            "Our lab worked with InterDigital to build a live hardware demo of <em>JSCM</em>, a new way for a phone to send channel feedback. Today a phone describes its channel to the base station using a fixed codebook, and in our demo a neural network does that job instead. We presented it at the Brooklyn 6G Summit [<a href=\"#research\">2</a>]. My part was getting the neural networks to run inside the real-time 5G stack.",
          body: [
            { h: "The idea" },
            { p: "In today’s 5G, a phone reports its downlink channel to the base station by picking an entry from a standard codebook (Type-I). If the uplink gets too noisy, that report is lost and throughput drops sharply. With JSCM, a neural encoder on the phone turns its channel estimate into analog values, called latents, and sends them over the same uplink resource. A decoder at the base station uses them to rebuild the precoder. As the uplink gets worse, the precoder gets noisier but doesn’t disappear, so throughput falls gradually instead of all at once." },
            { anim: "jscm", caption: "Top: one cycle of the feedback loop. Bottom: the comparison the demo is built to show. Both phones share one emulated channel and the same feedback budget, and only the encoding is different. The curves are illustrations, not measurements." },
            { h: "The testbed" },
            { p: "The base station and the phone each run on their own computer with a USRP X410 software radio. Between the radios sits a Keysight PROPSIM FS16 channel emulator. It plays back channels that were ray-traced in Keysight RaySim from a 3D model of central Helsinki, so every run sees the same realistic city channel, with up to four users." },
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
            { figs: [{ src: "assets/img/raysim-helsinki.jpg", caption: "The RaySim scene, with ray paths from a rooftop base station to four users in a Helsinki square. The emulator replays these channels between the radios.", wide: true, ratio: "1400/1000" }] },
            { h: "My part" },
            { list: [
              "I added C hooks to OpenAirInterface’s physical layer, with lock-free ring buffers between the real-time stack and the CUDA / TensorRT inference. This lets the encoder and decoder run inside the loop without slowing it down.",
              "Everything has to fit a tight budget. The latents have to fit in the 64 complex resource elements of one PUCCH format-2 report. A full loop takes about 5&thinsp;ms, and most of that is spent waiting for TDD uplink and downlink slots, not computing."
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
            "UtSIM is an interactive tool I built on NVIDIA Sionna RT. You place base stations on a map of the UT Austin campus and set the transmit power, noise floor, SNR threshold and carrier frequency. It then traces rays through the actual buildings to show your coverage. It’s now used to teach undergraduate wireless courses.",
          body: [
            { figs: [{ src: "assets/video/utsim-demo.mp4", type: "video", controls: true, poster: "assets/img/utsim-poster.jpg", caption: "UtSIM demo: placing base stations on campus, changing the radio settings, and computing coverage with Sionna RT.", wide: true, ratio: "1280/658" }] },
            { h: "Why ray tracing" },
            { p: "Textbook path-loss formulas treat a city as an average. Ray tracing follows real reflections and diffractions off real buildings. Students can see why a base station on one corner covers a whole quad while one across the street leaves it dark, and how coverage shrinks as the carrier frequency goes up." }
          ],
          links: []
        },
        {
          id: "covert",
          short: "RL for covert wireless",
          title: "Learning Covert Communication in a Digital Twin",
          meta: "Reinforcement learning, Sionna, USRP · co-author · 2026",
          abstract:
            "Covert communication means sending a message so that an eavesdropper can’t detect or decode it. I co-authored a paper [<a href=\"#research\">1</a>] where a reinforcement-learning policy learns to do this inside a digital twin of the radio environment. We then ran the trained policy on a testbed with real USRP radios and a channel emulator.",
          body: [
            { h: "Why a digital twin" },
            { p: "A policy needs thousands of trials to learn, and running those over the air is slow and hard to repeat. A digital twin is a ray-traced copy of the real site, so the policy can train on it quickly, safely and on realistic channels. We then play the same channels through an emulator connected to real radios, to see if what it learned in simulation still works on hardware." }
          ],
          links: []
        },
        {
          id: "superposition",
          short: "Interference shaping",
          title: "Covert Communication by Shaping Interference",
          meta: "Physical-layer security, beamforming, Sionna, USRP · ongoing",
          abstract:
            "This is ongoing work on physical-layer security. Instead of encrypting a message, we shape what the radio transmits so that only the intended receiver can make sense of it. The transmitter sends its message together with carefully designed interference. That interference cancels out where the receiver is and drowns out the message everywhere else, even for eavesdroppers whose locations we don’t know.",
          body: [
            { anim: "cover", caption: "The idea with a two-antenna transmitter (Alice). The message (solid) is aimed at Bob, and the interference (wavy) is sent so that it cancels in Bob’s direction. Bob hears the message clearly, while listeners in other directions (Willies) hear it buried in interference. The patterns are for an ideal two-antenna array and are only an illustration." },
            { h: "What we’re asking" },
            { list: [
              "How should we shape the message and the interference so the message only gets through to the intended receiver?",
              "Does it still work when the transmitter doesn’t know the channel perfectly, or when reflections off buildings distort the interference?",
              "Can a learning-based optimizer find good transmit settings from data, training in a digital twin before it goes on air?"
            ] },
            { h: "What I’ve learned" },
            { list: [
              "<em>Beamforming and null steering.</em> With the right phases, a few antennas can add a signal up in one direction and cancel it in another. I’ve also learned how sharp, and how fragile, those nulls are.",
              "<em>The gap between simulation and hardware.</em> A null that looks perfect in simulation can fill in on real hardware because of channel-estimation error and radio imperfections, so ideas have to be tested on real radios too.",
              "<em>Working across tools.</em> I move between ray-traced simulation in Sionna, channel emulators and software radios, and have to keep all three describing the same scene."
            ] }
          ],
          links: []
        }
      ],
      /* Replace with the real citations once they're public. */
      publications: [
        "Digital-twin reinforcement learning for covert wireless communication (co-author). <em>Submitted to IEEE MILCOM</em>, 2026.",
        "<em>6G@UT demo</em>: AI-native closed-loop CSI feedback on a hardware testbed (live demo and presentation, with InterDigital). <em>Brooklyn 6G Summit</em>, 2026."
      ]
    },

    /* --------------------------------------------------------------- projects */
    projects: {
      intro: "Five main projects, from logic gates to GPUs. Each page covers what I built, how it works and how it turned out. The last page has a few smaller projects and hackathons.",
      pages: [
        {
          id: "wavesim",
          short: "WaveSim",
          title: "WaveSim: A GPU-Accelerated 3D Acoustic Wave Simulator",
          meta: "C++17, CUDA, Python · ECE 379K team project · Sep. – Dec. 2026",
          abstract:
            "WaveSim simulates sound spreading through a closed 3D room, where pulses expand, bounce off the walls and interfere with each other. We ran the same physics four ways: on one CPU core, on many CPU threads, on an NVIDIA A100 with CUDA, and on a hybrid where the CPU and GPU each handle part of the room. That let us measure how much the parallel hardware really helps and check that every version gives the same answer. I worked on all of it, mainly the CPU and GPU code.",
          key: [
            ["35×", "faster than one CPU core overall, at 256³"],
            ["5.4×", "faster overall at 128³ (target: 5×)"],
            ["87×", "faster inside the simulation loop at 128³"],
            ["2.6 × 10⁻⁶", "maximum relative error against the CPU"]
          ],
          body: [
            { anim: "wave3d", caption: "A small 44³ version of WaveSim running live in your browser. The three slices show pressure inside the room, with positive in one color and negative in the other. Drag to turn the box, or click to send out a new pulse." },
            { h: "The physics" },
            { p: "Sound pressure follows the wave equation. We solve it with the finite-difference time-domain (FDTD) method, using leapfrog time steps and a 7-point Laplacian. Each cell gets one update per step:" },
            { eq: "<i>p</i><span class=ss><span><i>n</i>+1</span><span><i>ijk</i></span></span> = 2<i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span> − <i>p</i><span class=ss><span><i>n</i>−1</span><span><i>ijk</i></span></span> + <i>C</i><sup>2</sup> Δ<sub><i>h</i></sub><i>p</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span>,&emsp; <i>C</i> = <i>c</i>Δ<i>t</i>/Δ<i>x</i> = 0.5" },
            { p: "The first two terms keep each cell moving the way it was already going, and the Laplacian pulls it toward its six neighbors. In 3D this is only stable when <i>C</i> ≤ 1/√3 ≈ 0.577, so one of our tests runs it at 0.6 and checks that it blows up in a checkerboard pattern. Our benchmark is 128³ (2.1 million cells) for 1,000 steps, or 2.1 billion updates, with a 2&thinsp;kHz Ricker pulse as the source." },
            { live: true },

            { h: "Four versions, one kernel" },
            { list: [
              "<em>Shared physics.</em> The update, source and indexing code live in one header compiled as <code>__host__ __device__</code>, so the CPU and GPU always use the same formula. Neighbors are added in a fixed order so both round the same way.",
              "<em>Serial CPU.</em> The loops run k→j→i over an x-fastest layout, so memory is read in order, and three buffers rotate by swapping pointers. It does about 0.75 billion cell updates per second on one core, and every other version is checked against it.",
              "<em>CUDA.</em> Each cell gets one thread, in 32×4×4 blocks, so each warp reads 32 floats in a row with one coalesced load. The fields stay on the GPU for the whole run, and stream ordering means we don’t have to synchronize at every step.",
              "<em>Hybrid CPU–GPU.</em> We split the room along z. Each side keeps one extra “ghost” plane at the split, and the CPU and GPU step at the same time and swap one boundary plane each way per step. We could also run the split with two CPU halves, which had to match the serial solver bit for bit. That let us test it before using any GPU time.",
              "<em>Tools.</em> We wrote a test suite (zero field, symmetry, stability, reference values and split equivalence), a Slurm pipeline for collecting results on TACC’s Lonestar6, and a live browser view of the real C++ solver."
            ] },
            { figs: [
              { src: "assets/img/wavesim-1.jpg", caption: "One pulse after bouncing off the walls (a z-slice of the 3D field).", ratio: "1/1" },
              { src: "assets/img/wavesim-2.jpg", caption: "Two pulses interfering.", ratio: "1/1" },
              { src: "assets/img/wavesim-3.jpg", caption: "Above the stability limit, the checkerboard pattern takes over.", ratio: "1/1" }
            ] },

            { h: "Fitting it to the A100" },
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
            { p: "The kernel does about 11 floating-point operations for every 12 bytes it moves, or roughly 0.9 flops per byte. The A100 would need 12.5 to be limited by compute, so this code is limited by memory bandwidth. Nsight Compute agreed: memory throughput was at 63% of peak against 53% for the SMs, with about 600&thinsp;GB/s from DRAM, a 59% L2 hit rate and 78% achieved occupancy." },
            { h: "One step of the hybrid" },
            { list: [
              "Start the GPU on its part of the room.",
              "While it runs, the CPU updates its own part, the bottom <i>N</i> layers.",
              "Wait for the GPU, then copy one boundary plane each way (64&thinsp;KB at 128³) into the other side’s ghost layer."
            ] },
            { p: "Only the current field’s ghost planes need refreshing. The update reads neighbors only from “now”, and reads “prev” only at the cell itself." },
            { h: "Results" },
            { chart: {
              caption: "Overall A100 speedup over one EPYC core, by grid size (1,000 steps, including setup)",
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
            { p: "We met both targets from our proposal. The interesting part was where the time went. At 128³, starting up CUDA took 93% of the GPU’s 526&thinsp;ms. That’s why a 64³ grid ran faster on the CPU while a 256³ grid was 35× faster on the GPU, a textbook case of Amdahl’s law. The hybrid gave correct results, and Nsight Systems showed the CPU and GPU overlapping 99.6% of the time. But one CPU core can’t keep up with an A100, so GPU-only stayed the fastest. Switching from 8×8×8 to 32×4×4 blocks cut stepping time by 29% through better coalescing, even though occupancy dropped slightly. The threaded CPU version stopped scaling near 32 threads, because waiting at the end of each step grew to a third of each thread’s time." }
          ],
          links: [["Source code", "https://github.com/ecflorui/wavesim"]]
        },
        {
          id: "armsoc",
          short: "ARM SoC",
          title: "An ARM SoC with a Custom TinyML Accelerator",
          meta: "Verilog, VCS, Design Compiler, Innovus · ECE 460R, individual · Oct. – Nov. 2026",
          abstract:
            "A small system-on-chip that I took from RTL to a routed layout. I designed a dot-product accelerator for neural-network layers, then the bus and clocking needed to connect it to an ARM-2 processor we were given. That processor runs on two-phase clocks and has no wait or interrupt pin, which made connecting it the hard part.",
          body: [
            { figs: [{ src: "assets/img/soc-arch.jpg", caption: "System architecture. The gray blocks were provided and the colored ones are my design. I synthesized and placed-and-routed everything inside the dashed teal box.", wide: true, plate: true }] },
            { h: "The accelerator" },
            { p: "Software writes 32-bit words, each holding four signed bytes, into the activation and weight FIFOs. It then writes a command with the vector length and reads back a 32-bit result. It does all of this through five memory-mapped registers at 0x10000–0x10004." },
            { list: [
              "Three circular FIFOs (activations, weights and results), each 4 entries × 32 bits. They use synchronous resets because the 45&thinsp;nm library has no flops with asynchronous reset.",
              "A four-lane signed 8×8 multiply-accumulate unit. Four products go through an adder tree into a 32-bit accumulator, one pair of words per cycle.",
              "A control state machine (IDLE → LOAD → COMPUTE → DONE) that can hold one pending command, so a new one can arrive while another is running."
            ] },
            { h: "Integration" },
            { p: "The hard part was timing. One ARM cycle takes four system clocks, and the processor holds each bus access for all four. The accelerator acts on every clock edge, and there’s no way to tell the ARM to wait. Three parts of the design solve this." },
            { list: [
              "<em>Wishbone master and slave.</em> The master turns ARM bus accesses into Wishbone transactions. The slave uses address bit 16 to send each one to instruction memory or the accelerator. A <code>sent</code> flag makes sure each four-clock access causes one accelerator transfer instead of four.",
              "<em>Clock management unit.</em> A 2-bit counter generates glitch-free, non-overlapping clock phases. It also handles reset, so the latch-based core still sees clock pulses while it’s held in reset. When a FIFO is full, it stops the counter between pulses. That freezes the CPU mid-instruction while the accelerator keeps running.",
              "<em>Read-data hold register.</em> A test I wrote with two results exposed a race. The result FIFO moved on as soon as it was selected, so its output changed before the slower processor could read it. A register now captures the value and holds it for the rest of the access."
            ] },
            { figs: [{ src: "assets/img/soc-wave.jpg", caption: "Full-system simulation in DVE. The ARM program sends data, issues commands and reads the result, ending with R0 = 0x3F4C.", wide: true }] },
            { h: "Testing and layout" },
            { p: "Besides the two testbenches we were given, I wrote my own ARM assembly programs: a two-command test that reads the status when empty, and a stall test that fills a FIFO to show the CPU freezing. They caught four real design bugs, which I tracked down from the waveforms and fixed. I then synthesized the SoC in Design Compiler under three sets of constraints and placed and routed it in Innovus (floorplan, power ring, placement, NanoRoute)." },
            { table: {
              caption: "Synthesis of the full SoC hardware, 45&thinsp;nm",
              head: ["Run", "Clock", "Area", "Critical path", "Slack"],
              rows: [
                ["Unconstrained", "20 ns", "14,720", "4.31 ns", "+15.64 ns"],
                ["Area-optimized", "20 ns", "14,669", "4.31 ns", "+15.64 ns"],
                ["Timing-optimized", "3 ns", "16,475", "2.94 ns", "0.00 ns (met)"]
              ]
            } },
            { p: "The design met timing at 3&thinsp;ns (about 333&thinsp;MHz), using 12% more area. The bus and clock logic add about 1,400 area units but are never on the critical path. That path runs through the MAC’s multipliers and adder tree, so pipelining the MAC would be the next step." },
            { figs: [{ src: "assets/img/soc-layout.jpg", caption: "Routed layout of the SoC in Cadence Innovus.", ratio: "1026/890" }] },
            { p: "<em>Note.</em> The course provided the ARM core, memory model and two testbenches, and its rules don’t allow me to share the source code." }
          ],
          links: []
        },
        {
          id: "cpu8",
          short: "8-bit CPU",
          title: "An 8-bit CPU from Logic Gates",
          meta: "Logisim · personal project · May – Jul. 2025",
          abstract:
            "An 8-bit computer I designed in Logisim from the bottom up, with its own instruction set and assembly language. I worked through it one layer at a time, from latches up to a design that keeps its program in memory.",
          body: [
            { h: "From the bottom up" },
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
            { h: "How it’s designed to run" },
            { list: [
              "A stepper splits each instruction into fetch and execute steps. On each step, the decoder lets exactly one register drive the shared bus, and one or more others load from it.",
              "The opcode in the instruction register selects ALU operations, loads and stores, and jumps. Comparison flags control conditional branches, which is enough to write loops in the assembly language.",
              "Programs are meant to be loaded into RAM and stepped one clock at a time, with the bus, registers and flags visible at every step."
            ] },
            { anim: "cpu8", caption: "The datapath running one instruction. At each step, one part drives the shared bus and another loads from it. Two fetch steps bring the instruction into IR, and the decoder picks the operation. The execute steps then load the operand into TMP, add it to the accumulator and set the flags. The values are only examples, and each cycle uses a new operand." }
          ],
          links: [["Source (Logisim files)", "https://github.com/ecflorui/computerSim"]]
        },
        {
          id: "tanks",
          short: "TI-Tanks",
          title: "TI-Tanks: A Two-Player Game on a Microcontroller and Custom PCB",
          meta: "C++, ARM assembly, KiCad · ECE 319H, with a partner · Mar. – May 2025",
          abstract:
            "A top-down tank battle for two players, running on a TI MSPM0G3507 (Arm Cortex-M0+) with a color LCD, analog controls and sound. We put it together on a custom PCB we designed in KiCad.",
          body: [
            { h: "Gameplay" },
            { p: "Each player steers with a slide potentiometer and has three buttons: drive, fire and power-up. Bullets bounce off walls without slowing down and hurt anyone they hit, including whoever fired them. You can dash to dodge. Every few seconds each tank charges a random power-up (a speed boost, a shield or double-speed bullets), which lasts about ten seconds once you use it. There are ten maps, 1–7 hit points per player, start and end menus, and four languages: English, Spanish, Portuguese and French." },
            { figs: [{ src: "assets/img/tanks-sprites.png", caption: "The game’s sprites, drawn as 16-bit bitmaps: a tank, the bullet, shield and speed power-up icons, a heart and a bullet.", wide: true, ratio: "920/208", pixel: true }] },
            { h: "Hardware and firmware" },
            { list: [
              "<em>Display.</em> An ST7735R 160×128 color LCD, driven over SPI.",
              "<em>Input.</em> The ADC reads each slide pot for steering, and the buttons are GPIO switches.",
              "<em>Sound.</em> Effects for firing, hits and ready power-ups play through the internal 12-bit DAC from a SysTick interrupt.",
              "<em>Timing.</em> A 30&thinsp;Hz TimerG12 interrupt runs the game (movement, bullets and collisions) while the main loop redraws the screen. A state machine moves between the menu, game and end screens.",
              "<em>PCB.</em> A two-layer KiCad board that holds the microcontroller LaunchPad, LCD, both sets of controls, the audio circuit and the power-up LEDs."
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
            "An ESP32 robot you drive with a gamepad, with three autonomous modes. Our team, Kinsolving Problems, built it for Robotathon, a semester-long competition run by UT’s IEEE RAS, and took first place.",
          body: [
            { h: "System" },
            { list: [
              "<em>Controller.</em> An ESP32 running ESP-IDF with the Arduino core, paired with a Bluetooth gamepad through Bluepad32. The face buttons switch modes, and LEDs and a buzzer show what it’s doing.",
              "<em>Drive.</em> Two DC motors on a dual H-bridge driver with PWM speed control, plus a servo mechanism on the shoulder buttons.",
              "<em>Sensors.</em> An APDS-9960 color sensor over I²C, a QTR reflectance array for following lines, and two Sharp IR distance sensors for walls."
            ] },
            { h: "Modes" },
            { table: {
              caption: "Operating modes",
              head: ["Mode", "How it works"],
              rows: [
                ["Manual", "Arcade drive: the joystick’s x and y set the left and right motor speeds."],
                ["Color search", "Reads the floor color where it starts, drives until it sees a different one, then searches until it finds the first color again (by comparing RGB differences against a threshold)."],
                ["Line following", "Steers using calibrated reflectance readings. When the outer sensors see black, it makes a sharp turn until the center sensor finds the line again."],
                ["Wall following", "Uses the two IR distances to stay centered between walls, and backs up and turns into openings to get through the maze."]
              ]
            }, wrap: true },
            { figs: [
              { src: "assets/img/robot.jpg", caption: "The robot, with a laser-cut wood chassis, a 3D-printed intake, IR distance sensors in front, and the ESP32 and motor driver under the breadboard wiring." },
              { src: "https://www.youtube.com/watch?v=dDdF2ivEGGc", type: "embed", caption: "Footage from the Robotathon 2024 competition (opens YouTube).", ratio: "1280/964", poster: "assets/img/robot.jpg" }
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
            "Three shorter projects: one of the first full programs I built, and two hackathon projects I made with friends.",
          body: [
            { h: "Fish n’ Ships: generating a world" },
            { p: "This was one of the first full projects I did, built with a partner as the spring practicum for Advanced Computer Science at LASA. We wanted to make a game set on an ocean full of islands, so the first job was generating the world. We tried two methods in C++ with SFML. A <em>cellular automaton</em> starts from random noise and smooths it into coastlines: an empty cell becomes land when at least six of its eight neighbors are land, and land turns to water when three or fewer are. <em>Perlin noise</em>, added up over seven octaves, gives smoother, more natural terrain, which we split by height into ocean, beach, land and mountain." },
            { anim: "fish", caption: "Both methods running live in your browser on the project’s 100 × 60 grid: a random start, five automaton steps, then a new Perlin map. The ships and fish are a sketch of the game we had in mind. Every cycle makes a new world." },
            { h: "RecipEase: recipes from what’s in your kitchen" },
            { p: "My first hackathon was HackTX 2024, where four of us built this in 25 hours. You sign in, pick the ingredients you have, any dietary restrictions and a cuisine, and RecipEase suggests recipes with step-by-step instructions and nutrition information. It remembers your pantry between visits. We used Python with Streamlit for the interface and sign-in, Groq’s LLM API to write the recipes, and SQLite for users and history. We also started a TensorFlow model for adding pantry items from a photo." },
            { h: "WaveWeaver: an AI DJ in the browser" },
            { p: "A web audio mixer that four of us built at RecordHacks. You upload a song, and a deep-learning model called Demucs splits it into stems (vocals, drums, bass and the rest). WaveWeaver shows them as a multitrack waveform where you can shift, loop and mix them with volume envelopes. The front end uses Next.js, TypeScript and wavesurfer-multitrack, and a Node.js / Express back end runs the separation. The hard parts were keeping the stems in sync during playback and keeping the browser responsive with large audio files." },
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
