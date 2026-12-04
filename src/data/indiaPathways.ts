import type {
  AcademicBackground,
  AcademicPathwaySelection,
  CareerDNA,
  IndiaPathwayId,
  IndiaStageId,
  MilestonePhase,
} from '../types/career';

export interface PathwayExam {
  name: string;
  timing: string;
  unlocks: string;
  prepNote: string;
}

export interface PathwayInternshipWindow {
  window: string;
  focus: string;
}

export interface PathwayJobExit {
  label: string;
  roles: string;
  note: string;
}

export interface PathwayStage {
  id: IndiaStageId;
  shortLabel: string;
  title: string;
  duration: string;
  summary: string;
  entranceExams: PathwayExam[];
  internshipWindows: PathwayInternshipWindow[];
  jobExitPoints: PathwayJobExit[];
  suggestedMilestone: {
    title: string;
    phase: MilestonePhase;
    estimatedHours: number;
    targetWeek: string;
    description: string;
  };
}

export interface IndiaPathwayRoute {
  id: IndiaPathwayId;
  title: string;
  shortTitle: string;
  tagline: string;
  defaultTargetStageId: IndiaStageId;
  stages: PathwayStage[];
}

export type StageProgressStatus = 'completed' | 'current' | 'planned' | 'beyond_target';

export const INDIA_PATHWAY_ROUTES: IndiaPathwayRoute[] = [
  {
    id: 'pcm-btech',
    title: '10th → Intermediate (PCM / MPC) → B.Tech → M.Tech → PhD',
    shortTitle: 'MPC / PCM → B.Tech → M.Tech → PhD',
    tagline:
      'Classic Indian engineering & research progression with JEE/EAMCET, UG internships, campus/off-campus job exits, GATE for M.Tech/PSUs, and PhD research.',
    defaultTargetStageId: 'pg-mtech',
    stages: [
      {
        id: 'class-10',
        shortLabel: 'Class 10',
        title: 'Class 10 Board Foundation',
        duration: '1 year',
        summary:
          'Lock strong Mathematics and Science fundamentals and choose between Intermediate (MPC/PCM) or a 3-year Polytechnic Diploma.',
        entranceExams: [
          {
            name: 'Class 10 Board Exams (CBSE / ICSE / State SSC)',
            timing: 'Feb–Apr of Class 10',
            unlocks: 'Admission to Class 11–12 MPC/PCM or Polytechnic streams',
            prepNote: 'Focus on Algebra, Trigonometry, Physics concepts, and basic logic.',
          },
          {
            name: 'POLYCET / State Polytechnic Entrance (Alternative)',
            timing: 'Apr–Jun after Class 10',
            unlocks: '3-year Engineering Diploma if you prefer hands-on early entry',
            prepNote: 'Optional backup if you want practical lab training straight after 10th.',
          },
        ],
        internshipWindows: [
          {
            window: 'Summer after Class 10 Boards',
            focus: 'Not formal internships yet—build your first Python or HTML/CSS mini-project and GitHub account.',
          },
        ],
        jobExitPoints: [
          {
            label: 'No direct tech job exit',
            roles: 'Continue into Intermediate (MPC) or Diploma',
            note: 'Entry requirements vary by role. Prioritise school, exploration and supervised activities at this stage.',
          },
        ],
        suggestedMilestone: {
          title: 'Compare Post-10th Streams (MPC vs Polytechnic) & Set Math Baseline',
          phase: 'Foundation',
          estimatedHours: 8,
          targetWeek: 'Weeks 1–2',
          description: 'Review Class 11–12 MPC syllabus vs Diploma curriculum and complete a Python starter notebook.',
        },
      },
      {
        id: 'intermediate-pcm',
        shortLabel: 'Inter (PCM)',
        title: 'Intermediate / Class 11–12 (MPC / PCM)',
        duration: '2 years',
        summary:
          'Build Physics, Chemistry, and Mathematics depth while preparing for national and state engineering entrance exams.',
        entranceExams: [
          {
            name: 'JEE Main (Session 1 & 2)',
            timing: 'Jan & Apr of Class 12',
            unlocks: 'NITs, IIITs, GFTIs, and eligibility for JEE Advanced',
            prepNote: 'Prioritize NCERT mastery, timed mock tests, and high-weightage Calculus & Mechanics.',
          },
          {
            name: 'JEE Advanced',
            timing: 'May–Jun after JEE Main',
            unlocks: 'IIT B.Tech & Integrated Dual-Degree programs',
            prepNote: 'Requires multi-concept problem solving beyond formula memorization.',
          },
          {
            name: 'State CETs (TS/AP EAPCET, MHT-CET, KCET, WBJEE) & BITSAT / VITEEE',
            timing: 'Apr–Jun of Class 12',
            unlocks: 'Top state engineering colleges, BITS Pilani, and private universities',
            prepNote: 'Speed + accuracy tests—never depend on a single entrance exam.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-12th Counseling Break (Jun–Aug)',
            focus: 'Learn Git, Linux basics, and C/Python before Semester 1 starts.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Early Technical Entry (Rare)',
            roles: 'NDA / Technical Entry Scheme (TES) or Freelance Web Prototyping',
            note: 'Most engineering students proceed to B.Tech/B.E. for full campus & product-company access.',
          },
        ],
        suggestedMilestone: {
          title: 'Map JEE Main + State EAPCET / BITSAT Exam Calendar & Mock Plan',
          phase: 'Foundation',
          estimatedHours: 14,
          targetWeek: 'Weeks 1–3',
          description: 'Create a 2-attempt mock schedule across JEE Main, state CET, and backup university exams.',
        },
      },
      {
        id: 'ug-btech',
        shortLabel: 'B.Tech / B.E.',
        title: 'Undergraduate Engineering (B.Tech / B.E.)',
        duration: '4 years (8 semesters)',
        summary:
          'Core CS/Engineering degree where your skills, GitHub projects, hackathons, internships, and CGPA turn into real offers—or prepare you for GATE/MS.',
        entranceExams: [
          {
            name: 'GATE (choose a paper accepted by the programme)',
            timing: 'Feb of 3rd & Final Year',
            unlocks: 'Applications to eligible postgraduate programmes and selected employer recruitment processes; funding and selection are separate',
            prepNote: 'Check the current GATE qualification and year-of-study rules before registering.',
          },
          {
            name: 'GRE & IELTS / TOEFL (if targeting MS abroad)',
            timing: '6th–7th Semester',
            unlocks: 'US / European / Singapore MS in CS, AI, or Systems',
            prepNote: 'Pair scores with 1–2 strong research/engineering projects and faculty LORs.',
          },
        ],
        internshipWindows: [
          {
            window: 'After 2nd Year (Summer · Sem 4 → 5)',
            focus: 'Startups, GSoC / open-source fellowships, campus research labs, and first production PRs.',
          },
          {
            window: 'After 3rd Year (Pre-Final Summer · Sem 6 → 7)',
            focus: 'Prime campus & off-campus internship season (SDE, Backend, AI/ML, Cloud) ; any return offer is a separate employer decision.',
          },
          {
            window: 'Final Year (Sem 8 · 6-Month Internship)',
            focus: 'Ask your department whether a supervised industry capstone can count towards the degree. A later job requires a separate offer.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Primary Job Exit — Direct After B.Tech',
            roles: 'Software Engineer (SDE-1), Backend / Full-Stack / Cloud / Junior ML Engineer, Analyst',
            note: 'Review advertised requirements and show evidence of your work. Postgraduate study can remain a later option.',
          },
          {
            label: 'PSU / Government Tech Exit via GATE',
            roles: 'Technical roles in participating organisations, subject to a specific recruitment notice',
            note: 'Check the year, discipline and selection process in each notice. A GATE result is not a job offer.',
          },
        ],
        suggestedMilestone: {
          title: 'Target 3rd-Year Summer Internship + 3rd-Year GATE Diagnostic Attempt',
          phase: 'Internship Readiness',
          estimatedHours: 20,
          targetWeek: 'Weeks 4–8',
          description: 'Ship one deployed backend/AI portfolio project, prepare resume/DSA, and shortlist summer internship targets.',
        },
      },
      {
        id: 'pg-mtech',
        shortLabel: 'M.Tech / MS',
        title: 'Postgraduate Specialization (M.Tech / MS by Research)',
        duration: '2 years',
        summary:
          'Deepen specialization in Distributed Systems, AI/ML, VLSI, or Security through IIT/IISc/NIT/IIIT labs, thesis work, and supervised projects.',
        entranceExams: [
          {
            name: 'GATE Score + COAP / CCMT Counseling + IIIT PGEE',
            timing: 'Mar–Jul post-GATE results',
            unlocks: 'IITs, IISc Bengaluru, NITs, and IIIT Hyderabad M.Tech/MS seats',
            prepNote: 'Check programme-specific applications and selection requirements separately from counselling.',
          },
          {
            name: 'UGC-NET / CSIR-NET or Direct Institute PhD Screening',
            timing: 'Final Year of M.Tech',
            unlocks: 'PhD fellowships (JRF) and academic research eligibility across India',
            prepNote: 'Prepare a writing sample or project report; publication and entry requirements vary.',
          },
        ],
        internshipWindows: [
          {
            window: 'Summer after M.Tech Year 1',
            focus: 'R&D labs (Microsoft Research, Google Research, Adobe, Qualcomm, Intel, ISRO/DRDO labs) and specialized product teams.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Specialized Industry / R&D Job Exit',
            roles: 'Early-career specialist engineering or research-assistant roles; experience requirements vary',
            note: 'Use your dissertation and methods as evidence when an advertised role matches your skills.',
          },
        ],
        suggestedMilestone: {
          title: 'Plan GATE CS/DA Core Subjects & Shortlist M.Tech / MS Specializations',
          phase: 'Core Engineering',
          estimatedHours: 24,
          targetWeek: 'Weeks 6–10',
          description: 'Align OS, DBMS, CN, Algorithms, and Linear Algebra preparation with IIT/IISc/IIIT M.Tech criteria.',
        },
      },
      {
        id: 'phd',
        shortLabel: 'PhD',
        title: 'Doctoral Research (PhD in CS / AI / Engineering)',
        duration: '3–5 years',
        summary:
          'Original research contributing publishable papers, open benchmarks, or core systems breakthroughs—leading to research labs, deep-tech founding, or faculty roles.',
        entranceExams: [
          {
            name: 'IIT / IISc / IIIT Written Test & Research Interview (or Direct PhD after B.Tech)',
            timing: 'Apr–Jun (Autumn cycle) & Nov–Dec (Spring cycle)',
            unlocks: 'An application to a doctoral programme; confirm funding and fellowship rules separately',
            prepNote: 'Prepare a 1-page research statement aligned to 2–3 target faculty labs.',
          },
        ],
        internshipWindows: [
          {
            window: 'PhD Years 2–4 (Visiting / Lab Internships)',
            focus: 'Industrial research internships (Google DeepMind, MSR India, IBM Research, Meta FAIR, NVIDIA) and international lab visits.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Research, Academia & Deep-Tech Leadership',
            roles: 'Research Scientist, Assistant Professor (IIT/NIT/IIIT), Principal AI/Systems Architect, Deep-Tech Founder',
            note: 'Show your contribution to research. Faculty and senior roles usually have additional selection criteria.',
          },
        ],
        suggestedMilestone: {
          title: 'Draft 1-Page Research Interest Statement & Shortlist 3 Faculty Labs',
          phase: 'Projects & Proof',
          estimatedHours: 16,
          targetWeek: 'Weeks 8–12',
          description: 'Read 5 recent papers in your focus domain and reproduce one baseline experiment in a public GitHub repo.',
        },
      },
    ],
  },
  {
    id: 'diploma-btech',
    title: '10th → Polytechnic Diploma (3-yr) → B.Tech Lateral Entry → Industry / M.Tech',
    shortTitle: 'Polytechnic Diploma → Lateral B.Tech',
    tagline:
      'Hands-on post-10th engineering route entering B.Tech directly in 2nd year via ECET, with an early technician/junior developer job exit after Diploma.',
    defaultTargetStageId: 'ug-btech-lateral',
    stages: [
      {
        id: 'class-10',
        shortLabel: 'Class 10',
        title: 'Class 10 Board & POLYCET Entry',
        duration: '1 year',
        summary: 'Enter a 3-year state Polytechnic Diploma right after Class 10 for practical lab and coding exposure early.',
        entranceExams: [
          {
            name: 'POLYCET / State Polytechnic Entrance Exam',
            timing: 'Apr–Jun after Class 10',
            unlocks: 'Government & private 3-year Diploma in CSE, ECE, IT, or EEE',
            prepNote: 'Focus on Class 10 Maths, Physics, and Chemistry speed.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-10th Summer',
            focus: 'Learn basic C/Python and hardware/networking fundamentals.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Continue to Diploma',
            roles: 'Build technical foundation first',
            note: 'Diploma gives you your first real technical credential in 3 years.',
          },
        ],
        suggestedMilestone: {
          title: 'Prepare POLYCET Syllabus & Shortlist CSE / IT Polytechnic Colleges',
          phase: 'Foundation',
          estimatedHours: 10,
          targetWeek: 'Weeks 1–2',
          description: 'Review state POLYCET cutoff ranks and branch curriculum.',
        },
      },
      {
        id: 'polytechnic-diploma',
        shortLabel: 'Diploma (3 yr)',
        title: 'Polytechnic Engineering Diploma (CSE / IT / ECE)',
        duration: '3 years',
        summary:
          'Hands-on engineering labs, programming fundamentals, and industrial training where offered by the institution.',
        entranceExams: [
          {
            name: 'State ECET (TS/AP ECET, LEET, JELET)',
            timing: 'May–Jun of Diploma Final Year',
            unlocks: 'Application for lateral entry where the state and institution recognise the diploma and branch',
            prepNote: 'Check counselling, branch equivalence and seat availability in the state notification.',
          },
        ],
        internshipWindows: [
          {
            window: 'Diploma 6th Semester Industrial Training',
            focus: 'Ask your polytechnic about approved training hosts, supervision and duration.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Early Job Exit — After Diploma',
            roles: 'Junior Web/Support Engineer, System/Network Technician, SSC JE / RRB JE',
            note: 'Viable early earning exit; can also pursue B.Tech lateral entry immediately for full SDE career growth.',
          },
        ],
        suggestedMilestone: {
          title: 'Complete Industrial Training Project + ECET Lateral Entry Mock Plan',
          phase: 'Core Engineering',
          estimatedHours: 16,
          targetWeek: 'Weeks 3–6',
          description: 'Document your industrial training project on GitHub and start weekly ECET mock tests.',
        },
      },
      {
        id: 'ug-btech-lateral',
        shortLabel: 'B.Tech (Lateral)',
        title: 'B.Tech Lateral Entry (2nd to 4th Year)',
        duration: '3 years',
        summary:
          'Join B.Tech directly in 2nd year—use your practical Diploma head start to focus early on DSA, backend/cloud systems, and 3rd-year internships.',
        entranceExams: [
          {
            name: 'GATE (CS / DA) in 3rd / Final Year',
            timing: 'Feb of 3rd & 4th Year',
            unlocks: 'IIT/NIT M.Tech and PSU tech roles',
            prepNote: 'Bridge Engineering Mathematics early in Semester 3.',
          },
        ],
        internshipWindows: [
          {
            window: 'After 3rd Year Summer & Sem 8 Capstone',
            focus: 'Campus & off-campus SDE / Cloud / DevOps internships ; any return offer is separate.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Primary Job Exit — After B.Tech',
            roles: 'Software Engineer, Backend / Cloud / Full-Stack Engineer, PSU Technical Roles',
            note: 'Check degree recognition and each employer’s role-specific requirements.',
          },
        ],
        suggestedMilestone: {
          title: 'Bridge Engineering Math + Ship 1 Deployed Full-Stack / Backend API',
          phase: 'Projects & Proof',
          estimatedHours: 20,
          targetWeek: 'Weeks 4–8',
          description: 'Turn Diploma practical experience into a tested cloud-deployed portfolio project.',
        },
      },
      {
        id: 'pg-mtech',
        shortLabel: 'M.Tech / MS',
        title: 'M.Tech / Specialized Postgraduate Degree',
        duration: '2 years',
        summary: 'Optional specialization via GATE for R&D labs, systems engineering, or academic progression toward PhD.',
        entranceExams: [
          {
            name: 'GATE + COAP / CCMT',
            timing: 'Feb–Jul',
            unlocks: 'IIT / IISc / NIT M.Tech programs',
            prepNote: 'Check the postgraduate programme’s required degree and GATE paper.',
          },
        ],
        internshipWindows: [
          {
            window: 'M.Tech Year 1 Summer',
            focus: 'R&D / specialized engineering team internship.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Specialist / R&D career options',
            roles: 'Systems Engineer, ML Engineer, Cloud Architect',
            note: 'Strong trajectory for deep technical leadership.',
          },
        ],
        suggestedMilestone: {
          title: 'Audit GATE CS/DA Core Readiness',
          phase: 'Internship Readiness',
          estimatedHours: 14,
          targetWeek: 'Weeks 8–10',
          description: 'Take a timed previous-year GATE paper and log weak CS core subjects.',
        },
      },
    ],
  },
  {
    id: 'bsc-bca-mca',
    title: '10th → Intermediate → B.Sc CS / BCA → MCA / M.Sc → PhD',
    shortTitle: 'Inter → BCA / B.Sc CS → MCA → PhD',
    tagline:
      'Software and computing pathway for students choosing BCA or B.Sc Computer Science, with NIMCET for participating MCA programmes or other institution-specific admission routes.',
    defaultTargetStageId: 'pg-mca',
    stages: [
      {
        id: 'class-10',
        shortLabel: 'Class 10',
        title: 'Class 10 Board Foundation',
        duration: '1 year',
        summary: 'Check subject requirements for your proposed undergraduate course and the current NIMCET brochure; school subjects alone do not establish postgraduate eligibility.',
        entranceExams: [
          {
            name: 'Class 10 Board Exams',
            timing: 'Feb–Apr',
            unlocks: 'Intermediate (MPC / MEC / Commerce with Maths)',
            prepNote: 'Keeping Maths in 11th–12th expands top MCA and data-science eligibility.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-10th Summer',
            focus: 'Explore coding basics (HTML, CSS, Python) to test interest in software.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Continue to Class 11–12',
            roles: 'Build academic eligibility',
            note: 'Complete 10+2 before undergraduate computing programs.',
          },
        ],
        suggestedMilestone: {
          title: 'Verify Math Requirement for Top BCA / B.Sc CS & NIT MCA Programs',
          phase: 'Foundation',
          estimatedHours: 6,
          targetWeek: 'Week 1',
          description: 'Check CUET-UG and NIMCET eligibility criteria before locking Class 11 subjects.',
        },
      },
      {
        id: 'intermediate-general',
        shortLabel: 'Inter (11–12)',
        title: 'Intermediate / Class 11–12 (MPC / MEC / Commerce+Maths)',
        duration: '2 years',
        summary: 'Prepare for CUET-UG / university entrances for strong B.Sc CS or BCA colleges.',
        entranceExams: [
          {
            name: 'CUET-UG / State Degree Admissions / University Entrances',
            timing: 'May–Jul of Class 12',
            unlocks: 'Central & top state university B.Sc CS / BCA / B.Stat programs',
            prepNote: 'Focus on Quantitative Aptitude, Maths, and Computer Science electives.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-12th Break',
            focus: 'Build a personal portfolio site and learn Git basics.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Continue to Undergraduate Degree',
            roles: 'Proceed to BCA / B.Sc CS',
            note: 'Undergraduate degree unlocks structured campus placements and internships.',
          },
        ],
        suggestedMilestone: {
          title: 'Shortlist CUET-UG & State B.Sc CS / BCA Programs',
          phase: 'Foundation',
          estimatedHours: 8,
          targetWeek: 'Weeks 1–2',
          description: 'Compare 3-year vs 4-year NEP Honours computing degrees.',
        },
      },
      {
        id: 'ug-bsc-bca',
        shortLabel: 'BCA / B.Sc CS',
        title: 'Undergraduate Computing (BCA / B.Sc CS · 3–4 yrs)',
        duration: '3–4 years',
        summary:
          'Build real web, backend, and SQL projects alongside degree coursework; decide between direct industry entry or NIT/top-university MCA.',
        entranceExams: [
          {
            name: 'NIMCET (NIT MCA Common Entrance Test) & CUET-PG / State ICET',
            timing: 'May–Jun of Final Year',
            unlocks: 'MCA applications at NIMCET participating institutes',
            prepNote: 'Mathematics carries the highest weight in NIMCET—start 6–9 months ahead.',
          },
        ],
        internshipWindows: [
          {
            window: '2nd Year Summer & Final Semester',
            focus: 'Startup web/backend internships, open-source PRs, and freelance product builds.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Early Software Job Exit — After BCA / B.Sc',
            roles: 'Junior Full-Stack / Frontend Developer, QA Automation, IT Analyst, Support Engineer',
            note: 'Strong GitHub projects help overcome degree-filter bias at startups and product teams.',
          },
        ],
        suggestedMilestone: {
          title: 'Build 2 Full-Stack/API Projects + Decide Direct Job vs NIMCET MCA',
          phase: 'Projects & Proof',
          estimatedHours: 18,
          targetWeek: 'Weeks 4–7',
          description: 'Ship portfolio proof and take one NIMCET diagnostic mock to decide on PG.',
        },
      },
      {
        id: 'pg-mca',
        shortLabel: 'MCA / M.Sc',
        title: 'Postgraduate Computing (MCA / M.Sc CS)',
        duration: '2 years',
        summary:
          'Develop computing expertise; compare role descriptions and research-programme eligibility before you apply.',
        entranceExams: [
          {
            name: 'GATE (CS / DA) or UGC-NET',
            timing: 'Final Year of MCA / M.Sc',
            unlocks: 'PhD admission, M.Tech (optional), and PSU/research fellowships',
            prepNote: 'Check the exam paper and the target department’s qualifying degree requirements separately.',
          },
        ],
        internshipWindows: [
          {
            window: 'MCA Year 1 Summer & Final Semester (6-Month Internship)',
            focus: 'Product-company SDE, Backend, and Data Engineering internships ; any return offer is separate.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Primary Software Job Exit — After MCA',
            roles: 'Software Development Engineer (SDE), Backend / Cloud / Data Engineer',
            note: 'Compare published placement reports and role requirements rather than assuming degree equivalence.',
          },
        ],
        suggestedMilestone: {
          title: 'Complete DSA + System Design Prep for MCA Summer Internship Drive',
          phase: 'Internship Readiness',
          estimatedHours: 20,
          targetWeek: 'Weeks 6–10',
          description: 'Pair 100 core DSA problems with one production-tested API project.',
        },
      },
      {
        id: 'phd',
        shortLabel: 'PhD',
        title: 'Doctoral Research (PhD in CS / Data Science)',
        duration: '3–5 years',
        summary: 'Research career in AI, Systems, or Data Science via UGC-NET / GATE / Institute screening.',
        entranceExams: [
          {
            name: 'UGC-NET / GATE + University PhD Interview',
            timing: 'Post-MCA / M.Sc',
            unlocks: 'Funded PhD seats across IITs, NITs, IIITs, and Central Universities',
            prepNote: 'Prepare a strong research proposal backed by your MCA thesis project.',
          },
        ],
        internshipWindows: [
          {
            window: 'PhD Years 2–4',
            focus: 'Industrial AI/CS research lab internships.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Research & Academia Exit',
            roles: 'Research Scientist, Faculty, Principal Applied Scientist',
            note: 'Long-horizon R&D and teaching leadership.',
          },
        ],
        suggestedMilestone: {
          title: 'Identify PhD Research Area & Faculty Advisors',
          phase: 'Projects & Proof',
          estimatedHours: 12,
          targetWeek: 'Weeks 8–10',
          description: 'Turn your MCA capstone into a reproducible technical report.',
        },
      },
    ],
  },
  {
    id: 'non-pcm-tech',
    title: '10th → Non-PCM Stream (BiPC / Commerce / Arts) → Interdisciplinary Tech Bridge',
    shortTitle: 'Non-PCM → Tech / Data / Product Bridge',
    tagline:
      'Honest pathway for students without PCM who want to enter software, bioinformatics, analytics, UI/UX, or product engineering via IITM BS / skill portfolios.',
    defaultTargetStageId: 'ug-interdisciplinary',
    stages: [
      {
        id: 'class-10',
        shortLabel: 'Class 10',
        title: 'Class 10 Stream Exploration',
        duration: '1 year',
        summary: 'Choose BiPC, Commerce, or Humanities with clear awareness of how to keep tech & analytics doors open.',
        entranceExams: [
          {
            name: 'Class 10 Board Exams',
            timing: 'Feb–Apr',
            unlocks: 'Class 11–12 BiPC / Commerce / Arts streams',
            prepNote: 'If available, take Applied Maths or Informatics Practices as a 5th elective.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-10th Summer',
            focus: 'Try no-code/web/Python basics to discover whether you enjoy building software or data analysis.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Continue to Class 11–12',
            roles: 'Build domain + quantitative base',
            note: 'Formal degrees remain important for Indian entry-level hiring.',
          },
        ],
        suggestedMilestone: {
          title: 'Explore Tech-Adjacent Electives (Applied Maths / CS) for Class 11',
          phase: 'Foundation',
          estimatedHours: 6,
          targetWeek: 'Week 1',
          description: 'Check school subject combinations that pair well with data, design, or coding.',
        },
      },
      {
        id: 'intermediate-general',
        shortLabel: 'Inter (Non-PCM)',
        title: 'Intermediate / Class 11–12 (BiPC / Commerce / Arts)',
        duration: '2 years',
        summary: 'Pair your stream with CUET-UG, design entrances (UCEED/NID), or dual-degree online tech options.',
        entranceExams: [
          {
            name: 'CUET-UG / UCEED (Design) / IIT Madras BS Qualifier',
            timing: 'Jan–Jul of Class 12',
            unlocks: 'B.Com/B.Sc/BA + UCEED B.Des + IITM BS in Data Science (check each programme’s subject rules)',
            prepNote: 'IIT Madras BS in Data Science accepts non-PCM students via its qualifier exam.',
          },
        ],
        internshipWindows: [
          {
            window: 'Post-12th Break',
            focus: 'Learn SQL, spreadsheets, Python basics, or Figma UI prototyping.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Continue to UG / Dual Degree',
            roles: 'Enter UG + parallel tech skill track',
            note: 'Combine domain strength (finance/bio/design) with coding.',
          },
        ],
        suggestedMilestone: {
          title: 'Evaluate CUET-UG, UCEED, and IITM BS Data Science Qualifier',
          phase: 'Foundation',
          estimatedHours: 10,
          targetWeek: 'Weeks 1–3',
          description: 'Pick one primary degree plus an optional online computing/data credential.',
        },
      },
      {
        id: 'ug-interdisciplinary',
        shortLabel: 'UG + Tech Track',
        title: 'Interdisciplinary UG (B.Sc / B.Com / B.Des / IITM BS)',
        duration: '3–4 years',
        summary:
          'Build verifiable portfolio proof in Web/UI, Data Analytics, Bioinformatics, or FinTech engineering alongside your degree.',
        entranceExams: [
          {
            name: 'CAT / CUET-PG / GATE (DA / Humanities) — Optional PG',
            timing: 'Final Year of UG',
            unlocks: 'MBA Tech/Product, M.Sc Data Science, or specialized PG programs',
            prepNote: 'Compare the qualifications and portfolio evidence requested by roles that interest you.',
          },
        ],
        internshipWindows: [
          {
            window: '2nd & 3rd Year Summers',
            focus: 'Product/UI internships, data analytics internships, health-tech/fin-tech startups.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Primary Job Exit — Interdisciplinary Tech',
            roles: 'Data Analyst, Product/UI Engineer, Frontend Developer, QA / Tech Consultant',
            note: 'Use a project, report or case study to show what you can do.',
          },
        ],
        suggestedMilestone: {
          title: 'Ship 2 Domain + Tech Portfolio Projects (SQL/Python or React/UI)',
          phase: 'Projects & Proof',
          estimatedHours: 18,
          targetWeek: 'Weeks 4–8',
          description: 'Build projects combining your domain (finance/bio/business) with working code.',
        },
      },
      {
        id: 'pg-bridge',
        shortLabel: 'PG / MBA / M.Sc',
        title: 'Specialized PG (M.Sc Data / MBA Product / MCA Bridge)',
        duration: '2 years',
        summary: 'Optional postgraduate pivot into Product Management, Quantitative Analytics, or Applied AI.',
        entranceExams: [
          {
            name: 'CAT / XAT / CUET-PG / GATE DA',
            timing: 'Nov–Feb of Final Year or After 1–2 Years Work',
            unlocks: 'IIMs, IIT MBA/M.Sc Data Science, and top PG programs',
            prepNote: 'Work experience strengthens MBA and specialized PG applications.',
          },
        ],
        internshipWindows: [
          {
            window: 'PG Summer Internship',
            focus: 'Product management, strategy analytics, or applied data science roles.',
          },
        ],
        jobExitPoints: [
          {
            label: 'Leadership / Specialist Exit',
            roles: 'Associate Product Manager, Data Scientist, Tech Strategy Consultant',
            note: 'Combines business/domain fluency with technical execution.',
          },
        ],
        suggestedMilestone: {
          title: 'Audit PG vs Direct Industry ROI with 2 Mock Role Benchmarks',
          phase: 'Internship Readiness',
          estimatedHours: 10,
          targetWeek: 'Weeks 8–10',
          description: 'Compare target job descriptions against your live portfolio before committing to PG.',
        },
      },
    ],
  },
];

export function getIndiaPathway(routeId: IndiaPathwayId): IndiaPathwayRoute {
  return INDIA_PATHWAY_ROUTES.find((route) => route.id === routeId) ?? INDIA_PATHWAY_ROUTES[0];
}

export function inferPathwayFromAcademic(academic: AcademicBackground): AcademicPathwaySelection {
  const deg = (academic.degree ?? '').toLowerCase();
  const branch = (academic.branch ?? '').toLowerCase();

  if (deg.includes('class 10') || deg.includes('10th')) {
    return { routeId: 'pcm-btech', currentStageId: 'class-10', targetStageId: 'pg-mtech' };
  }
  if (deg.includes('diploma') || deg.includes('polytechnic')) {
    return {
      routeId: 'diploma-btech',
      currentStageId: 'polytechnic-diploma',
      targetStageId: 'ug-btech-lateral',
    };
  }
  if (deg.includes('inter') || deg.includes('11th') || deg.includes('12th')) {
    if (deg.includes('bipc') || deg.includes('commerce') || deg.includes('arts') || branch.includes('commerce')) {
      return {
        routeId: 'non-pcm-tech',
        currentStageId: 'intermediate-general',
        targetStageId: 'ug-interdisciplinary',
      };
    }
    return { routeId: 'pcm-btech', currentStageId: 'intermediate-pcm', targetStageId: 'pg-mtech' };
  }
  if (deg.includes('bca') || deg.includes('b.sc')) {
    return { routeId: 'bsc-bca-mca', currentStageId: 'ug-bsc-bca', targetStageId: 'pg-mca' };
  }
  if (deg.includes('mca') || deg.includes('m.sc')) {
    return { routeId: 'bsc-bca-mca', currentStageId: 'pg-mca', targetStageId: 'pg-mca' };
  }
  if (deg.includes('phd') || deg.includes('ph.d')) {
    return { routeId: 'pcm-btech', currentStageId: 'phd', targetStageId: 'phd' };
  }
  if (deg.includes('m.tech') || deg.includes('m.e.') || deg.includes('ms')) {
    return { routeId: 'pcm-btech', currentStageId: 'pg-mtech', targetStageId: 'phd' };
  }
  return { routeId: 'pcm-btech', currentStageId: 'ug-btech', targetStageId: 'pg-mtech' };
}

export function resolvePathwaySelection(dna: Pick<CareerDNA, 'academic' | 'pathway'>): AcademicPathwaySelection {
  if (!dna.pathway) {
    return inferPathwayFromAcademic(dna.academic);
  }
  const route = getIndiaPathway(dna.pathway.routeId);
  const stageIds = new Set(route.stages.map((s) => s.id));
  const currentStageId = stageIds.has(dna.pathway.currentStageId)
    ? dna.pathway.currentStageId
    : route.stages[0].id;
  const targetStageId = stageIds.has(dna.pathway.targetStageId)
    ? dna.pathway.targetStageId
    : route.defaultTargetStageId;

  const currentIdx = route.stages.findIndex((s) => s.id === currentStageId);
  const targetIdx = route.stages.findIndex((s) => s.id === targetStageId);

  return {
    routeId: route.id,
    currentStageId,
    targetStageId: targetIdx < currentIdx ? currentStageId : targetStageId,
  };
}

export function getStageProgressStatus(
  stageIndex: number,
  currentIndex: number,
  targetIndex: number
): StageProgressStatus {
  if (stageIndex < currentIndex) return 'completed';
  if (stageIndex === currentIndex) return 'current';
  if (stageIndex <= targetIndex) return 'planned';
  return 'beyond_target';
}
