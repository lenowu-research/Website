window.SITE = {
  "profile": {
    "name": "Shaocheng (Leno) Wu      吴劭诚",
    "shortName": "Leno Wu",
    "headline": "PhD student @ UIUC MechSE ;  BSME @ Purdue",
    "motto": "Never the best, but never give up.",
    "photo": "assets/uploads/my15i7wk-linkedln.jpg",
    "photoAlt": "Portrait of Leno Wu",
    "affiliation": "University of Illinois Urbana-Champaign",
    "location": "Urbana, IL",
    "email": "sw112@illinois.edu",
    "cv": "assets/uploads/my15jf74-leno-wu-phd-cv-overleaf.pdf",
    "links": [
      {
        "label": "LinkedIn",
        "url": "https://www.linkedin.com/in/shaocheng-leno-wu-685443270"
      },
      {
        "label": "GitHub",
        "url": "https://github.com/lenowu-research"
      }
    ],
    "showBanner": true
  },
  "sections": [
    {
      "id": "about",
      "title": "About",
      "layout": "text",
      "visible": true,
      "intro": "",
      "items": [
        {
          "body": "I am a first-year PhD student in Mechanical Science and Engineering at the University of Illinois Urbana-Champaign, advised by Dr. Callan Luetkemeyer in the Image-Based Biomechanics (IBB) Laboratory. I study how soft tissues such as tendons and ligaments get injured, and how to catch the damage early. My research asks three questions:\n\n**1. Which properties of a tendon or ligament change first under repeated loading, before a standard MRI shows any damage?**\n*Approach:* load tissue over and over, and track how its mechanical properties shift as tiny damage builds up.\n\n**2. How can we turn maps of tissue deformation into material properties, with one reliable answer for each property?**\n*Approach:* improve the Virtual Fields Method, which works backward from how a tissue deforms to what its properties must be, by focusing on the data most sensitive to each property.\n\n**3. Can AI detect tissue fatigue from deformation maps earlier than a stiffness test can?**\n*Approach:* train models on healthy and fatigued tissue, then compare them with conventional stiffness measures.\n\nBefore my PhD studies, I earned my BS in Mechanical Engineering at Purdue, where I moved from 3D printing to underwater acoustics to a wearable ultrasound brace for the Achilles tendon.",
          "image": ""
        }
      ]
    },
    {
      "id": "phd-projects",
      "title": "PhD Research Projects",
      "layout": "cards",
      "visible": true,
      "intro": "I work in the [Image-Based Biomechanics (IBB) Laboratory](https://publish.illinois.edu/luetkemeyer/research/), led by Dr. Callan Luetkemeyer. We want to detect microscale signs of disease and injury non-invasively, from the way tissue deforms. That takes a reliable way to turn full-field images into material properties, and an understanding of what those properties say about damage. Each of my projects takes on one of these.",
      "items": [
        {
          "title": "Virtual Fields Method optimization",
          "subtitle": "Image-Based Biomechanics Laboratory, UIUC",
          "date": "2026 – present",
          "body": "**Getting material properties we can trust from images of a deforming tissue.**\n\nThe Virtual Fields Method (VFM) finds constitutive parameters by balancing internal and external virtual work over a measured deformation field. It avoids the repeated finite element simulations that other inverse methods need, but the answer depends on which virtual fields are chosen and how noisy the images are.\n\nI work on choosing those fields better. In the sensitivity-based approach, the fields come from maps of where the stress responds most to each parameter. I am testing it on Ecoflex, a soft silicone, with the Ogden model. The aim is a method that holds up on real soft tissue, which is anisotropic and nonlinear, and on the MRI and ultrasound elastography that can measure it inside the body.",
          "tags": [
            "Virtual Fields Method",
            "Inverse Methods",
            "Full-Field Imaging",
            "Hyperelasticity"
          ]
        },
        {
          "title": "Soft-tissue modeling of fatigue microdamage",
          "subtitle": "Image-Based Biomechanics Laboratory, UIUC",
          "date": "2026 – present",
          "body": "**How do constitutive parameters evolve as fatigue-induced microdamage builds up?**\n\nMany soft-tissue injuries, ACL tears among them, come from microdamage that accumulates over repeated loading, not from a single event. That damage cannot yet be detected in the body, and conventional stiffness measures miss it.\n\nThis project aims to determine how the parameters of a microstructure-informed constitutive model change as the damage grows. A parameter that tracks damage reliably can serve as a mechano-biomarker: a material property, measured from deformation, that reveals change in the collagen matrix. The long-term goal is to find tissue at risk, and adjust training or treatment, before it tears.",
          "tags": [
            "Constitutive Modeling",
            "Fatigue",
            "Microdamage",
            "Tendon and Ligament",
            "Injury Prevention"
          ]
        }
      ]
    },
    {
      "id": "education",
      "title": "Education",
      "layout": "timeline",
      "visible": true,
      "intro": "",
      "items": [
        {
          "title": "PhD, Mechanical Science and Engineering",
          "subtitle": "University of Illinois Urbana-Champaign. Advisor: Callan Luetkemeyer, PhD",
          "date": "Aug 2026 – est. 2030"
        },
        {
          "title": "BS, Mechanical Engineering",
          "subtitle": "Purdue University, West Lafayette",
          "date": "Dec 2025",
          "body": "Minor in Global Engineering Studies. Dean's List and Semester Honors, all semesters."
        },
        {
          "title": "Short-term study abroad, Sports Technology and Medical Devices",
          "subtitle": "Management Center Innsbruck (MCI), Austria",
          "date": "May 2025"
        },
        {
          "title": "Semester exchange, Mechanical and Aerospace Engineering",
          "subtitle": "Nanyang Technological University (NTU), Singapore",
          "date": "Jan 2024 – May 2024"
        }
      ]
    },
    {
      "id": "publications",
      "title": "Publications",
      "layout": "publications",
      "visible": true,
      "intro": "",
      "items": [
        {
          "title": "Tilted-Vat Photopolymerization-Enabled Heterogeneous Lattice Architectures for Functional Integration",
          "subtitle": "Shan, Y., Liu, Y., **Wu, S.**, Hua, J., Zhou, Z., Li, J., & Mao, H.",
          "venue": "Nature Communications",
          "date": "Under revision"
        },
        {
          "title": "Foldable acoustic metamaterial for underwater broadband low-frequency noise mitigation",
          "subtitle": "Zhang, Y., **Wu, S.** (co-first author), Li, R., Oh, H., Liu, Y., & Li, J.",
          "venue": "Physical Review Applied, 25(2), 024029",
          "date": "2026",
          "links": [
            {
              "label": "doi.org/10.1103/3j5q-66c3",
              "url": "https://doi.org/10.1103/3j5q-66c3"
            }
          ]
        },
        {
          "title": "Three-Dimensional Printed Diffraction Gratings Drop Coated by Different Resins and Their Mechanism",
          "subtitle": "Hua, J., Shan, Y., **Wu, S.**, & Mao, H.",
          "venue": "Journal of Manufacturing Science and Engineering, 146(1), 011001",
          "date": "2023",
          "links": [
            {
              "label": "doi.org/10.1115/1.4063137",
              "url": "https://doi.org/10.1115/1.4063137"
            }
          ]
        }
      ]
    },
    {
      "id": "projects",
      "title": "Undergraduate Research Projects",
      "layout": "cards",
      "visible": true,
      "intro": "",
      "items": [
        {
          "title": "Tendon Health Monitoring System",
          "subtitle": "Purdue ME capstone, Team Lead and Project Manager",
          "date": "Fall 2025",
          "body": "**An ankle brace with built-in ultrasound that tracks Achilles tendon condition and injury risk in real time. **\n",
          "tags": [
            "Ultrasound",
            "Biomechanics",
            "Injury Prevention",
            "Signal Processing",
            "Wearable Devices"
          ],
          "links": [
            {
              "label": "",
              "url": "https://engineering.purdue.edu/ME/news/2025/winning-senior-design-projects-involve-autonomous-robots-bacteria-identification-and-achilles-tendon-monitoring"
            }
          ],
          "pdfs": [
            {
              "label": "463 S25 poster Holloway EcoTendon",
              "url": "assets/uploads/my2ciw2r-463-s25-poster-holloway-ecotendon.pdf"
            }
          ]
        },
        {
          "title": "Underwater Noise Mitigation",
          "subtitle": "Meta-Acoustics Lab, Herrick Labs, Purdue University",
          "date": "2024 – 2025",
          "body": "A foldable acoustic metamaterial panel that cuts underwater noise by more than 25 dB below 1000 Hz to protect marine life from pile driving. ",
          "tags": [
            "Noise Control",
            "Acoustics",
            "Metamaterial",
            "Renewable Energy"
          ],
          "links": [
            {
              "label": "Paper",
              "url": "https://doi.org/10.1103/3j5q-66c3"
            }
          ]
        },
        {
          "title": "3D printed diffraction gratings",
          "subtitle": "AIM Lab, Purdue Polytechnic Insititute",
          "date": "2022 – 2023",
          "body": "A low-cost way to make optical gratings: print them on an LCD resin printer, then drop-coat them with resin.",
          "tags": [
            "Vat polymerization",
            "Optics",
            "Additive Manufacturing"
          ],
          "links": [
            {
              "label": "Paper",
              "url": "https://doi.org/10.1115/1.4063137"
            }
          ]
        },
        {
          "title": "Formula One skid blocks",
          "subtitle": "School of Mechanical Engineering, Purdue University",
          "date": "2023",
          "body": "More than 30 skid-block samples made and compared with titanium for stability and wear resistance.",
          "tags": [
            "3D printing"
          ]
        }
      ]
    },
    {
      "id": "experience",
      "title": "Industry Experience",
      "layout": "timeline",
      "visible": true,
      "intro": "",
      "items": [
        {
          "title": "Hardware research intern",
          "subtitle": "Shokz, Shenzhen, China",
          "date": "Feb 2026 – May 2026",
          "body": "- Led R&D for a heating module, with a literature review on ultrasonic drug delivery, subcutaneous stimulation and thermal sweat induction.\n- Improved signal stability and enabled real-time sweat-data transmission with sliding-window filtering and timed gradient sampling.\n- Set up DMA-based automatic ADC acquisition for long continuous monitoring with less CPU load.\n- Wrote posture-detection logic from IMU data to spot a patch that has flipped or come off.\n- Ran the human trials for two patch designs, from experiment design and recruitment to testing and iteration."
        },
        {
          "title": "Hardware product engineer intern",
          "subtitle": "Aptiv Shanghai Test Center, Shanghai, China",
          "date": "Jun 2023 – Aug 2023",
          "body": "- Created more than thirty 3D models of a power distribution box and refined the design in SolidWorks and Abaqus.\n- Tested four specialty glues to critical fracture on MTS and Zwick universal testing machines."
        }
      ]
    },
    {
      "id": "interests",
      "title": "Interests",
      "layout": "photos",
      "visible": true,
      "intro": "",
      "items": [
        {
          "title": "Travel",
          "body": "Study programs have taken me to Singapore and to Innsbruck in the Austrian Alps.",
          "image": "assets/photo-fountain.jpg",
          "imageAlt": "Leno in front of a fountain with a golden chariot on top"
        },
        {
          "title": "Sports",
          "body": "Sports lover, with a research interest in injury prevention to match."
        },
        {},
        {},
        {},
        {}
      ]
    },
    {
      "id": "cv",
      "title": "CV",
      "layout": "cv",
      "visible": true,
      "intro": "My full CV, with everything above in one document.",
      "items": []
    }
  ]
};
