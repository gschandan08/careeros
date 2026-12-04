import type { CareerEntry, EducationRoute, SourceLink } from './types';

/**
 * Indian education examples, not admission decisions or employment promises.
 * Official sources were checked when authoring this dataset. Programme rules,
 * recognition, subject combinations and exam requirements must be rechecked
 * for the applicant's institution and admission cycle. Numeric years describe
 * the listed qualification, not time from Class 10 or time to employment.
 */
const ENGINEERING: SourceLink = {
  title: 'AICTE Approval Process Handbook — degree and lateral-entry framework',
  url: 'https://gujacpc.admissions.nic.in/document/aicte-approval-process-handbook-2024-25-to-2026-27/',
};
const BCA: SourceLink = {
  title: 'IGNOU Bachelor of Computer Applications — official programme',
  url: 'https://www.ignou.ac.in/schools/programme/BCA_NEW',
};
const BCA_ADMISSIONS: SourceLink = {
  title: 'IGNOU BCA — official eligibility and three-year duration',
  url: 'https://ignouadmission.samarth.edu.in/index.php/site/programme-detail?id=adf22580e54e5e5de4858e34d317ae2ee901df648875b9a60b728f6ddbe5c7ed1837',
};
const ALLIED: SourceLink = {
  title: 'NCAHP approved curricula and current corrigenda',
  url: 'https://ncahp.abdm.gov.in/Curriculum',
};
const AGRICULTURE: SourceLink = {
  title: 'ICAR undergraduate bulletin — agriculture and allied-science programmes',
  url: 'https://icar.org.in/sites/default/files/Circulars/CUET%20%28ICAR-UG%29%202026_IB_20260114.pdf',
};
const SCIENCE: SourceLink = {
  title: 'IISER Pune BS-MS programme — science foundation and research project',
  url: 'https://www.iiserpune.ac.in/education/programmes/bs-ms-programme',
};
const SCIENCE_ADMISSIONS: SourceLink = {
  title: 'IISER Pune admissions — consult central IISER eligibility and IAT guidance',
  url: 'https://www.iiserpune.ac.in/education/admissions',
};
const BSC: SourceLink = {
  title: 'IGNOU multidisciplinary BSc — official programme and curriculum',
  url: 'https://www.ignou.ac.in/schools/programme/BSCM',
};
const BIOENGINEERING: SourceLink = {
  title: 'IIT Madras BTech Biological Engineering — official eight-semester curriculum',
  url: 'https://biotech.iitm.ac.in/img/curriculum/BTechBiologicalEngineeringCurriculum.pdf',
};
const VETERINARY: SourceLink = {
  title: 'VCI minimum veterinary education standards — official university-hosted regulations',
  url: 'https://www.kvafsu.edu.in/academic_programme/MSVE%202016%20regulation%20English%20%28Part%29.pdf',
};

function computingRoutes(id: string, focus: string): EducationRoute[] {
  return [
    {
      id: `${id}-engineering-degree`,
      title: 'Computer science / IT engineering degree',
      qualification: 'BE / BTech in a relevant computing discipline',
      entryStage: 'intermediate',
      subjects: ['Mathematics', 'Physics'],
      exams: ['JEE Main or state / institution entrance, where required'],
      duration: 'Typically 4 years for the degree; confirm the programme',
      years: 4,
      steps: [
        "Check the selected branch's subject combination, entrance rules and institutional recognition; a stream label alone does not establish eligibility.",
        'Complete programming, mathematics, computer systems and software-engineering coursework.',
        `Develop ${focus} through assessed projects and supervised practical experience.`,
        'Document tested work and assess role-specific skills; the degree does not guarantee a job.',
      ],
      source: ENGINEERING,
    },
    {
      id: `${id}-bca`,
      title: 'Computer applications degree with a focused portfolio',
      qualification: 'BCA plus role-specific practice',
      entryStage: 'intermediate',
      subjects: [],
      exams: [],
      duration: '3 years for the cited IGNOU BCA; specialisation practice is additional',
      years: 3,
      steps: [
        'The cited IGNOU programme accepts 10+2 or equivalent, including a specified commercial-practice diploma; do not generalise this to all BCAs or all diplomas.',
        'Compare delivery mode, recognition, practical support and total study costs before enrolling.',
        `Build mathematics and computing foundations, then practise ${focus} with a documented portfolio.`,
        'Consider an eligible MCA or another relevant postgraduate programme if it supports the chosen role; check its own prerequisites.',
      ],
      source: BCA_ADMISSIONS,
    },
    {
      id: `${id}-diploma-lateral`,
      title: 'Eligible diploma to lateral-entry engineering',
      qualification: 'Relevant diploma followed by an eligible BE / BTech lateral-entry programme',
      entryStage: 'diploma',
      subjects: [],
      exams: ['State / institution lateral-entry selection, where applicable'],
      duration: 'Normally entry to degree year 2; confirm remaining semesters and bridge courses',
      steps: [
        'Ask the admitting authority to verify your exact diploma, branch, marks and permitted lateral-entry mapping.',
        'Check available seats and any selection or bridge-course requirements; admission is not automatic.',
        `Complete the remaining degree requirements and build ${focus} through practical assignments.`,
      ],
      source: ENGINEERING,
    },
  ];
}

export const SCIENCE_CAREERS: CareerEntry[] = [
  {
    id: 'backend-engineering',
    title: 'Backend Engineering',
    domain: 'Engineering & Technology',
    description:
      'Design reliable server-side software, data models and APIs. This path rewards careful problem solving and is accessible through multiple computing education routes.',
    interests: ['Technology', 'Coding', 'Problem solving'],
    strengths: ['Logical reasoning', 'Analytical thinking', 'Attention to detail'],
    subjects: ['Mathematics', 'Computer Science'],
    skills: ['Python', 'SQL', 'API Design', 'Testing', 'Data Structures', 'Professional Practice'],
    routes: computingRoutes('backend-engineering', 'API design, databases and software testing'),
    project: {
      title: 'Community library API',
      task: 'Use fictional books and members to implement borrowing rules, input validation and a relational data model. Write tests for unavailable books and invalid requests; never store real personal data.',
      deliverable:
        'A local API, schema diagram, automated tests and a README explaining design choices.',
    },
    resource: BCA,
    sectors: ['Software products', 'Public-interest technology', 'Enterprise IT'],
    progression:
      'Build competence in junior software roles, then deepen systems design, reliability or technical leadership with demonstrated experience; progression is not guaranteed.',
  },
  {
    id: 'ai-ml-systems',
    title: 'AI & Machine Learning Systems',
    domain: 'Engineering & Technology',
    description:
      'Develop and evaluate data-driven models and the software around them. Statistics, reproducibility, fairness and understanding limitations matter as much as model accuracy.',
    interests: ['Technology', 'Research', 'Data analysis'],
    strengths: ['Analytical thinking', 'Logical reasoning', 'Curiosity'],
    subjects: ['Mathematics', 'Statistics', 'Computer Science'],
    skills: [
      'Python',
      'Statistics',
      'Data Analysis',
      'Machine Learning',
      'Model Evaluation',
      'Professional Practice',
    ],
    routes: computingRoutes(
      'ai-ml-systems',
      'statistics, responsible model evaluation and reproducible data pipelines'
    ),
    project: {
      title: 'Transparent forecasting comparison',
      task: 'Compare a simple baseline with a forecasting model using openly licensed non-personal monthly data. Keep a held-out period, record errors and explain where the model fails; do not make medical or high-stakes recommendations.',
      deliverable:
        'A reproducible notebook, dataset citation, baseline comparison and model limitations card.',
    },
    resource: {
      title: 'Google — Machine Learning Crash Course',
      url: 'https://developers.google.com/machine-learning/crash-course',
    },
    sectors: ['Analytics', 'Software products', 'Research support'],
    progression:
      'Develop data or software engineering competence, specialise in applied ML, and consider relevant postgraduate research for research-intensive roles.',
  },
  {
    id: 'fullstack-product',
    title: 'Full-Stack Product Development',
    domain: 'Engineering & Technology',
    description:
      'Build usable applications across the interface, API and database. Combine programming with accessibility, user research and responsible handling of information.',
    interests: ['Technology', 'Design', 'Building things'],
    strengths: ['Problem solving', 'Creativity', 'Communication'],
    subjects: ['Computer Science', 'Mathematics'],
    skills: ['JavaScript', 'React', 'SQL', 'API Design', 'Accessibility', 'Professional Practice'],
    routes: computingRoutes(
      'fullstack-product',
      'accessible interfaces, APIs and end-to-end product testing'
    ),
    project: {
      title: 'Accessible study organiser',
      task: 'Create a responsive study planner with fictional tasks, keyboard-friendly forms and a small persistence layer. Test empty states, errors and mobile layout; collect feedback without recording personal student details.',
      deliverable:
        'A working local app, accessibility checklist, test report and short product case study.',
    },
    resource: {
      title: 'MDN — structured web development learning',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
    },
    sectors: ['Product teams', 'Education technology', 'Digital services'],
    progression:
      'Grow from scoped application work to owning product features, then specialise in frontend, backend or product engineering according to experience and interests.',
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps Engineering',
    domain: 'Engineering & Technology',
    description:
      'Help software teams release and operate dependable services through automation, observability and controlled change. Practise only on systems you own or are authorised to administer.',
    interests: ['Technology', 'Building things', 'Problem solving'],
    strengths: ['Logical reasoning', 'Attention to detail', 'Organisation'],
    subjects: ['Computer Science', 'Mathematics'],
    skills: [
      'Linux',
      'Networking',
      'Containers',
      'CI/CD',
      'Observability',
      'Professional Practice',
    ],
    routes: computingRoutes(
      'cloud-devops',
      'Linux, networking, safe deployment and service monitoring'
    ),
    project: {
      title: 'Local service reliability lab',
      task: 'Containerise a small app locally, add a health check and automated tests, and simulate an app restart in your own lab. Document recovery and rollback. Use dummy configuration and never publish credentials or expose an unprotected service.',
      deliverable:
        'A local deployment configuration, test pipeline, monitoring notes and recovery runbook.',
    },
    resource: {
      title: 'Kubernetes — learn the basics in a practice environment',
      url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
    },
    sectors: ['IT operations', 'Cloud platform teams', 'Software services'],
    progression:
      'Build software and systems fundamentals, then develop operations, platform engineering or site reliability expertise; certificates alone do not establish operational readiness.',
  },
  {
    id: 'physician',
    title: 'Physician / Medical Doctor',
    domain: 'Medicine & Healthcare',
    description:
      'Train for evidence-based patient care through a recognised medical qualification and the applicable internship and registration requirements. Adjacent healthcare professions are valuable but are not MBBS equivalents.',
    interests: ['Healthcare', 'Helping people', 'Science'],
    strengths: ['Empathy', 'Attention to detail', 'Communication'],
    subjects: ['Biology', 'Chemistry', 'Physics', 'English'],
    skills: [
      'Scientific Literacy',
      'Patient Communication',
      'Evidence Evaluation',
      'Ethics',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'physician-mbbs',
        title: 'Recognised MBBS and registration pathway',
        qualification:
          'NMC-recognised MBBS, compulsory internship and applicable medical registration',
        entryStage: 'intermediate',
        subjects: ['Biology', 'Chemistry', 'Physics', 'English'],
        exams: ['NEET UG'],
        duration:
          'Medical degree plus compulsory internship; verify the current NMC course schedule',
        regulated: true,
        steps: [
          'Verify current NEET subject and qualification rules, including accepted equivalent qualifications; a PCB label is not an admission decision.',
          'Qualify the required entrance process and participate in the relevant authorised counselling; verify the medical college and qualification recognition.',
          'Complete the recognised MBBS curriculum, assessed clinical training and required internship under supervision.',
          'Meet current NMC / State Medical Council registration and licensing requirements before independent practice. Check separate rules for postgraduate specialisation.',
        ],
        source: {
          title: 'NTA NEET UG — official undergraduate medical entrance portal',
          url: 'https://neet.nta.nic.in/',
        },
      },
      {
        id: 'physician-associate-alternative',
        title: 'Alternative occupation: Physician Associate',
        qualification: 'Bachelor of Physician Associate Studies — not an MBBS or physician licence',
        entryStage: 'intermediate',
        subjects: ['Biology', 'Chemistry', 'Physics'],
        exams: ['Check current NCAHP and institution admission requirements'],
        duration:
          '4 years including 1 year internship in the cited curriculum; check current corrigenda',
        years: 4,
        regulated: true,
        steps: [
          'Choose this only if a supervised allied-health role fits your goal; it does not qualify you as a medical doctor.',
          'Verify programme recognition, admission conditions and the latest NCAHP curriculum and corrigenda.',
          'Complete academic and supervised clinical training, internship and applicable registration requirements.',
          'Work within the authorised Physician Associate scope and physician supervision; this is not a shortcut to independent medical practice.',
        ],
        source: ALLIED,
      },
    ],
    project: {
      title: 'Evidence-based health information review',
      task: 'Compare three public health information pages from official health organisations. Assess audience, clarity, citations and limitations. Produce an educational summary, not diagnosis or treatment advice, and collect no patient information.',
      deliverable:
        'A cited plain-language explainer and evidence-quality checklist, clearly labelled educational.',
    },
    resource: {
      title: 'NMC — undergraduate medical education responsibilities',
      url: 'https://nmc.org.in/page/about-nmc-autonomous-boards-under-graduate-medical-education-board',
    },
    sectors: ['Recognised clinical services', 'Public health', 'Medical education and research'],
    progression:
      'After qualification and registration, build supervised clinical experience; specialist practice requires the relevant recognised postgraduate training and current regulatory requirements.',
  },
  {
    id: 'allied-health',
    title: 'Allied Health: Medical Laboratory Sciences',
    domain: 'Medicine & Healthcare',
    description:
      'Support healthcare teams through accurate laboratory information, quality assurance and ethical records. Degree and diploma routes have different qualifications and scopes; neither makes the graduate a physician.',
    interests: ['Healthcare', 'Science', 'Research'],
    strengths: ['Attention to detail', 'Analytical thinking', 'Organisation'],
    subjects: ['Biology', 'Chemistry', 'Physics'],
    skills: [
      'Quality Assurance',
      'Scientific Literacy',
      'Data Analysis',
      'Ethics',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'allied-health-bmls',
        title: 'Bachelor of Medical Laboratory Science',
        qualification: 'BMLS with required clinical internship and applicable registration',
        entryStage: 'intermediate',
        subjects: ['Biology', 'Chemistry', 'Physics'],
        exams: ['NEET as specified by the cited NCAHP curriculum; confirm current implementation'],
        duration: '4 years including 1 year compulsory internship in the cited curriculum',
        years: 4,
        regulated: true,
        steps: [
          'Check the approved curriculum, latest corrigenda, institution recognition and admission-cycle implementation of entrance requirements.',
          "Complete the degree's scientific foundation, quality assurance and assessed professional competencies.",
          'Complete clinical rotations and internship only in an authorised supervised setting.',
          'Verify applicable registration and scope-of-practice requirements; the qualification is not a physician licence.',
        ],
        source: ALLIED,
      },
      {
        id: 'allied-health-dmlt',
        title: 'Alternative qualification: Medical Laboratory Technology diploma',
        qualification: 'DMLT for the authorised laboratory associate / technician scope',
        entryStage: 'intermediate',
        subjects: ['Biology', 'Chemistry', 'Physics'],
        exams: ['Institution / admitting authority selection, where required'],
        duration: '2 years including clinical lab posting in the cited NCAHP curriculum',
        years: 2,
        regulated: true,
        steps: [
          'Verify exact entry subjects, recognised provider, clinical placement and registration provisions using the latest diploma rules.',
          'Complete diploma coursework and supervised clinical lab posting; degree and diploma titles are not interchangeable.',
          'Confirm the permitted associate / technician scope before applying for roles.',
          'If seeking the degree pathway, ask the university to verify recognised diploma lateral-entry eligibility and seats; it is not automatic equivalence to BMLS.',
        ],
        source: {
          title: 'NCAHP — approved Diploma in Medical Laboratory Technology curriculum',
          url: 'https://ncahp.abdm.gov.in/Curriculum/DMLTCurriculum.pdf',
        },
      },
    ],
    project: {
      title: 'Fictional laboratory quality dashboard',
      task: 'Use an explicitly synthetic spreadsheet of turnaround times and record-completeness checks. Identify missing fields and chart trends. Do not handle specimens, interpret patient results or conduct biological experiments.',
      deliverable:
        'A quality dashboard, data dictionary and report explaining privacy and professional-scope limits.',
    },
    resource: ALLIED,
    sectors: ['Diagnostic laboratories', 'Hospitals', 'Laboratory quality teams'],
    progression:
      "Develop competence within the qualification's authorised scope; relevant postgraduate education and experience can support laboratory quality, research or education roles, subject to their requirements.",
  },
  {
    id: 'veterinary-science',
    title: 'Veterinary Medicine & Animal Health',
    domain: 'Veterinary Sciences',
    description:
      'Explore animal health, welfare and responsible livestock services. Veterinary clinical practice requires the recognised veterinary degree and registration; support diplomas are different occupational pathways.',
    interests: ['Animals', 'Science', 'Helping people'],
    strengths: ['Empathy', 'Observation', 'Attention to detail'],
    subjects: ['Biology', 'Chemistry', 'Physics', 'English'],
    skills: [
      'Animal Welfare',
      'Scientific Literacy',
      'Observation',
      'Communication',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'veterinary-bvsc',
        title: 'Recognised veterinary degree and registration',
        qualification: 'BVSc & AH, compulsory rotating internship and veterinary registration',
        entryStage: 'intermediate',
        subjects: ['Biology', 'Chemistry', 'Physics', 'English'],
        exams: [
          'Entrance examination specified by the current VCI / state / university admission authority',
        ],
        duration: '5.5 years including 1 year compulsory internship under the cited VCI standards',
        years: 5.5,
        regulated: true,
        steps: [
          'Verify current admission subjects, entrance and counselling rules; check amendments rather than relying on old age or marks thresholds.',
          'Select a recognised veterinary college and complete the veterinary curriculum and assessed clinical work.',
          'Complete the compulsory rotating internship under supervision.',
          'Obtain applicable State / UT Veterinary Council registration before practising within the veterinary professional scope.',
        ],
        source: VETERINARY,
      },
      {
        id: 'veterinary-support-diploma',
        title: 'Alternative occupation: veterinary and livestock support',
        qualification: 'Veterinary and Livestock Development Diploma — not BVSc & AH',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['University diploma entrance / selection as notified for the current intake'],
        duration: '2 years in the cited LUVAS programme; verify the current prospectus',
        years: 2,
        regulated: true,
        steps: [
          'Compare the current LUVAS or selected institution diploma prospectus; subject, domicile and selection rules are programme-specific.',
          'The cited LUVAS prospectus provides a non-science bridge course for its VLDD entrants; do not generalise this policy to other providers.',
          'Complete supervised animal husbandry and support training, and verify state-authorised duties and any registration requirements.',
          'This is a different support occupation, not a veterinary doctor licence or guaranteed lateral entry into BVSc & AH.',
        ],
        source: {
          title:
            'LUVAS — official veterinary support diploma prospectus example; check latest intake rules',
          url: 'https://luvas.edu.in/downloads/files/n66e4358375d8b.pdf',
        },
      },
    ],
    project: {
      title: 'Animal welfare observation guide',
      task: 'Create a non-invasive welfare observation checklist from published educational guidance. Apply it to photographs or fictional scenarios; do not diagnose, treat, restrain or experiment on animals.',
      deliverable:
        'A cited observation guide and a reflection on when a qualified veterinarian is needed.',
    },
    resource: VETERINARY,
    sectors: ['Veterinary services', 'Livestock and dairy systems', 'Animal welfare organisations'],
    progression:
      'Registered veterinarians may deepen clinical or public-service experience and pursue eligible specialist education; diploma holders develop within a separately authorised support scope.',
  },
  {
    id: 'agriculture-science',
    title: 'Agriculture & Horticulture',
    domain: 'Agriculture & Allied Sciences',
    description:
      'Study crops, food systems and sustainable land use. Agriculture and horticulture offer distinct degree emphases, with university-specific subject combinations rather than a single universal stream restriction.',
    interests: ['Nature', 'Science', 'Sustainability'],
    strengths: ['Observation', 'Problem solving', 'Analytical thinking'],
    subjects: ['Biology', 'Chemistry', 'Mathematics', 'Agriculture'],
    skills: [
      'Field Observation',
      'Data Analysis',
      'Sustainability',
      'Communication',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'agriculture-bsc',
        title: 'Agriculture degree',
        qualification: 'BSc (Hons) Agriculture',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['CUET UG for the ICAR route; other admission channels vary by university'],
        duration: 'Verify degree duration in the admitting university curriculum',
        steps: [
          'Use the current ICAR bulletin and university rules to check your exact science / agriculture subject combination; PCM, PCB and agriculture combinations differ by university.',
          'Select the required CUET subjects for the programme if using the ICAR route and complete the relevant counselling.',
          'Study crop science, soil and water management, agricultural economics and assessed fieldwork in authorised settings.',
          'Build a field-observation or public-data portfolio, then compare further study and role-specific qualifications.',
        ],
        source: AGRICULTURE,
      },
      {
        id: 'agriculture-horticulture',
        title: 'Alternative degree emphasis: Horticulture',
        qualification: 'BSc (Hons) Horticulture',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['CUET UG for participating ICAR seats; university routes may differ'],
        duration: 'Verify degree duration in the admitting university curriculum',
        steps: [
          'Check the horticulture-specific university subject combinations in the current ICAR bulletin; agriculture degree eligibility cannot be assumed to apply.',
          'Compare curricula for fruit, vegetable, floriculture, post-harvest and sustainable production interests.',
          'Complete required academic and supervised practical work; document observations without unapproved pesticide or biological experiments.',
          "Explore horticulture production, extension or postgraduate specialisation subject to the selected role's requirements.",
        ],
        source: AGRICULTURE,
      },
    ],
    project: {
      title: 'Local food-system evidence map',
      task: 'Map seasonal crops from public agricultural information, then compare published water-use and post-harvest considerations. Record source context and uncertainty; do not recommend chemical treatments or claim field-trial results.',
      deliverable:
        'A cited seasonal crop map, comparison spreadsheet and short sustainability brief.',
    },
    resource: AGRICULTURE,
    sectors: [
      'Agricultural extension',
      'Crop and horticulture enterprises',
      'Food systems research',
    ],
    progression:
      'Develop field and analytical competence, then specialise in production, extension, agribusiness or eligible postgraduate research; public-service appointments require their own selection process.',
  },
  {
    id: 'pure-sciences',
    title: 'Pure & Applied Science Research',
    domain: 'Pure & Applied Sciences',
    description:
      'Investigate physical, chemical, mathematical, biological or earth-science questions. Research careers build on discipline depth, careful measurement and transparent evidence rather than a degree title alone.',
    interests: ['Science', 'Research', 'Nature'],
    strengths: ['Curiosity', 'Analytical thinking', 'Observation'],
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'],
    skills: [
      'Scientific Literacy',
      'Research Methods',
      'Data Analysis',
      'Evidence Evaluation',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'science-bs-ms',
        title: 'Integrated science and research degree',
        qualification: 'IISER BS-MS with a science research project',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['IISER Aptitude Test (IAT); verify current central admissions rules'],
        duration: '5 years in the cited IISER Pune programme',
        years: 5,
        steps: [
          'Check the central IISER admissions portal for your exact qualification, science-subject combination and programme-specific requirements.',
          'Complete multidisciplinary foundations and choose a major based on evidence from coursework and projects.',
          'Complete advanced courses and a supervised research project; document methods and uncertainty.',
          'Compare research-support roles and eligible doctoral programmes; a BS-MS does not guarantee a research appointment.',
        ],
        source: SCIENCE_ADMISSIONS,
      },
      {
        id: 'science-bsc',
        title: 'Science bachelor degree, then targeted further study',
        qualification:
          'BSc in a relevant discipline / multidisciplinary science, with eligible postgraduate study if needed',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['University selection or entrance, where applicable'],
        duration: '3 years minimum for the cited IGNOU BSc; postgraduate study is additional',
        years: 3,
        steps: [
          "Verify the university's exact qualifying subjects, degree structure and required practical attendance; not all BSc programmes share entry rules.",
          'Choose a discipline and ensure your course credits support the intended postgraduate subject.',
          'Complete assessed practicals safely with authorised supervision and build a reproducible analytical project.',
          'Check MSc / integrated PhD entry requirements and subject-specific selection. Teaching qualifications and research recruitment have separate requirements.',
        ],
        source: BSC,
      },
    ],
    project: {
      title: 'Measurement and uncertainty notebook',
      task: 'Investigate shadow length or another safe everyday observable. Record measurement conditions, repeat observations and plot variability. Alternatively analyse a cited open environmental dataset; do not conduct chemical or biological procedures.',
      deliverable:
        'An observation notebook, uncertainty chart and report distinguishing evidence from assumptions.',
    },
    resource: BSC,
    sectors: ['Research institutes', 'Scientific analysis', 'Science communication'],
    progression:
      'Develop discipline-specific research or analytical competence; advanced independent research commonly involves relevant postgraduate and doctoral training, with institution-specific entry and recruitment rules.',
  },
  {
    id: 'biomedical-research',
    title: 'Biomedical & Bioinformatics Research',
    domain: 'Emerging and interdisciplinary careers',
    description:
      'Connect biology with computation, quantitative analysis and engineering to study health-related questions. This is a research and development direction, not a qualification to diagnose or treat patients.',
    interests: ['Science', 'Healthcare', 'Technology', 'Research'],
    strengths: ['Analytical thinking', 'Curiosity', 'Problem solving'],
    subjects: ['Biology', 'Mathematics', 'Chemistry', 'Computer Science'],
    skills: [
      'Scientific Literacy',
      'Python',
      'Statistics',
      'Data Analysis',
      'Research Methods',
      'Professional Practice',
    ],
    routes: [
      {
        id: 'biomedical-biological-engineering',
        title: 'Biological engineering and quantitative research',
        qualification: 'BTech Biological Engineering or a relevant recognised engineering degree',
        entryStage: 'intermediate',
        subjects: ['Mathematics', 'Physics'],
        exams: [
          "Relevant engineering entrance; verify the selected institution's admission channel",
        ],
        duration: '4 years for the cited eight-semester IIT Madras BTech curriculum',
        years: 4,
        steps: [
          'Verify admission subjects and entrance requirements separately; a curriculum page is not an eligibility ruling.',
          'Build mathematics, engineering and biology foundations, then study programming for biology, bioinformatics and data interpretation.',
          'Undertake supervised research or a safe public-data project; obtain required ethics approvals for any human or animal research.',
          'Compare computational biology, engineering R&D and eligible postgraduate directions. This degree does not confer clinical medical registration.',
        ],
        source: BIOENGINEERING,
      },
      {
        id: 'biomedical-science-research',
        title: 'Science research degree with computational biology practice',
        qualification: 'BS-MS in a relevant biological / interdisciplinary science direction',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['IISER Aptitude Test (IAT) for the cited route; verify current programme rules'],
        duration: '5 years in the cited IISER Pune BS-MS programme',
        years: 5,
        steps: [
          'Check current central IISER admission requirements and choose a biological or interdisciplinary science direction supported by the programme.',
          'Develop biology and statistics foundations alongside programming and reproducible analysis.',
          'Complete supervised research and practise critical appraisal using openly licensed non-sensitive data.',
          'Consider eligible biomedical / computational postgraduate research. A science research degree is not an engineering degree or a physician licence.',
        ],
        source: SCIENCE,
      },
    ],
    project: {
      title: 'Biomedical evidence and data-quality study',
      task: 'Review a published non-sensitive biomedical data-analysis example and reproduce one descriptive chart from its openly licensed aggregate data. Document provenance, missingness and limitations. Do not use identifiable patient data, design biological interventions or offer clinical predictions.',
      deliverable:
        'A reproducible descriptive-analysis notebook, source register and ethics / limitations statement.',
    },
    resource: BIOENGINEERING,
    sectors: ['Biomedical research', 'Computational biology', 'Life-science R&D'],
    progression:
      'Develop reproducible research and domain skills, then explore eligible postgraduate or doctoral training and research-support roles; engineering and clinical roles retain their separate qualification requirements.',
  },
];
