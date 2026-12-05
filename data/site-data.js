(() => {
  const PUBS = [
    {
      id: "odan2024-complexity",
      type: "preprint",
      year: 2024,
      title: "Complexity Measures in Diverse Dynamical Regimes and Their Application to States of Consciousness",
      authors: ["Odan, Samson", "Barrett, Adam B. (Supervisor)"],
      venue: "Mathematical and Computational Biology (Preprints.org)",
      doi: "10.20944/preprints202410.0649.v1",
      arxiv: null,
      pdf: "https://doi.org/10.20944/preprints202410.0649.v1",
      code: null,
      selected: true,
      bibtex: `@article{odan2024complexity,
  title={Complexity Measures in Diverse Dynamical Regimes and Their Application to States of Consciousness},
  author={Odan, Samson and Barrett, Adam B.},
  year={2024},
  journal={Mathematical and Computational Biology},
  doi={10.20944/preprints202410.0649.v1}
}`
    },
    {
      id: "odan2024-metaheuristic",
      type: "preprint",
      year: 2024,
      title: "Metaheuristic Method for Solving Systems of Equations",
      authors: ["Odan, Samson"],
      venue: "Neural and Evolutionary Computing (cs.NE)",
      doi: "10.48550/arXiv.2409.16958",
      arxiv: "2409.16958",
      pdf: "https://arxiv.org/abs/2409.16958",
      code: null,
      selected: true,
      bibtex: `@misc{odan2024metaheuristic,
  title={Metaheuristic Method for Solving Systems of Equations},
  author={Samson Odan},
  year={2024},
  eprint={2409.16958},
  archivePrefix={arXiv},
  primaryClass={cs.NE},
  doi={10.48550/arXiv.2409.16958},
  url={https://arxiv.org/abs/2409.16958}
}`
    },
    {
      id: "odan2024-synaptic-homeostasis-robotics",
      type: "project",
      year: 2024,
      title: "Synaptic Homeostasis in Robotics",
      authors: ["Odan, Samson"],
      venue: "Future Technologies Labs, University of Sussex",
      doi: null,
      arxiv: null,
      pdf: null,
      code: "https://github.com/Odanson/Homeostatic-Plasticity-in-Robotics",
      selected: true,
      bibtex: `@misc{odan2024synaptichomeostasis,
  title={Synaptic Homeostasis in Robotics},
  author={Samson Odan},
  year={2024},
  note={Project repository},
  url={https://github.com/Odanson/Homeostatic-Plasticity-in-Robotics}
}`
    }
  ];

  const EXPERIENCE = [
    {
      org: "Neural Computation Group, Department of Psychology, Max Planck Institute for Human Cognitive and Brain Sciences",
      role: "Doctoral Researcher (with Dr Andrej Bicanski)",
      years: "09/2025–Present",
      bullets: [
        "Developing computational models of head-direction representations and multimodal stabilization in continuous attractor networks."
      ],
      tags: ["Computational Neuroscience","Head Direction System","Continuous Attractor Networks"]
    },
    {
      org: "Geometry and Complex Systems Group, Max Planck Institute for Mathematics in the Sciences",
      role: "Doctoral Researcher (with Prof. Emeritus Jurgen Jost)",
      years: "01/2026–Present",
      bullets: [
        "Applying mathematical and complexity-theoretic approaches to formalize mechanisms relevant to conscious processing."
      ],
      tags: ["Geometry","Complex Systems","Mathematical Modeling"]
    },
    {
      org: "PredictiveBrain Lab, Ruhr University Bochum",
      role: "Doctoral Researcher (with Prof. Lucia Melloni)",
      years: "04/2026–Present",
      bullets: [
        "Investigating neural signatures of conscious perception through predictive processing and multimodal cognitive neuroscience methods."
      ],
      tags: ["Consciousness Science","Predictive Processing","Cognitive Neuroscience"]
    },
    {
      org: "MESEC — Mediterranean Society for Consciousness Science",
      role: "Research Collaborator (with Prof. Guillaume Dumas)",
      years: "08/2024–Present",
      bullets: [
        "Exploring how social interactions shape consciousness via Neuro-AI models.",
        "Computational modeling & hyperscanning to study inter-brain dynamics."
      ],
      tags: ["Python","Information Theory","Neuro-AI"]
    },
    {
      org: "Sussex Centre for Consciousness Science, University of Sussex",
      role: "Research Assistant (with Dr. Adam B. Barrett)",
      years: "04/2024–09/2024",
      bullets: [
        "Compared complexity metrics (Statistical Complexity, Lempel–Ziv, etc.) on iEEG across wake/sleep/psychedelics."
      ],
      tags: ["EEG/iEEG","Complexity","Signal Processing", "Consciousness"]
    },
    {
      org: "Future Technologies Labs, University of Sussex",
      role: "Lab Assistant (Robotics)",
      years: "10/2023–01/2024",
      bullets: [
        "CTRNN-based adaptive control; synaptic scaling experiments in CoppeliaSim."
      ],
      tags: ["CTRNN","Adaptive Control","robotic modelling", "Homeostatic plasticity"]
    },
    {
      org: "Ahmadu Bello University",
      role: "Teaching Assistant",
      years: "2012–2014",
      bullets: [
        "Led tutorials in Mathematics, CAD (SolidWorks/AutoCAD), and MATLAB/JavaScript."
      ],
      tags: ["Tutorial","CAD","MATLAB", "Mathematics"]
    }
  ];

  const TALKS = [
    {
      title: "Statistical Physics of Cognition Workshop",
      venue: "Institute of Physics, London, UK",
      year: 2024,
      type: "Poster",
      link: ""
    },
    {
      title: "SCCS Centre for Excellence Launch",
      venue: "Sussex Centre for Consciousness Science, University of Sussex",
      year: 2024,
      type: "Poster",
      link: ""
    },
    {
      title: "MESEC Workshop 2024",
      venue: "Corsica, France",
      year: 2024,
      type: "Talk",
      link: ""
    },
    {
      title: "Statistical Complexity distinguishes different states of consciousness",
      venue: "Harnack Haus, Berlin Germany",
      year: 2025,
      type: "Talk",
      link: "#"
    }
  ];

  const AWARDS = [
    { name: "Sussex Nigeria Scholarship", issuer: "University of Sussex", year: 2023 },
    { name: "Sussex Engineering and Informatics Masters Award", issuer: "School of Engineering & Informatics, University of Sussex", year: 2023 }
  ];

  const EXTRACURRICULAR = [
    {
      name: "Co-founder and Organiser, Consciousness Journal Club",
      years: "2026–Present",
      place: "Leipzig, Germany",
      linkedin: "https://www.linkedin.com/company/consciousness-journal-club/"
    },
    { name: "Member, Mediterranean Society for Consciousness Science (MESEC)", years: "2024–Present", place: "Corsica, France" },
    { name: "Founding Member, Consciousness Society Sussex", years: "2024–Present", place: "University of Sussex, Brighton, UK" }
  ];

  /* ---- Shape validation (console warnings only; never crashes the page) ---- */
  (function validate() {
    const warn = (type, idx, field) =>
      console.warn(`[site-data] ${type}[${idx}] missing required field: "${field}"`);

    PUBS.forEach((p, i) => {
      if (!p.id)    warn('PUBS', i, 'id');
      if (!p.title) warn('PUBS', i, 'title');
      if (!p.year)  warn('PUBS', i, 'year');
    });
    EXPERIENCE.forEach((e, i) => {
      if (!e.org)   warn('EXPERIENCE', i, 'org');
      if (!e.role)  warn('EXPERIENCE', i, 'role');
      if (!e.years) warn('EXPERIENCE', i, 'years');
    });
    TALKS.forEach((t, i) => {
      if (!t.title) warn('TALKS', i, 'title');
      if (!t.year)  warn('TALKS', i, 'year');
    });
    AWARDS.forEach((a, i) => {
      if (!a.name)  warn('AWARDS', i, 'name');
      if (!a.year)  warn('AWARDS', i, 'year');
    });
    EXTRACURRICULAR.forEach((e, i) => {
      if (!e.name)  warn('EXTRACURRICULAR', i, 'name');
    });
  })();

  window.SITE_DATA = { PUBS, EXPERIENCE, TALKS, AWARDS, EXTRACURRICULAR };
})();
