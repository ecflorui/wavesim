/* ==========================================================================
   CONTENT: edit everything on the site from this one file.
   ----------------------------------------------------------------------------
   Media: any `src` that doesn't exist yet shows a styled placeholder telling
   you the exact path to drop a file at. Add the file and it appears.
     image → .jpg / .png / .webp / .gif
     video → .mp4 / .webm (plays muted, looped, inline)
   ========================================================================== */
window.SITE = {
  name: "Krish Singh",
  roles: ["Digital IC design", "RTL → GDSII", "GPU computing", "Computer architecture", "Physical design"],
  blurb:
    "Electrical & Computer Engineering at UT Austin. I take designs from RTL to signed-off silicon, and I write CUDA that makes GPUs earn their keep.",
  email: "cout.krishsingh@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/ecflorui" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/krishsingh2006/" },
    { label: "Résumé", href: "assets/resume.pdf" } // drop your PDF here
  ],

  stats: [
    { value: 200, suffix: " MHz", label: "Timing closed on a 15K-instance RISC-V core, up from 50" },
    { value: 51, suffix: "%", label: "Digital area cut on a mixed-signal SoC, power cut 45%" },
    { value: 87, suffix: "×", label: "CUDA kernel speedup on an NVIDIA A100" },
    { value: 3.95, decimals: 2, label: "GPA, B.S. Electrical & Computer Engineering" }
  ],

  about: {
    portrait: { type: "image", src: "assets/img/portrait.jpg", ratio: "4/5", label: "Portrait" },
    paragraphs: [
      "I study Electrical and Computer Engineering at The University of Texas at Austin, graduating in Dec. 2027. I like the whole stack under the software: the gates, the wires between them, and the architecture that decides what they do.",
      "This summer at Cadence I took a mixed-signal SoC and a RISC-V core through the full RTL-to-GDSII flow on SkyWater 130nm: floorplan, power, CTS, routing, timing closure, DFT and DRC signoff. In the lab I build GPU-accelerated wireless systems and simulators.",
      "I'm looking for roles in digital design, physical design, and GPU / computer architecture."
    ],
    education: {
      school: "The University of Texas at Austin",
      degree: "B.S. Electrical and Computer Engineering",
      when: "Expected Dec. 2027",
      gpa: "3.95 / 4.00",
      coursework: ["VLSI Lab", "Computer Architecture", "Multithreading Architecture & Programming", "Verilog HDL Lab"]
    }
  },

  experience: [
    {
      role: "Digital IC Design Intern",
      org: "Cadence Design Systems",
      where: "San Jose, CA",
      when: "May – Aug. 2026",
      metrics: [["Digital area", "−51%"], ["Power", "−45%"], ["Fmax", "50 → 200 MHz"], ["DFT fixes", "89"]],
      bullets: [
        "Took a mixed-signal SoC (PLL, ADC, I/O-pad hard macros) through the full RTL-to-GDSII flow (Genus, Innovus) on the SkyWater 130nm PDK, cutting digital area 51% and power 45%.",
        "Closed timing on the 15K-instance CV32E40S RISC-V core from 50 to 200 MHz using path-group optimization and ECO cell swaps, automating the flow with a Flowkit YAML/TCL pipeline and a custom Python STA tool.",
        "Implemented floorplanning, congestion-driven pin assignment, power planning, CTS and routing; restored missing power-stripe vias caught in Voltus rail analysis and cleared max cap / max tran DRVs with ECO repeater insertion.",
        "Signed off a DRC-clean database with diode insertion and layer hopping; restored full scannability by resolving 89 DFT clock-rule violations on the core's architectural clock gates.",
        "Tuned Cadence Cerebrus (RL-based PPA optimizer) via parallel LSF sweeps and cost-function weighting to cut power and area ~9% each; presented PPA results in engineering design reviews."
      ],
      tags: ["Genus", "Innovus", "Cerebrus", "Voltus", "Tempus", "Flowkit", "TCL", "Python", "SKY130"],
      media: [{ type: "image", src: "assets/img/cadence-layout.jpg", ratio: "16/9", label: "Layout / GDS screenshot" }]
    },
    {
      role: "Undergraduate Researcher",
      org: "Next Generation Networks and Systems Lab",
      where: "Austin, TX",
      when: "Jul. 2025 – Present",
      metrics: [["Paper", "IEEE MILCOM '26 sub."], ["Demo", "Brooklyn 6G Summit"], ["Platform", "DGX Spark"]],
      bullets: [
        "Co-authored an IEEE MILCOM 2026 submission on digital-twin RL for covert wireless communication, deploying the trained policy on a hardware-in-the-loop USRP / channel-emulator testbed.",
        "Building a live 5G demo with InterDigital (Brooklyn 6G Summit) that replaces codebook CSI feedback with a neural encoder/decoder; integrating C hooks with lock-free ring buffers driving CUDA/TensorRT inference inside OpenAirInterface on an NVIDIA DGX Spark.",
        "Developed UtSIM, an interactive NVIDIA Sionna RT tool for placing transmitters/receivers in 3D scenes and visualizing coverage; adopted as a teaching aid in undergraduate wireless courses."
      ],
      tags: ["CUDA", "TensorRT", "OpenAirInterface", "Sionna RT", "PyTorch", "C", "USRP"],
      media: [{ type: "video", src: "assets/video/6g-demo.mp4", ratio: "16/9", label: "6G demo / testbed video" }]
    }
  ],

  projects: [
    {
      id: "wavesim",
      part: "KS-FDTD-3D",
      title: "GPU-Accelerated 3D Wave Simulator",
      kind: "CUDA · HPC",
      when: "Sep. – Dec. 2026",
      visual: "wave",
      featured: true,
      summary:
        "A 3D acoustic FDTD solver with serial, multithreaded, GPU and hybrid CPU–GPU backends behind one solver interface. Four-person team; I owned the CPU reference and the hybrid split.",
      specs: [["Kernel speedup", "87×"], ["End-to-end", "5.4×"], ["Large grids", "35×"], ["GPU", "NVIDIA A100"]],
      bullets: [
        "Built a 3D acoustic FDTD wave simulator in C++ and CUDA with serial, multithreaded, GPU and hybrid CPU–GPU backends behind a shared solver interface and stencil kernel, validated against a serial reference.",
        "Designed a hybrid CPU–GPU domain decomposition that overlaps CPU and GPU work and exchanges ghost planes every step; wrote the CPU reference and unit tests, verifying the split bit-for-bit against the serial solver.",
        "Achieved 5.4× end-to-end and 87× kernel speedup on an NVIDIA A100 over one EPYC core (35× on larger grids); profiled with Nsight Systems/Compute and reshaped thread blocks for coalesced memory access."
      ],
      stack: ["C++", "CUDA", "Nsight", "Threads", "Python"],
      media: [
        { type: "image", src: "assets/img/wavesim-1.png", ratio: "16/9", label: "Live view, one pulse" },
        { type: "image", src: "assets/img/wavesim-2.png", ratio: "16/9", label: "Live view, two pulses" },
        { type: "video", src: "assets/video/wavesim.mp4", ratio: "16/9", label: "Simulation video" }
      ],
      links: [{ label: "Source", href: "https://github.com/ecflorui/wavesim" }]
    },
    {
      id: "armsoc",
      part: "KS-ARM-ML01",
      title: "ARM SoC with Custom ML Accelerator",
      kind: "RTL · Synthesis · P&R",
      when: "Oct. – Nov. 2026",
      visual: "mac",
      summary:
        "A TinyML dot-product accelerator in Verilog, bolted onto an ARM-2 core over a custom Wishbone bus, then synthesized at 45nm and placed and routed.",
      specs: [["Clock", "3 ns"], ["Node", "45nm"], ["MAC", "signed 8-bit"], ["Bus", "Wishbone"]],
      bullets: [
        "Designed a TinyML dot-product accelerator in Verilog with FIFOs, a signed 8-bit MAC and a control FSM, verified with VCS/DVE testbenches.",
        "Integrated it with an ARM-2 core via a custom Wishbone bus controller and a clock management unit providing two-phase clocks and clock-gated CPU stalls.",
        "Verified with ARM assembly programs, then synthesized in Design Compiler (45nm), closing timing at 3 ns, and placed and routed in Innovus."
      ],
      stack: ["Verilog", "Design Compiler", "Innovus", "VCS", "ARM asm"],
      media: [
        { type: "image", src: "assets/img/armsoc-layout.jpg", ratio: "16/9", label: "Innovus layout" },
        { type: "image", src: "assets/img/armsoc-block.png", ratio: "16/9", label: "Block diagram" },
        { type: "image", src: "assets/img/armsoc-waves.png", ratio: "16/9", label: "DVE waveforms" }
      ],
      links: []
    },
    {
      id: "lc3b",
      part: "KS-LC3B-P5",
      title: "LC-3b Microarchitecture Simulator",
      kind: "Computer architecture · C",
      when: "Feb. – Apr. 2026",
      visual: "pipeline",
      summary:
        "A cycle-accurate simulator of the microprogrammed LC-3b with interrupts and virtual memory, then rebuilt as a 5-stage pipeline with hazard handling.",
      specs: [["Control store", "64 entries"], ["Pipeline", "5-stage"], ["VM", "1-level page table"], ["Lang", "C"]],
      bullets: [
        "Built a cycle-accurate C simulator of the microprogrammed LC-3b, authoring a 64-entry control store, microsequencer, datapath and memory routines.",
        "Added timer interrupts, exception handling, and one-level page-table virtual memory with user/supervisor stack switching, the RTI instruction, and PTBR/VA translation.",
        "Reimplemented the processor as a 5-stage pipeline that stalls and inserts bubbles on data and control hazards, verified against cycle-by-cycle reference traces."
      ],
      stack: ["C", "Microcode", "Pipelining", "Virtual memory"],
      media: [
        { type: "image", src: "assets/img/lc3b-datapath.png", ratio: "16/9", label: "Datapath diagram" },
        { type: "image", src: "assets/img/lc3b-trace.png", ratio: "16/9", label: "Pipeline trace" }
      ],
      links: []
    },
    {
      id: "utsim",
      part: "KS-UTSIM-RT",
      title: "UtSIM: Ray-Traced Coverage Tool",
      kind: "Wireless · Ray tracing",
      when: "2025 – 2026",
      visual: "rays",
      summary:
        "An interactive NVIDIA Sionna RT tool for placing transmitters and receivers in 3D scenes and visualizing coverage. Now a teaching aid in undergraduate wireless courses.",
      specs: [["Engine", "Sionna RT"], ["Use", "Teaching aid"], ["Mode", "Interactive 3D"]],
      bullets: [
        "Developed UtSIM, an interactive NVIDIA Sionna RT tool for placing transmitters/receivers in 3D scenes and visualizing coverage.",
        "Adopted as a teaching aid in undergraduate wireless courses."
      ],
      stack: ["Python", "Sionna RT", "NVIDIA"],
      media: [
        { type: "video", src: "assets/video/utsim.mp4", ratio: "16/9", label: "UtSIM walkthrough" },
        { type: "image", src: "assets/img/utsim-coverage.png", ratio: "16/9", label: "Coverage map" }
      ],
      links: []
    }
  ],

  skills: [
    { id: "u_eda", name: "EDA / physical design", area: "eda", items: ["Genus", "Innovus", "Cerebrus", "Voltus", "Tempus", "Design Compiler", "VCS", "Vivado"] },
    { id: "u_lang", name: "Languages", area: "lang", items: ["C", "C++", "CUDA", "Python", "Verilog", "SystemVerilog", "VHDL", "TCL", "Bash", "ARM Assembly"] },
    { id: "u_flow", name: "Methodologies", area: "flow", items: ["STA", "Floorplanning", "CTS", "Place & route", "DFT scan insertion", "ECO", "DRC signoff"] },
    { id: "u_gpu", name: "GPU / parallel", area: "gpu", items: ["CUDA", "Multithreading", "Nsight Systems", "Nsight Compute", "TensorRT", "PyTorch"] },
    { id: "u_misc", name: "Tooling", area: "misc", items: ["Git", "LSF", "Flowkit", "Linux"] }
  ]
};
