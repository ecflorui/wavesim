/* ==========================================================================
   CONTENT: every word on the site lives here.
   Strings may contain simple HTML (<em>, <b>, <sub>, <sup>, <a>).
   Media: a `src` that doesn't exist yet renders as an empty figure frame that
   names the path. Drop the file there and it appears.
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
  caption: "KS-2027 in a 48-lead quad flat package. Six of the leads are wired to the sections of this page. Select one, or drag to rotate.",

  /* The six navigation pins, in order. `id` must match a key in `sections`. */
  pins: [
    ["about", "About", "abstract & education"],
    ["experience", "Experience", "Cadence Design Systems"],
    ["research", "Research", "wireless & GPU systems"],
    ["projects", "Projects", "silicon, simulators, CUDA"],
    ["skills", "Skills", "tools & languages"],
    ["contact", "Contact", "correspondence"]
  ],

  sections: {
    about: {
      abstract:
        "I study Electrical and Computer Engineering at The University of Texas at Austin. My work sits between the transistor and the program: physical design and timing closure of digital ICs, GPU computing, and computer architecture. This summer at Cadence I took a mixed-signal SoC and a RISC-V core from RTL to a signed-off GDSII database on SkyWater 130&thinsp;nm. In the lab I build GPU-accelerated wireless systems. I am looking for roles in digital design, physical design, and GPU or CPU architecture.",
      terms: "VLSI, physical design, static timing analysis, design for test, CUDA, computer architecture",
      portrait: { src: "assets/img/portrait.jpg", caption: "The author." },
      education: [
        ["The University of Texas at Austin", "B.S. Electrical & Computer Engineering", "Dec. 2027", "3.95 / 4.00"]
      ],
      coursework: "VLSI Lab; Computer Architecture; Multithreading Architecture & Programming; Verilog HDL Lab."
    },

    experience: [
      {
        org: "Cadence Design Systems",
        role: "Digital IC Design Intern",
        where: "San Jose, CA",
        when: "May – Aug. 2026",
        items: [
          "Took a mixed-signal SoC (PLL, ADC, I/O-pad hard macros) through the full RTL-to-GDSII flow (Genus, Innovus) on the SkyWater 130&thinsp;nm PDK, cutting digital area 51% and power 45%.",
          "Closed timing on the 15K-instance CV32E40S RISC-V core from 50 to 200&thinsp;MHz using path-group optimization and ECO cell swaps, automating the flow with a Flowkit YAML/TCL pipeline and a custom Python STA tool.",
          "Implemented floorplanning, congestion-driven pin assignment, power planning, CTS and routing on the same core; restored missing power-stripe vias caught in Voltus rail analysis and cleared max-cap and max-tran DRVs with ECO repeater insertion.",
          "Signed off a DRC-clean database by clearing antenna and design-rule violations with diode insertion and layer hopping; restored full scannability by resolving 89 DFT clock-rule violations on the core's architectural clock gates.",
          "Tuned Cadence Cerebrus (an RL-based PPA optimizer) via parallel LSF sweeps and cost-function weighting to cut power and area by about 9% each; presented PPA results in engineering design reviews."
        ],
        table: {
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
        },
        figures: [{ src: "assets/img/cadence-layout.jpg", caption: "Routed layout of the core (screenshot to add)." }]
      }
    ],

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

    projects: [
      {
        id: "wavesim",
        title: "A GPU-Accelerated 3D Acoustic Wave Simulator",
        meta: "C++, CUDA · Sep. – Dec. 2026 · team of four",
        abstract:
          "A finite-difference time-domain (FDTD) solver for the 3D acoustic wave equation with serial, multithreaded, GPU and hybrid CPU–GPU backends behind one solver interface and one stencil kernel. I wrote the CPU reference and unit tests and designed the hybrid domain decomposition, which overlaps CPU and GPU work and exchanges ghost planes every step; the split matches the serial solver bit for bit.",
        equation:
          "<i>u</i><span class=ss><span><i>n</i>+1</span><span><i>ijk</i></span></span> = 2<i>u</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span> − <i>u</i><span class=ss><span><i>n</i>−1</span><span><i>ijk</i></span></span> + <i>C</i><sup>2</sup> Δ<sub><i>h</i></sub><i>u</i><span class=ss><span><i>n</i></span><span><i>ijk</i></span></span>,&emsp; <i>C</i> = <i>c</i>Δ<i>t</i>/Δ<i>x</i>",
        table: {
          caption: "Speedup over one AMD EPYC core, NVIDIA A100",
          head: ["Measurement", "Speedup"],
          rows: [["Stencil kernel", "87×"], ["End to end", "5.4×"], ["End to end, larger grids", "35×"]]
        },
        items: ["Profiled with Nsight Systems and Nsight Compute and reshaped thread blocks for coalesced memory access."],
        live: true,
        figures: [
          { src: "assets/img/wavesim-1.png", caption: "Live view of a single pulse." },
          { src: "assets/img/wavesim-2.png", caption: "Two interfering pulses." }
        ],
        links: [["Source code", "https://github.com/ecflorui/wavesim"]]
      },
      {
        id: "armsoc",
        title: "An ARM SoC with a Custom TinyML Accelerator",
        meta: "Verilog, Design Compiler, Innovus · Oct. – Nov. 2026",
        abstract:
          "A dot-product accelerator in Verilog (input FIFOs, a signed 8-bit MAC and a control FSM), integrated with an ARM-2 core through a custom Wishbone bus controller and a clock management unit that provides two-phase clocks and clock-gated CPU stalls. Verified with VCS/DVE testbenches and ARM assembly programs, synthesized in Design Compiler at 45&thinsp;nm with timing closed at 3&thinsp;ns, then placed and routed in Innovus.",
        table: {
          caption: "Implementation summary",
          head: ["Parameter", "Value"],
          rows: [["Technology", "45 nm"], ["Clock period", "3 ns"], ["MAC datapath", "signed 8-bit"], ["Bus", "Wishbone"]]
        },
        figures: [
          { src: "assets/img/armsoc-block.png", caption: "Block diagram of the SoC (image to add)." },
          { src: "assets/img/armsoc-layout.jpg", caption: "Placed and routed layout (image to add)." }
        ],
        links: []
      },
      {
        id: "lc3b",
        title: "A Cycle-Accurate LC-3b Simulator, Microcoded and Pipelined",
        meta: "C · Feb. – Apr. 2026",
        abstract:
          "A cycle-accurate simulator of the microprogrammed LC-3b with a 64-entry control store, microsequencer, datapath and memory routines; extended with timer interrupts, exceptions, and one-level page-table virtual memory with user/supervisor stack switching, RTI and PTBR/VA translation. The processor was then reimplemented as a 5-stage pipeline that stalls and inserts bubbles on data and control hazards, verified against cycle-by-cycle reference traces.",
        figures: [{ src: "assets/img/lc3b-datapath.png", caption: "Pipelined datapath (image to add)." }],
        links: []
      }
    ],

    skills: [
      ["Languages", "C, C++, CUDA, Python, Verilog, SystemVerilog, VHDL, TCL, Bash, ARM assembly"],
      ["EDA tools", "Genus, Innovus, Cerebrus, Voltus, Tempus, Design Compiler, VCS, Vivado"],
      ["Methods", "STA, floorplanning, CTS, place & route, DFT scan insertion, ECO, DRC signoff"],
      ["Parallel computing", "CUDA, multithreading, Nsight Systems / Compute, TensorRT, PyTorch"],
      ["Other", "Git, LSF, Flowkit, Linux"]
    ],

    contact: {
      text: "I'm looking for internships and new-graduate roles in digital design, physical design, and GPU or CPU architecture. Email is the best way to reach me."
    }
  }
};
