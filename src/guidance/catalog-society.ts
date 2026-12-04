import type { CareerEntry } from './types';

// India-focused educational examples, not admission or employment guarantees.
// Route subjects are prerequisites; career subjects are exploration signals.
// Programme lengths exclude prior qualifications unless stated. Current marks,
// recognition, age limits, admission notices and registration rules must be checked.
// Official sources below were read when preparing this original catalog.
const IGNOU_PROSPECTUS = {
  title: 'IGNOU common prospectus: programme eligibility and study options',
  url: 'https://www.ignou.ac.in/viewFile/services/common_prospectus/Common-Prospectus-January-2026.pdf',
};
const ICAI_SCHEME = {
  title: 'ICAI new scheme: entry, examinations and practical training',
  url: 'https://www.icai.org/post/new-scheme-of-education-and-training',
};
const COA_ADMISSION = {
  title: 'Council of Architecture: revised B.Arch entry requirements',
  url: 'https://coa.gov.in/showfile.php?lang=1&level=1&sublinkid=1421&lid=1304',
};
const NID_ADMISSION = {
  title: 'NID official admissions: current programme and eligibility handbooks',
  url: 'https://admissions.nid.edu/',
};
const RCI_PROGRAMMES = {
  title: 'Rehabilitation Council of India: recognised training programmes',
  url: 'https://rehabcouncil.nic.in/regular-mode/',
};
const UOH_PHD = {
  title: 'University of Hyderabad: adopted UGC doctoral regulations',
  url: 'https://acad.uohyd.ac.in/downloads/PhD_Regulations_2022_UOH.pdf',
};

export const SOCIETY_CAREERS: CareerEntry[] = [
  {
    id: 'accounting',
    title: 'Finance, Commerce & Accounting',
    domain: 'Finance, commerce and accounting',
    description:
      'Turn transactions into trustworthy financial information, budgets and business decisions. General accounting roles and regulated Chartered Accountant practice have different qualification requirements.',
    interests: ['finance', 'business', 'analysis', 'organising'],
    strengths: ['numeracy', 'attention to detail', 'analytical thinking', 'integrity'],
    subjects: ['Accountancy', 'Economics', 'Business Studies', 'Mathematics'],
    skills: [
      'Financial accounting',
      'Spreadsheet modelling',
      'Budgeting',
      'Financial statement analysis',
      'Professional ethics',
    ],
    routes: [
      {
        id: 'accounting-commerce-degree',
        title: 'Commerce degree and accounting experience',
        qualification: 'B.Com / B.Com honours, subject to the university programme',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3–4 years depending on degree structure; practical experience alongside study',
        years: 4,
        steps: [
          'Complete Class 12 or a recognised equivalent; check each university’s subject and admission conditions. IGNOU offers a commerce example without a compulsory commerce stream.',
          'Study accounting, business law, economics and financial management; practise spreadsheets with synthetic transactions.',
          'Develop a portfolio and seek supervised accounting or finance experience through verified openings.',
          'A commerce degree does not confer the CA title or authority to sign statutory audits reserved for appropriately qualified practitioners.',
        ],
        source: IGNOU_PROSPECTUS,
      },
      {
        id: 'accounting-ca-foundation',
        title: 'ICAI Chartered Accountancy through Foundation',
        qualification:
          'ICAI CA qualification and membership; Certificate of Practice where required',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['ICAI Foundation', 'ICAI Intermediate', 'ICAI Final'],
        duration: 'Exam-dependent study plus 2 years of practical training and prescribed courses',
        regulated: true,
        steps: [
          'Check ICAI Foundation registration and examination conditions, including Class 12 completion and the prescribed study period.',
          'Pass Foundation and progress to Intermediate; complete required information-technology and soft-skills training.',
          'After both Intermediate groups and prescribed training requirements, complete the practical training, self-paced modules and Final requirements under the current scheme.',
          'Apply for ICAI membership after qualification. Independent practice and reserved audit functions require the applicable Certificate of Practice and legal conditions; passing an exam alone is insufficient.',
        ],
        source: ICAI_SCHEME,
      },
      {
        id: 'accounting-ca-direct-entry',
        title: 'Graduate conversion to Chartered Accountancy',
        qualification: 'ICAI Intermediate through Direct Entry, followed by full CA requirements',
        entryStage: 'ug',
        subjects: [],
        exams: ['ICAI Intermediate', 'ICAI Final'],
        duration: 'Prescribed study periods, exams and 2 years of practical training; total varies',
        regulated: true,
        steps: [
          'Verify completed graduation and ICAI Direct Entry conditions: the published scheme specifies at least 55% for commerce graduates/postgraduates or 60% for other graduates/postgraduates, with defined professional-exam alternatives.',
          'Register through the applicable Direct Entry category and complete the prescribed Intermediate study period.',
          'Pass both Intermediate groups, complete required courses, practical training and Final requirements.',
          'Obtain membership and, for independent practice, the relevant Certificate of Practice. Direct Entry bypasses Foundation, not the professional qualification or practice requirements.',
        ],
        source: {
          title: 'ICAI FAQ: Foundation and Direct Entry requirements',
          url: 'https://resource.cdn.icai.org/82287bos66363.pdf',
        },
      },
    ],
    project: {
      title: 'Small-business cash-flow workbook',
      task: 'Create a fictional shop’s transaction journal, monthly cash-flow forecast and break-even scenarios. Reconcile totals and explain assumptions without offering tax advice.',
      deliverable:
        'A spreadsheet with reconciliation checks and a one-page decision memo, clearly labelled as a simulation.',
    },
    resource: {
      title: 'ICAI official accounting study materials',
      url: 'https://www.icai.org/post/study-material-nset',
    },
    sectors: [
      'Accounting services',
      'Banking and financial services',
      'Corporate finance',
      'Nonprofit finance',
    ],
    progression:
      'Accounting or finance support work → analyst or specialist → finance leadership; regulated CA practice follows the separate ICAI qualification and practice route.',
  },
  {
    id: 'entrepreneurship',
    title: 'Entrepreneurship & Small Enterprise',
    domain: 'Entrepreneurship',
    description:
      'Discover a customer problem, test an affordable solution and learn to operate a responsible enterprise. A business degree can help, but venture creation is not a guaranteed outcome of a certificate.',
    interests: ['business', 'innovation', 'leadership', 'helping people'],
    strengths: ['initiative', 'communication', 'creativity', 'problem solving'],
    subjects: ['Business Studies', 'Economics', 'Accountancy'],
    skills: [
      'Customer discovery',
      'Business model design',
      'Cash-flow planning',
      'Sales communication',
      'Risk assessment',
    ],
    routes: [
      {
        id: 'entrepreneurship-msme-degree',
        title: 'Enterprise-focused undergraduate study',
        qualification: 'BA in Micro, Small and Medium Enterprises: IGNOU programme example',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3 years minimum in the published IGNOU programme; check current structure',
        years: 3,
        steps: [
          'Complete 10+2 and verify the current BAMSME programme guide and admission notice.',
          'Learn enterprise operations, market assessment, documentation and intellectual-property basics.',
          'Interview willing potential users, prototype a service and test costs before committing money.',
          'Before actual trading, verify sector-specific permissions, tax obligations and age-related legal capacity with appropriate advisers. The degree does not grant business licences or funding.',
        ],
        source: {
          title: 'IGNOU BA Micro, Small and Medium Enterprises',
          url: 'https://www.ignou.ac.in/schools/programme/BAMSME',
        },
      },
      {
        id: 'entrepreneurship-learning-pilot',
        title: 'Exploration through structured learning and a safe pilot',
        qualification:
          'Entrepreneurship learning certificate, not a degree or professional licence',
        entryStage: 'class10',
        subjects: [],
        exams: [],
        duration: 'Published Startup India learning programme: 4 weeks; pilot work is self-paced',
        steps: [
          'Review Startup India’s learning resource and confirm registration, access and age conditions before enrolling; continue formal education alongside exploration.',
          'Learn idea validation, finance fundamentals, legal foundations and business planning.',
          'Build a no-spend prototype and gather voluntary feedback; students who are minors should involve a responsible adult before contracts or money handling.',
          'Treat the certificate as learning evidence only. It does not provide DPIIT recognition, investment, guaranteed customers or permission to operate a regulated business.',
        ],
        source: {
          title: 'Startup India learning and development programme',
          url: 'https://www.startupindia.gov.in/content/sih/en/learning-and-development_v2.html',
        },
      },
    ],
    project: {
      title: 'Neighbourhood problem-validation study',
      task: 'Compare three everyday problems, conduct voluntary non-sensitive interviews and prototype one solution without collecting payments.',
      deliverable:
        'An evidence-backed business-model canvas, prototype and a cost/risk checklist; separate observed feedback from assumptions.',
    },
    resource: {
      title: 'Startup India entrepreneurship learning',
      url: 'https://www.startupindia.gov.in/content/sih/en/learning-and-development_v2.html',
    },
    sectors: ['Small enterprises', 'Social enterprises', 'Family businesses', 'Startup ecosystems'],
    progression:
      'Problem explorer → validated pilot operator → enterprise founder or business-development contributor; growth depends on customer evidence, compliance and execution.',
  },
  {
    id: 'business-management',
    title: 'Business & Management',
    domain: 'Business and management',
    description:
      'Coordinate people, operations and customer decisions across organisations. Explore marketing, operations and human resources rather than assuming management means immediately becoming a manager.',
    interests: ['business', 'leadership', 'organising', 'communication'],
    strengths: ['communication', 'analytical thinking', 'teamwork', 'planning'],
    subjects: ['Business Studies', 'Economics', 'Accountancy', 'Mathematics'],
    skills: [
      'Business analysis',
      'Operations planning',
      'Market research',
      'Presentation',
      'Stakeholder communication',
    ],
    routes: [
      {
        id: 'business-bba',
        title: 'Undergraduate business administration',
        qualification: 'Bachelor of Business Administration',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3 years in the IGNOU example; other university structures vary',
        years: 3,
        steps: [
          'Complete Class 12 or the equivalent accepted by the institution; check course-specific admission requirements rather than assuming a compulsory commerce stream.',
          'Study organisational behaviour, accounting, marketing and operations.',
          'Practise interpreting a business dataset and communicating recommendations to a non-specialist audience.',
          'Build supervised experience through verified internships or student organisations; a BBA does not guarantee a management appointment.',
        ],
        source: IGNOU_PROSPECTUS,
      },
      {
        id: 'business-mba',
        title: 'Graduate conversion or specialisation in management',
        qualification: 'Master of Business Administration',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: '2 years minimum in the IGNOU MBA example',
        years: 2,
        steps: [
          'Verify completion of a recognised bachelor’s degree and the selected programme’s marks conditions; the IGNOU example requires a minimum 3-year degree and specified aggregate marks.',
          'Compare specialisations and learning modes against career goals and budget. Entrance tests apply only where the chosen institution requires them.',
          'Complete management coursework and an applied business project; practise ethical use of customer and employee data.',
          'Evaluate verified entry-level or experienced-hire roles against your actual work history. An MBA is not evidence of prior management employment.',
        ],
        source: IGNOU_PROSPECTUS,
      },
    ],
    project: {
      title: 'Service operations improvement brief',
      task: 'Map a fictional service queue, identify bottlenecks and compare two staffing or scheduling scenarios using stated assumptions.',
      deliverable:
        'A process map, spreadsheet and concise proposal with measurable success criteria.',
    },
    resource: {
      title: 'IGNOU business and management study options',
      url: 'https://www.ignou.ac.in/schools/programme/BBA',
    },
    sectors: [
      'Retail and services',
      'Manufacturing operations',
      'Marketing',
      'Human resources',
      'Business consulting',
    ],
    progression:
      'Operations, marketing or HR associate → specialist or team lead → functional management, based on demonstrated experience rather than degree alone.',
  },
  {
    id: 'law',
    title: 'Law & Legal Services',
    domain: 'Law',
    description:
      'Study rights, institutions and legal reasoning to support justice and responsible decision-making. Advocate practice requires recognised legal education and the applicable enrolment and practice conditions.',
    interests: ['justice', 'debate', 'reading', 'public service'],
    strengths: ['critical thinking', 'communication', 'reasoning', 'integrity'],
    subjects: ['Political Science', 'History', 'English', 'Economics'],
    skills: [
      'Legal research',
      'Case analysis',
      'Argument writing',
      'Client communication',
      'Professional ethics',
    ],
    routes: [
      {
        id: 'law-integrated-llb',
        title: 'Integrated law degree after Class 12',
        qualification: 'BCI-recognised 5-year integrated LL.B., such as BA LL.B.',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['CLAT for participating NLUs; other institutions use their own notified process'],
        duration: '5 years for the integrated degree; professional formalities are additional',
        years: 5,
        regulated: true,
        steps: [
          'Complete 10+2 and check programme marks requirements, recognised institution status and the applicable entrance notice. A science stream is not compulsory for the cited CLAT UG route.',
          'Complete the integrated law degree, legal writing, moots and supervised practical exposure.',
          'For advocate practice, meet State Bar Council enrolment and current AIBE/Certificate of Practice requirements. Current AIBE notices permit defined final-semester and undertaking categories; sitting the test is not itself permission to practise.',
          'Do not treat a short legal-studies certificate or an unrelated degree as equivalent to an LL.B. qualifying for advocate enrolment.',
        ],
        source: {
          title: 'Consortium of NLUs: official CLAT UG eligibility',
          url: 'https://consortiumofnlus.ac.in/clat-2027/ug-eligibility.html',
        },
      },
      {
        id: 'law-graduate-llb',
        title: 'Three-year law degree after graduation',
        qualification: 'BCI-recognised 3-year LL.B.',
        entryStage: 'ug',
        subjects: [],
        exams: ['NLSAT-LLB at NLSIU; other institutions use their own notified process'],
        duration:
          '3 years after a completed bachelor’s degree; professional formalities are additional',
        years: 3,
        regulated: true,
        steps: [
          'Complete a recognised bachelor’s degree and verify the chosen law institution’s current eligibility and entrance process. NLSIU publishes a graduate-entry example open to all disciplines with marks conditions.',
          'Complete full-time legal study and practical coursework at a recognised institution.',
          'If seeking advocate practice, complete the applicable State Bar enrolment and AIBE/Certificate of Practice process; check the current official AIBE notice for undertaking and document conditions.',
          'Legal-policy or compliance work and courtroom advocate practice are different scopes; check role requirements rather than assuming every law-related role confers practice rights.',
        ],
        source: {
          title: 'NLSIU: graduate-entry 3-year LL.B. programme',
          url: 'https://www.nls.ac.in/programme/3-year-llb-hons/',
        },
      },
    ],
    project: {
      title: 'Public judgment explainer',
      task: 'Read a published judgment and summarise the issue, reasoning and outcome in plain language, linking the primary text and distinguishing facts from interpretation.',
      deliverable:
        'A cited case brief and public explainer labelled as educational material, not legal advice.',
    },
    resource: {
      title: 'Official AIBE notices and practice certification requirements',
      url: 'https://www.allindiabarexamination.com/',
    },
    sectors: ['Legal services', 'Corporate compliance', 'Public policy', 'Legal aid', 'Academia'],
    progression:
      'Law student → supervised legal trainee → advocate after applicable professional requirements, or legal/compliance specialist according to employer criteria.',
  },
  {
    id: 'design',
    title: 'Design & Creative Problem Solving',
    domain: 'Design and architecture',
    description:
      'Use observation, visual communication and iterative making to create useful products, services and experiences. Design spans communication, textiles, physical products and interaction, not only software interfaces.',
    interests: ['design', 'art', 'creativity', 'innovation'],
    strengths: ['creativity', 'observation', 'spatial reasoning', 'problem solving'],
    subjects: ['Fine Arts', 'English', 'Mathematics'],
    skills: [
      'Design research',
      'Sketching',
      'Prototyping',
      'Visual communication',
      'Usability evaluation',
    ],
    routes: [
      {
        id: 'design-bdes',
        title: 'Bachelor of Design',
        qualification: 'B.Des. in an offered design discipline',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['NID Design Aptitude Test for NID admissions'],
        duration: '4 years for the cited B.Des. structure; verify campus and current programme',
        years: 4,
        steps: [
          'Complete 10+2 or an accepted equivalent. NID’s undergraduate handbook accepts multiple streams but includes age, qualification and document conditions.',
          'Check the current campus offering and handbook: B.Des. and integrated design programmes are not interchangeable durations.',
          'Prepare observation, visual reasoning and making skills for the applicable Design Aptitude Test stages.',
          'Complete foundation and specialised design study with practical projects; document iterations and your contribution to team work.',
        ],
        source: NID_ADMISSION,
      },
      {
        id: 'design-mdes',
        title: 'Graduate entry to specialist design study',
        qualification: 'Master of Design in an eligible discipline',
        entryStage: 'ug',
        subjects: [],
        exams: ['NID Design Aptitude Test for NID M.Des. admissions'],
        duration: '2.5 years for the cited NID M.Des. programme',
        years: 2.5,
        steps: [
          'Complete a recognised bachelor’s degree or a qualification accepted by the current handbook; verify age and discipline-specific conditions rather than assuming every diploma qualifies.',
          'Build design aptitude through observational studies and prototypes; prepare for the notified admission tests.',
          'Select a discipline based on the problems you want to solve and complete specialist studio and project work.',
          'A design qualification is not a B.Arch. or registration as an architect; built-environment design roles have different professional boundaries.',
        ],
        source: {
          title: 'NID official M.Des. admission handbook',
          url: 'https://admissions.nid.edu/NIDA2027/download/MDES_AdmissionsHandbook2027-28.pdf',
        },
      },
    ],
    project: {
      title: 'Accessible public-information redesign',
      task: 'Redesign a confusing fictional notice for different reading abilities. Test comprehension with consenting peers and record what changed after feedback.',
      deliverable:
        'An annotated before/after design, low-fidelity prototype and short evidence-based case study.',
    },
    resource: {
      title: 'NID Andhra Pradesh: design foundation and specialised study',
      url: 'https://www.nid.ac.in/academics/b-des-program/about-b-des-program',
    },
    sectors: [
      'Design studios',
      'Consumer products',
      'Textiles and apparel',
      'Communication design',
      'Service and interaction design',
    ],
    progression:
      'Design learner → junior designer → specialist or design lead, supported by a truthful portfolio and demonstrated practice.',
  },
  {
    id: 'architecture',
    title: 'Architecture & Built Environments',
    domain: 'Design and architecture',
    description:
      'Integrate spatial design, building knowledge and human needs to shape places. Use of the professional title architect is tied to Council of Architecture registration, not a generic design or drafting certificate.',
    interests: ['design', 'buildings', 'environment', 'art'],
    strengths: ['spatial reasoning', 'creativity', 'planning', 'attention to detail'],
    subjects: ['Mathematics', 'Physics', 'Fine Arts'],
    skills: [
      'Architectural drawing',
      'Spatial planning',
      'Building materials',
      'CAD documentation',
      'Accessible design',
    ],
    routes: [
      {
        id: 'architecture-class12-barch',
        title: 'B.Arch. after an eligible Class 12 combination',
        qualification:
          'Recognised Bachelor of Architecture, followed by CoA registration for the architect title',
        entryStage: 'intermediate',
        subjects: ['Physics', 'Mathematics'],
        exams: ['Architecture aptitude test accepted by the admission authority, such as NATA'],
        duration: '5 years for B.Arch.; registration processing is additional',
        years: 5,
        regulated: true,
        steps: [
          'Verify Class 12 Physics and Mathematics plus an allowed additional subject and required aggregate marks under the current CoA regulation. The cited regulation lists Chemistry, Biology and several technical/business subject alternatives.',
          'Check the institution’s accepted aptitude test, admission process and recognition; completing the subject combination does not ensure a seat.',
          'Complete the recognised five-year B.Arch. programme with studios, technical study and required practical work.',
          'Meet CoA registration conditions before using the title architect. Interior-design, drafting and CAD qualifications do not automatically confer that title.',
        ],
        source: COA_ADMISSION,
      },
      {
        id: 'architecture-diploma-barch',
        title: 'Eligible diploma to first-year B.Arch.',
        qualification: 'Recognised 5-year B.Arch. after an accepted 10+3 diploma',
        entryStage: 'diploma',
        subjects: ['Mathematics'],
        exams: ['Architecture aptitude test accepted by the admission authority, such as NATA'],
        duration: '5 years of B.Arch. after the eligible diploma; not automatic lateral entry',
        years: 5,
        regulated: true,
        steps: [
          'Check that the completed qualification is an accepted 10+3 diploma with Mathematics as a compulsory subject and meets the current aggregate requirement.',
          'Take the accepted aptitude test and apply through the institution’s notified admission process.',
          'Enter the first year of the recognised five-year B.Arch. unless a separately verified rule explicitly provides otherwise; a diploma does not imply shortened architecture study.',
          'Complete the degree and CoA registration requirements for use of the architect title. A drafting diploma by itself is not an equivalent professional qualification.',
        ],
        source: COA_ADMISSION,
      },
    ],
    project: {
      title: 'Inclusive reading-room concept',
      task: 'Create a conceptual layout for a fictional community reading room, explaining circulation, daylight and accessibility assumptions. Do not present it as construction-ready or code-certified.',
      deliverable:
        'A scaled concept plan, model or sketches, and a design rationale with an explicit educational-use disclaimer.',
    },
    resource: {
      title: 'Council of Architecture: recognition, registration and professional guidance',
      url: 'https://coa.gov.in/',
    },
    sectors: [
      'Architectural practices',
      'Built-environment consulting',
      'Conservation',
      'Public infrastructure',
      'Academic research',
    ],
    progression:
      'Architecture student → supervised architectural work → registered architect after CoA requirements → specialist or practice leadership through experience.',
  },
  {
    id: 'media',
    title: 'Media, Journalism & Communication',
    domain: 'Arts, media and communication',
    description:
      'Research stories, verify claims and communicate clearly through writing, audio, video or digital media. Ethical sourcing and audience trust are as important as creative production.',
    interests: ['writing', 'communication', 'storytelling', 'current affairs'],
    strengths: ['communication', 'curiosity', 'creativity', 'critical thinking'],
    subjects: ['English', 'History', 'Political Science', 'Fine Arts'],
    skills: ['Reporting', 'Fact checking', 'Interviewing', 'Editing', 'Digital storytelling'],
    routes: [
      {
        id: 'media-journalism-degree',
        title: 'Undergraduate journalism and digital media',
        qualification: 'BA in Journalism and Digital Media or an eligible communication programme',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3–4 years depending on the degree and exit structure',
        years: 4,
        steps: [
          'Complete 10+2 or an accepted equivalent and verify the current programme’s entry requirements.',
          'Study media, reporting, communication law and digital production; learn to trace a claim to its original source.',
          'Produce consent-based interviews and original media pieces with captions, accessible transcripts and a corrections policy.',
          'Use verified internships or supervised newsroom experience to explore a role. Never label a student publication as professional employment.',
        ],
        source: IGNOU_PROSPECTUS,
      },
      {
        id: 'media-graduate-diploma',
        title: 'Graduate conversion to journalism',
        qualification: 'Post Graduate Diploma in Journalism and Mass Communication',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: '1 year minimum in the IGNOU PGJMC example',
        years: 1,
        steps: [
          'Complete a bachelor’s degree; the cited IGNOU programme accepts any subject and requires English expression, computer working knowledge and internet access.',
          'Study reporting, editing, broadcast and online journalism, media ethics and law.',
          'Create a sourced reporting portfolio and develop domain knowledge from your original discipline.',
          'Compare verified writing, production or communication openings against your skills; the diploma does not guarantee press accreditation or employment.',
        ],
        source: {
          title: 'IGNOU PG Diploma in Journalism and Mass Communication',
          url: 'https://www.ignou.ac.in/schools/programme/PGJMC',
        },
      },
    ],
    project: {
      title: 'Local issue evidence explainer',
      task: 'Explain a public issue using primary records and consenting interviews. Mark uncertainty, avoid identifying vulnerable people and separate reporting from opinion.',
      deliverable:
        'An original article or short audio/video report with a source list, permissions record and accessible transcript.',
    },
    resource: {
      title: 'IGNOU journalism and digital media curriculum',
      url: 'https://www.ignou.ac.in/schools/programme/BAFJDM',
    },
    sectors: [
      'News media',
      'Publishing',
      'Public communication',
      'Digital production',
      'Development communication',
    ],
    progression:
      'Student contributor → reporter, producer or communication associate → editor or specialist with verified work and ethical editorial practice.',
  },
  {
    id: 'psychology',
    title: 'Psychology & Behavioural Studies',
    domain: 'Psychology and social sciences',
    description:
      'Understand learning, behaviour and human experience through evidence and ethical research. General psychology study supports several roles; clinical psychologist practice requires the separate recognised professional route and registration.',
    interests: ['helping people', 'behaviour', 'research', 'listening'],
    strengths: ['empathy', 'observation', 'critical thinking', 'communication'],
    subjects: ['Psychology', 'Biology', 'Statistics', 'English'],
    skills: [
      'Behavioural research',
      'Research ethics',
      'Statistical reasoning',
      'Active listening',
      'Evidence appraisal',
    ],
    routes: [
      {
        id: 'psychology-ba',
        title: 'Undergraduate psychology foundation',
        qualification: 'BA / B.Sc. Psychology, subject to institution requirements',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3–4 years depending on the degree structure',
        years: 4,
        steps: [
          'Complete Class 12 and check the chosen institution’s requirements. IGNOU’s BA psychology example accepts 10+2 or equivalent without a compulsory science stream.',
          'Study cognitive, social and developmental psychology, research methods and statistics.',
          'Build non-diagnostic research and communication experience with supervision, consent and privacy safeguards.',
          'A general psychology bachelor’s degree does not qualify you for registered clinical psychologist practice or medical prescribing. Plan further study against the actual role’s requirements.',
        ],
        source: IGNOU_PROSPECTUS,
      },
      {
        id: 'psychology-general-ma',
        title: 'Graduate entry to general psychology study',
        qualification: 'MA Psychology: general academic qualification',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: '2 years minimum in the IGNOU MAPC example',
        years: 2,
        steps: [
          'Complete a recognised bachelor’s degree; IGNOU MAPC publishes an any-discipline entry example. Other universities may require previous psychology study.',
          'Complete theoretical study, research methods, practicum and supervised project requirements.',
          'Explore organisational, research, training and other nonclinical roles within competence and employer requirements.',
          'Even if a general MA includes clinical coursework, it is not automatically an RCI-recognised clinical professional qualification. Verify the separate course approval and registration category before any clinical practice claim.',
        ],
        source: {
          title: 'IGNOU MA Psychology: entry and curriculum',
          url: 'https://www.ignou.ac.in/schools/programme/MAPC',
        },
      },
      {
        id: 'psychology-clinical-professional',
        title: 'Recognised clinical psychology professional training',
        qualification:
          'RCI-recognised Master in Clinical Psychology and applicable CRR registration',
        entryStage: 'ug',
        subjects: ['Psychology'],
        exams: ['Institutional entrance examination and interview under the RCI course framework'],
        duration:
          '2 years of professional training after the specified psychology qualification; bridging may add study',
        years: 2,
        regulated: true,
        steps: [
          'Verify the current RCI curriculum: the cited Master in Clinical Psychology requires a four-year BA/B.Sc. in Psychology with specified marks; defined three-year psychology graduates need the accepted bridge or first year of master’s study.',
          'Confirm that the exact institution, course and intake period are RCI approved; do not substitute a general MA or online certificate.',
          'Complete entrance selection, supervised clinical training, practicum and course assessment.',
          'Apply for the appropriate Central Rehabilitation Register category and practise only within that qualification’s authorised scope. This is not a medical degree and does not confer physician prescribing rights.',
        ],
        source: RCI_PROGRAMMES,
      },
    ],
    project: {
      title: 'Evidence-based learning-habits review',
      task: 'Compare published evidence on two study strategies and create a neutral information guide. Do not diagnose peers, administer clinical tests or collect mental-health histories.',
      deliverable:
        'An annotated evidence review and accessible study-habits leaflet with limitations and source links.',
    },
    resource: {
      title: 'RCI training programmes and qualification scope',
      url: 'https://rehabcouncil.nic.in/regular-mode/',
    },
    sectors: [
      'Behavioural research',
      'Education support',
      'Organisational development',
      'Community programmes',
      'Clinical services only after recognised qualification and registration',
    ],
    progression:
      'Psychology learner → research or organisational support work → specialist through further study; clinical practice follows the separate approved training and registration pathway.',
  },
  {
    id: 'social-sciences',
    title: 'Social Sciences & Community Development',
    domain: 'Psychology and social sciences',
    description:
      'Investigate how communities and institutions work, evaluate public problems and support responsible social programmes. Sociology, policy research and social-work practice offer related but distinct learning paths.',
    interests: ['society', 'public service', 'research', 'helping people'],
    strengths: ['empathy', 'critical thinking', 'communication', 'observation'],
    subjects: ['Sociology', 'Political Science', 'History', 'Economics'],
    skills: [
      'Social research',
      'Community engagement',
      'Policy analysis',
      'Qualitative analysis',
      'Ethical documentation',
    ],
    routes: [
      {
        id: 'social-sciences-sociology',
        title: 'Sociology and social research foundation',
        qualification: 'BA Sociology or a relevant social-science major',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3–4 years depending on programme and degree structure',
        years: 4,
        steps: [
          'Complete 10+2 or an accepted equivalent and verify university requirements; the cited IGNOU sociology route is not restricted to humanities students.',
          'Study social theory, institutions, inequality and research methods.',
          'Analyse public documents or open datasets and learn consent-based interviewing with supervision.',
          'Compare verified research, programme-support or further-study options. A general social-science degree is not a clinical, legal or teaching licence.',
        ],
        source: IGNOU_PROSPECTUS,
      },
      {
        id: 'social-sciences-social-work',
        title: 'Social work with supervised field practice',
        qualification: 'Bachelor of Social Work',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: '3 years minimum in the cited IGNOU programme; degree structures may vary',
        years: 3,
        steps: [
          'Complete 10+2 and confirm the current programme’s eligibility and fieldwork arrangements.',
          'Study social-work values, community organisation, social policy and research methods.',
          'Complete supervised field practice with consent, safeguarding and confidentiality; do not independently handle sensitive cases as an untrained student.',
          'Explore social-sector roles according to the organisation’s criteria. Social-work training is not equivalent to registered clinical psychology or medical practice.',
        ],
        source: {
          title: 'IGNOU Bachelor of Social Work: programme and field practice',
          url: 'https://www.ignou.ac.in/schools/programme/BFSW',
        },
      },
    ],
    project: {
      title: 'Public-service access map',
      task: 'Use official public information to map service access in a sample area, identify information gaps and propose an accessible guide without collecting personal case records.',
      deliverable:
        'A source-linked service map and a short policy note separating evidence from proposed improvements.',
    },
    resource: {
      title: 'IGNOU Sociology: social theory and research methods',
      url: 'https://www.ignou.ac.in/schools/programme/MSO',
    },
    sectors: [
      'Community organisations',
      'Social research',
      'Public policy',
      'Development programmes',
      'CSR programmes',
    ],
    progression:
      'Fieldwork learner → programme or research associate → community-development, evaluation or policy specialist through experience and relevant further study.',
  },
  {
    id: 'teaching',
    title: 'Teaching & Education',
    domain: 'Education and research',
    description:
      'Help learners understand ideas through subject expertise, inclusive teaching and careful assessment. Qualification requirements depend on school stage, subject and recruiting authority; one teacher-education degree is not valid for every post.',
    interests: ['teaching', 'helping people', 'communication', 'learning'],
    strengths: ['patience', 'communication', 'empathy', 'planning'],
    subjects: ['Education', 'English', 'Psychology'],
    skills: [
      'Lesson planning',
      'Inclusive pedagogy',
      'Assessment design',
      'Classroom communication',
      'Learner safeguarding',
    ],
    routes: [
      {
        id: 'teaching-itep',
        title: 'Integrated teacher education after Class 12',
        qualification:
          '4-year Integrated Teacher Education Programme in a chosen subject and school stage',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['NCET for participating ITEP institutions'],
        duration: '4 years; recruitment tests and selection are additional',
        years: 4,
        regulated: true,
        steps: [
          'Complete 10+2 or the accepted equivalent; check the institution’s subject major, marks requirements and offered school-stage specialisation.',
          'Prepare for NCET and apply to an NCTE-recognised participating programme through the notified process.',
          'Complete subject study, pedagogy and supervised school experience; maintain a truthful lesson and reflection portfolio.',
          'For employment, check the target school stage, subject qualifications and applicable TET/recruitment rules separately. NCET is an admission test, not a teacher appointment or a TET substitute.',
        ],
        source: {
          title: 'NTA official NCET and four-year ITEP guidance',
          url: 'https://exams.nta.nic.in/ncet/',
        },
      },
      {
        id: 'teaching-graduate-bed',
        title: 'Subject graduation followed by recognised B.Ed.',
        qualification: 'Eligible subject degree plus NCTE-recognised B.Ed.',
        entryStage: 'ug',
        subjects: [],
        exams: ['Admission selection or entrance test as notified by the state or university'],
        duration:
          '2-year B.Ed. under the cited norms, after eligible graduation; verify current programme rules',
        years: 2,
        regulated: true,
        steps: [
          'Verify the completed degree’s subjects and marks against the institution’s B.Ed. entry conditions and current NCTE rules; undergraduate enrolment alone is not completion.',
          'Choose a recognised programme and matching teaching subjects. Open/distance B.Ed. routes have additional eligibility conditions and are not an automatic alternative for every graduate.',
          'Complete pedagogy, assessment and supervised school internship requirements.',
          'Check the exact school stage and recruitment notice, including TET where applicable. B.Ed. alone must not be presented as universal eligibility for primary-school teaching, special education or college faculty posts.',
        ],
        source: {
          title: 'NCTE recognition norms: B.Ed. qualification and programme scope',
          url: 'https://thc.nic.in/Central%20Governmental%20Regulations/NCTE%20%28Recognition%20Norms%20and%20Procedure%20Regulation%202014.pdf',
        },
      },
    ],
    project: {
      title: 'Inclusive micro-lesson and assessment',
      task: 'Prepare a short lesson on a familiar subject with an accessible alternative explanation and a formative assessment. Trial it with consenting peers, not unsupervised children.',
      deliverable:
        'A lesson plan, teaching material, answer rubric and reflection based on observed learning feedback.',
    },
    resource: {
      title: 'NCTE professional standards and teacher education guidance',
      url: 'https://web.ncte.gov.in/en',
    },
    sectors: [
      'School education',
      'Learning-content development',
      'Community learning',
      'Education support',
      'Teacher development after appropriate experience',
    ],
    progression:
      'Teacher-education student → qualified applicant under stage-specific rules → teacher → subject, curriculum or educational leadership through verified experience.',
  },
  {
    id: 'research',
    title: 'Humanities & Social-Science Research',
    domain: 'Education and research',
    description:
      'Ask focused questions, evaluate evidence and contribute new knowledge about society, culture or education. Research support, doctoral study and university teaching are distinct goals with different requirements.',
    interests: ['research', 'reading', 'society', 'learning'],
    strengths: ['curiosity', 'critical thinking', 'analytical thinking', 'writing'],
    subjects: ['Sociology', 'History', 'Political Science', 'Economics', 'Education'],
    skills: [
      'Literature review',
      'Research design',
      'Evidence synthesis',
      'Research ethics',
      'Academic writing',
    ],
    routes: [
      {
        id: 'research-postgraduate-foundation',
        title: 'Master’s study and research-method development',
        qualification:
          'Relevant master’s degree; MA Sociology is an any-discipline graduate-entry example',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: '2 years minimum for the cited MA Sociology programme',
        years: 2,
        steps: [
          'Complete a recognised bachelor’s degree and verify the selected master’s prerequisites; IGNOU MA Sociology provides a published graduate-entry example.',
          'Study theory, research methodology and the ethical use of qualitative or quantitative evidence.',
          'Develop a supervised proposal and original evidence review; seek research experience only through verified opportunities.',
          'A master’s can support research skill development but does not itself award a doctorate or guarantee a fellowship or university faculty appointment.',
        ],
        source: {
          title: 'IGNOU MA Sociology: graduate entry and research-method curriculum',
          url: 'https://www.ignou.ac.in/schools/programme/MSO',
        },
      },
      {
        id: 'research-doctoral',
        title: 'Doctoral research after eligible postgraduate study',
        qualification: 'Ph.D. in an eligible humanities, social-science or education discipline',
        entryStage: 'pg',
        subjects: [],
        exams: ['University-notified doctoral selection, which may use UGC-NET and interview'],
        duration:
          'Minimum 3 years including coursework under the cited doctoral regulations; completion varies',
        years: 3,
        steps: [
          'Verify completed postgraduate qualification, discipline fit and marks conditions under the current university notice; the cited adopted UGC framework describes master’s eligibility and defined alternative qualifications.',
          'Identify a feasible research question and supervisor fit, then complete the notified selection process. NET qualification is not automatic admission or funding.',
          'Complete research-method and ethics coursework, supervised original research, progress reviews and thesis examination.',
          'For university teaching, separately check current NET/SET/Ph.D. and recruitment requirements. A Ph.D. is not a school-teaching qualification or a guaranteed academic job; distance/online Ph.D. is not permitted by the cited framework.',
        ],
        source: UOH_PHD,
      },
    ],
    project: {
      title: 'Reproducible public-policy evidence review',
      task: 'Frame a narrow research question, document a search strategy and compare published evidence or an open dataset. Report limitations and avoid inventing results.',
      deliverable:
        'A referenced research note, evidence matrix and reproducible analysis or transparent review procedure.',
    },
    resource: {
      title: 'NTA UGC-NET: research fellowship and faculty eligibility guidance',
      url: 'https://ugcnet.nta.ac.in/',
    },
    sectors: [
      'Universities',
      'Research institutes',
      'Policy organisations',
      'Education research',
      'Nonprofit evaluation',
    ],
    progression:
      'Research-method learner → research associate or doctoral scholar after selection → specialist researcher or faculty applicant under applicable recruitment rules.',
  },
];
