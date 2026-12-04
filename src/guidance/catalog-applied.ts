import type { CareerEntry, SourceLink } from './types';

/**
 * Indian education examples, verified against the linked DGT, NCHMCT, IGNOU,
 * RGNAU and UPSC sources. These are education/selection checkpoints, not
 * admissions, job offers, licences or automatic eligibility determinations.
 * years describes only the named course, not prerequisite study or job search.
 * Entry stages do not establish completion, marks, age, medical fitness or
 * qualification equivalence; those must be checked against the current notice.
 * No fees, vacancies, application dates or placement guarantees are asserted.
 */
const SOURCES = {
  electrician: {
    title: 'DGT: Electrician CTS curriculum and entry requirements',
    url: 'https://dgt.gov.in/sites/default/files/2024-01/Electrician_CTS2.0_NSQF-4.pdf',
  },
  apprenticeship: {
    title: 'DGT: Apprenticeship training and certification',
    url: 'https://dgt.gov.in/en/Apprenticeship_Training',
  },
  hotel: {
    title: 'NCHMCT: B.Sc. Hospitality and Hotel Administration',
    url: 'https://nchm.gov.in/admission/bsc-hospitality-and-hotel-administration-generic',
  },
  frontOffice: {
    title: 'NCHMCT: Diploma in Front Office Operation',
    url: 'https://nchm.gov.in/admission/diploma-front-office-operation',
  },
  tourism: {
    title: 'IGNOU: Bachelor of Tourism and Travel Management',
    url: 'https://www.ignou.ac.in/schools/programme/BFTTM',
  },
  tourismDiploma: {
    title: 'IGNOU: Diploma in Tourism Studies',
    url: 'https://www.ignou.ac.in/schools/programme/DTS',
  },
  aviation: {
    title: 'RGNAU: BMS in Aviation Services and Air Cargo admission requirements',
    url: 'https://rgnau.ac.in/BMS-Admission-2026/',
  },
  airport: {
    title: 'RGNAU: Post Graduate Diploma in Airport Operations',
    url: 'https://rgnau.ac.in/en/academic/pgd-airportoperations.html',
  },
  publicAdministration: {
    title: 'IGNOU: MA Public Administration',
    url: 'https://www.ignou.ac.in/schools/programme/MPA',
  },
  civilServices: {
    title: 'UPSC: Civil Services examination and official notification',
    url: 'https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/',
  },
  nda: {
    title: 'UPSC: NDA examination notice, education and selection requirements',
    url: 'https://www.upsc.gov.in/uploads/2026/07/Notific-NDA-NA-I-2025-Engl-11122024F-1.pdf',
  },
  cds: {
    title: 'UPSC: CDS examination notice, education and selection requirements',
    url: 'https://www.upsc.gov.in/uploads/2026/09/Notif-CDSE-I-27-Engl-02122027.pdf',
  },
  sustainability: {
    title: 'IGNOU: PG Diploma in Sustainability Science',
    url: 'https://www.ignou.ac.in/schools/programme/PGDSS',
  },
  environment: {
    title: 'IGNOU admission portal: MSc Environmental Science eligibility and curriculum',
    url: 'https://ignouadmission.samarth.edu.in/index.php/site/programme-detail?id=08646ebee453cd7b54baca121aee6ef09801c46c141b2e10db6d759f6a58726c1633',
  },
  geoinformatics: {
    title: 'IGNOU: PG Diploma in Geoinformatics',
    url: 'https://www.ignou.ac.in/schools/programme/PGDGI',
  },
  geography: {
    title: 'IGNOU: MSc Geography',
    url: 'https://www.ignou.ac.in/schools/programme/MSCGG',
  },
} satisfies Record<string, SourceLink>;

// CSE degree wording was checked in the UPSC-authored notice mirrored at:
// https://vajiram-prod.s3.ap-south-1.amazonaws.com/upsc_notification_2026_PDF_5ed3fb42a5.pdf
// The student-facing source stays on UPSC so future notifications can be checked.
// IGNOU BFTTM programme/admission pages currently state 3 years; verify the
// applicable prospectus for revised four-year structures. DTS's displayed
// maximum duration is inconsistent, so only its documented minimum is used.

export const APPLIED_CAREERS: CareerEntry[] = [
  {
    id: 'electrician',
    title: 'Electrician and Electrical Trade Professional',
    domain: 'Skilled trades and vocational professions',
    description:
      'Develop a recognised electrical trade qualification and supervised workplace experience. Independent work and contractor permissions depend on applicable state rules; course completion is not a universal electrical licence.',
    interests: ['Hands-on work', 'Technology', 'Engineering', 'Problem solving'],
    strengths: ['Attention to detail', 'Practical skills', 'Problem solving'],
    subjects: ['Science', 'Mathematics'],
    skills: [
      'Technical documentation',
      'Measurement concepts',
      'Trade mathematics',
      'Professional ethics',
      'Customer communication',
    ],
    routes: [
      {
        id: 'electrician-cts',
        title: 'Class 10 to ITI Electrician (CTS)',
        qualification: 'National Trade Certificate through recognised CTS training and assessment',
        entryStage: 'class10',
        subjects: ['Science', 'Mathematics'],
        exams: [],
        duration: '2 years of CTS training',
        years: 2,
        regulated: true,
        steps: [
          'Confirm Class 10 with Science and Mathematics, or the same-sector vocational/equivalent qualification allowed by DGT; check minimum age and local admission rules.',
          'Verify the ITI and trade affiliation before applying through the relevant admission process.',
          'Complete the prescribed theory, instructor-supervised practical training and assessment.',
          'Seek verified supervised experience; check state electrical licensing requirements before independent work.',
        ],
        source: SOURCES.electrician,
      },
      {
        id: 'electrician-apprenticeship',
        title: 'ITI to registered trade apprenticeship',
        qualification:
          'Eligible electrician trade apprenticeship; National Apprenticeship Certificate after the applicable AITT',
        entryStage: 'iti',
        subjects: [],
        exams: ['All India Trade Test for apprentices, where applicable'],
        duration:
          'Contract-specific; verify electrician trade syllabus and any prior-training credit',
        regulated: true,
        steps: [
          'Verify completion of the relevant ITI qualification and the electrician apprenticeship listing requirements; an unrelated ITI trade is not automatically equivalent.',
          'Check the employer, registered contract, training duration, stipend terms and applicable trade syllabus.',
          'Complete authorised supervised workplace training and related instruction.',
          'Complete the applicable trade assessment; an apprenticeship does not guarantee a permanent job or independent-work licence.',
        ],
        source: SOURCES.apprenticeship,
      },
    ],
    project: {
      title: 'Appliance inventory and documentation portfolio',
      task: 'Use published appliance nameplate examples or fictional data to organise an inventory and explain units in a spreadsheet. Do not open equipment, handle wiring or test live circuits.',
      deliverable:
        'A labelled inventory, calculation assumptions and a short technical glossary; no installation or repair instructions.',
    },
    resource: SOURCES.electrician,
    sectors: [
      'Facilities services',
      'Manufacturing',
      'Construction services',
      'Electrical maintenance employers',
    ],
    progression:
      'Qualified trade trainee to experienced technician and, with further credentials and permissions, supervisory or contracting work. Instructor roles have separate qualification and experience requirements.',
  },
  {
    id: 'hospitality-management',
    title: 'Hospitality and Guest Experience Professional',
    domain: 'Hospitality and tourism',
    description:
      'Combine guest communication, service coordination and business awareness in hotels and allied hospitality. Degree and trade-diploma pathways prepare for different starting roles, not guaranteed management appointments.',
    interests: ['Hospitality', 'Business', 'Helping people', 'Travel'],
    strengths: ['Communication', 'Organisation', 'Teamwork', 'Empathy'],
    subjects: ['English', 'Business studies'],
    skills: [
      'Guest communication',
      'Service design',
      'Spreadsheet analysis',
      'Team coordination',
      'Professional ethics',
    ],
    routes: [
      {
        id: 'hospitality-bsc',
        title: 'Intermediate to B.Sc. Hospitality and Hotel Administration',
        qualification:
          'B.Sc. Hospitality and Hotel Administration through an NCHMCT-affiliated institute',
        entryStage: 'intermediate',
        subjects: ['English'],
        exams: ['NCHM JEE'],
        duration: '3 years; optional fourth-year honours under the applicable programme',
        years: 3,
        steps: [
          'Complete recognised 10+2 or equivalent with English as a subject; any academic stream can be considered.',
          'Check the current NCHM JEE notification, qualify and participate in the published counselling process.',
          'Complete the hospitality curriculum, practical learning and required industry exposure.',
          'Build guest-experience evidence and apply to verified trainee or service roles; honours and advanced study are separate choices.',
        ],
        source: SOURCES.hotel,
      },
      {
        id: 'hospitality-front-office-diploma',
        title: 'Intermediate to Front Office diploma',
        qualification: 'NCHMCT Diploma in Front Office Operation',
        entryStage: 'intermediate',
        subjects: ['English'],
        exams: [],
        duration: '1.5 years including industrial training',
        years: 1.5,
        steps: [
          'Complete 10+2 or equivalent with English and verify the affiliated institute admission requirements.',
          'Apply through the institute-specific selection process; this is not the same admission process as the B.Sc.',
          'Complete the front-office coursework and prescribed industrial training.',
          'Explore guest-service and front-office entry roles; later degree admission or credit transfer requires separate confirmation.',
        ],
        source: SOURCES.frontOffice,
      },
    ],
    project: {
      title: 'Inclusive guest-service improvement proposal',
      task: 'Create a fictional hotel guest journey and identify barriers for different access and language needs. Use mock enquiries, not real guest records.',
      deliverable:
        'A journey map, sample guest communications and three evidence-based service improvements.',
    },
    resource: SOURCES.hotel,
    sectors: ['Hotels', 'Resorts', 'Guest services', 'Hospitality businesses'],
    progression:
      'Service or management trainee to experienced coordinator and supervisor; management responsibility depends on experience and employer selection.',
  },
  {
    id: 'tourism-management',
    title: 'Tourism and Travel Planning Professional',
    domain: 'Hospitality and tourism',
    description:
      'Research destinations, communicate cultural context and develop accessible, responsible visitor experiences. Travel education is not immigration-advice accreditation or automatic tour-guide certification.',
    interests: ['Travel', 'Culture', 'History', 'Business'],
    strengths: ['Communication', 'Organisation', 'Creativity', 'Research'],
    subjects: ['Geography', 'History', 'English'],
    skills: [
      'Destination research',
      'Itinerary design',
      'Customer communication',
      'Sustainable tourism',
      'Budget documentation',
    ],
    routes: [
      {
        id: 'tourism-bfttm',
        title: 'Intermediate to Tourism and Travel Management degree',
        qualification: 'IGNOU Bachelor of Tourism and Travel Management (BFTTM)',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: 'Minimum 3 years in the cited programme; confirm the current prospectus',
        years: 3,
        steps: [
          'Complete 10+2 or equivalent from a recognised board; the cited programme is open across streams.',
          'Confirm the applicable IGNOU programme structure, admission cycle and study-centre availability.',
          'Study tourism geography, marketing, tour operations and sustainable tourism, with the required assessments.',
          'Create researched visitor-experience work and apply to verified travel roles; local guide recognition may require separate training.',
        ],
        source: SOURCES.tourism,
      },
      {
        id: 'tourism-dts',
        title: 'Intermediate to Diploma in Tourism Studies',
        qualification: 'IGNOU Diploma in Tourism Studies (DTS)',
        entryStage: 'intermediate',
        subjects: [],
        exams: [],
        duration: 'Minimum 1 year; verify maximum completion period in the current prospectus',
        years: 1,
        steps: [
          'Confirm 10+2 or equivalent and current programme availability.',
          'Complete tourism foundations, management and the chosen operational subjects.',
          'Complete programme assessments and build a cited destination-research portfolio.',
          'Explore support roles or further tourism education; the diploma is not a bachelor degree or guaranteed degree-credit transfer.',
        ],
        source: SOURCES.tourismDiploma,
      },
    ],
    project: {
      title: 'Responsible local destination guide',
      task: 'Research public visitor information for a local destination. Propose an accessible sample itinerary, cite prices only if verified and label estimates clearly; do not make bookings or invent availability.',
      deliverable:
        'A cited visitor guide with an access checklist, cultural context and a transparent sample budget.',
    },
    resource: SOURCES.tourism,
    sectors: [
      'Travel services',
      'Destination organisations',
      'Tour operators',
      'Heritage and visitor services',
    ],
    progression:
      'Travel support or trainee role to destination specialist and coordinator; entrepreneurship requires separate business compliance and customer-protection practices.',
  },
  {
    id: 'aviation-operations',
    title: 'Civil Aviation Services and Airport Management',
    domain: 'Aviation',
    description:
      'Develop management and passenger-service capability for airlines, airports and air-cargo businesses. These routes are for non-pilot roles: neither grants a pilot licence, aircraft-maintenance licence or air-traffic-controller authorisation.',
    interests: ['Aviation', 'Travel', 'Business', 'Logistics'],
    strengths: ['Organisation', 'Communication', 'Attention to detail', 'Teamwork'],
    subjects: ['English', 'Business studies', 'Mathematics'],
    skills: [
      'Passenger communication',
      'Service analysis',
      'Logistics concepts',
      'Spreadsheet analysis',
      'Professional ethics',
    ],
    routes: [
      {
        id: 'aviation-bms',
        title: 'Intermediate to BMS Aviation Services and Air Cargo',
        qualification: 'RGNAU BMS in Aviation Services and Air Cargo',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['CUET-UG or RGNAU entrance examination as notified'],
        duration: '3 years, including the programme apprenticeship component',
        years: 3,
        steps: [
          'Complete recognised 10+2 in any stream and check the current marks threshold, category relaxation and age limit; the cited notice specifies these conditions.',
          'Follow the current CUET-UG/RGNAU exam and university counselling requirements.',
          'Complete management studies and the university-arranged apprenticeship requirements.',
          'Apply to verified non-pilot service or logistics roles; site access, background checks and employer training are separate requirements.',
        ],
        source: SOURCES.aviation,
      },
      {
        id: 'aviation-pgdao',
        title: 'Graduate to PG Diploma in Airport Operations',
        qualification: 'RGNAU Post Graduate Diploma in Airport Operations',
        entryStage: 'ug',
        subjects: [],
        exams: ['University-notified postgraduate admission selection'],
        duration: '18 months including supervised on-job training',
        years: 1.5,
        steps: [
          'Confirm a recognised undergraduate degree meeting the required credits, aggregate marks and current age limit; being enrolled in UG is not enough.',
          'Verify the latest admission brochure and selection process rather than reusing an old application deadline.',
          'Complete the prescribed classroom programme and authorised supervised industry training.',
          'Develop a management portfolio; this diploma does not authorise aircraft operation, maintenance certification or air traffic control.',
        ],
        source: SOURCES.airport,
      },
    ],
    project: {
      title: 'Passenger information accessibility study',
      task: 'Compare publicly available passenger-information pages for clarity and accessibility. Use synthetic survey responses if needed; do not study restricted areas, security layouts or operating procedures.',
      deliverable:
        'A public-information comparison and a plain-language mock passenger FAQ, with sources and limitations.',
    },
    resource: SOURCES.aviation,
    sectors: [
      'Airlines',
      'Airport passenger services',
      'Cargo businesses',
      'Travel and logistics services',
    ],
    progression:
      'Service or management trainee to coordinator and manager based on verified experience and employer selection; regulated aviation occupations require their own training and authorisation.',
  },
  {
    id: 'public-administration',
    title: 'Public Administration and Policy Professional',
    domain: 'Defence and public services',
    description:
      'Analyse public services, policy and programme delivery. Competitive civil-service selection and academic policy/programme careers are distinct routes; an administration degree does not appoint anyone to a government service.',
    interests: ['Public service', 'Policy', 'Social impact', 'Government'],
    strengths: ['Research', 'Communication', 'Critical thinking', 'Organisation'],
    subjects: ['Political science', 'History', 'Economics'],
    skills: [
      'Policy analysis',
      'Evidence synthesis',
      'Public communication',
      'Programme evaluation',
      'Professional ethics',
    ],
    routes: [
      {
        id: 'public-administration-cse',
        title: 'Recognised degree to civil-service selection',
        qualification:
          'Recognised graduate degree or notified equivalent, followed by UPSC Civil Services selection',
        entryStage: 'ug',
        subjects: [],
        exams: [
          'UPSC Civil Services Preliminary examination',
          'UPSC Civil Services Main examination',
          'Personality Test',
        ],
        duration: 'Preparation and selection vary; service training follows selection',
        regulated: true,
        steps: [
          'Complete a recognised graduate degree or meet the current notice provisions for qualifying-examination candidates.',
          'Verify nationality, age, attempts, category documents and service-specific physical/medical requirements; the profile cannot establish these.',
          'Use the official syllabus and past papers to prepare for preliminary, main and personality-test stages.',
          'Appointment, service allocation and training depend on merit, preferences, vacancies and official verification; no selection is guaranteed.',
        ],
        source: SOURCES.civilServices,
      },
      {
        id: 'public-administration-mpa',
        title: 'Graduate to MA Public Administration',
        qualification: 'IGNOU MA Public Administration (MPA)',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: 'Minimum 2 years',
        years: 2,
        steps: [
          'Confirm a completed bachelor degree or higher degree from a recognised university.',
          'Study administrative theory, public policy, public systems and local governance.',
          'Complete assessments and create a sourced programme-evaluation or policy-writing portfolio.',
          'Explore programme, research or civil-society roles; government recruitment and research-degree entry each have separate requirements.',
        ],
        source: SOURCES.publicAdministration,
      },
    ],
    project: {
      title: 'Public-service evidence brief',
      task: 'Choose one published public-service issue and compare public aggregate data and official policy documents. Avoid collecting personal beneficiary information or presenting a fictional consultation as real.',
      deliverable:
        'A two-page brief with sources, options, equity considerations and clearly stated evidence gaps.',
    },
    resource: SOURCES.publicAdministration,
    sectors: [
      'Government services after selection',
      'Civil-society organisations',
      'Policy research',
      'Development programmes',
    ],
    progression:
      'Selected service trainee or programme/research assistant to experienced administrator or policy specialist; senior roles and doctoral study require separate experience or admissions.',
  },
  {
    id: 'defence-officer',
    title: 'Defence Officer Career Exploration',
    domain: 'Defence and public services',
    description:
      'Explore commissioned service through official education and selection pathways. This entry covers Army NDA and graduate Army/OTA routes without military tactics, weapons guidance or operational training.',
    interests: ['Defence', 'Public service', 'Leadership', 'Teamwork'],
    strengths: ['Leadership', 'Teamwork', 'Discipline', 'Communication'],
    subjects: ['History', 'English', 'Mathematics'],
    skills: [
      'Leadership reflection',
      'Communication',
      'Team coordination',
      'Professional ethics',
      'General awareness',
    ],
    routes: [
      {
        id: 'defence-nda-army',
        title: 'Intermediate to NDA Army Wing selection',
        qualification: '10+2 or equivalent, official NDA selection and prescribed academy training',
        entryStage: 'intermediate',
        subjects: [],
        exams: ['UPSC NDA and NA written examination', 'Services Selection Board assessment'],
        duration: 'Academy and subsequent service training as specified in the current notice',
        regulated: true,
        steps: [
          'Confirm Class 12 or equivalent for the Army Wing; Navy and Air Force routes have separate subject requirements and are not implied by this route.',
          'Verify current nationality, date-of-birth window, marital-status conditions and medical standards; do not infer these from stream.',
          'Prepare academic examination subjects using the official syllabus and complete the official selection process.',
          'Only selected and medically eligible candidates enter prescribed academy training; commissioning requires successful completion and official approval.',
        ],
        source: SOURCES.nda,
      },
      {
        id: 'defence-cds-army-ota',
        title: 'Graduate to CDS Army / OTA selection',
        qualification: 'Recognised degree or equivalent plus CDS selection and academy training',
        entryStage: 'ug',
        subjects: [],
        exams: [
          'UPSC Combined Defence Services written examination',
          'Services Selection Board assessment',
        ],
        duration: 'Selection varies; training duration depends on the academy and entry',
        regulated: true,
        steps: [
          'Confirm the recognised degree requirements for IMA/OTA or the notified final-year concession; undergraduate enrolment alone is insufficient.',
          'Check academy-specific age, nationality, gender/entry availability, marital-status and medical conditions in the current notice.',
          'Prepare for the appropriate written papers and participate in the official SSB and medical selection stages.',
          'Compare permanent and short-service commission terms before choosing an entry; academy selection, training and commissioning are not automatic.',
        ],
        source: SOURCES.cds,
      },
    ],
    project: {
      title: 'Leadership and service reflection portfolio',
      task: 'Document a genuine school or community teamwork activity, or clearly label a hypothetical case. Reflect on inclusive communication, responsibilities and ethical decisions; exclude tactics and sensitive military information.',
      deliverable:
        'A teamwork reflection and a checklist of official educational/selection conditions to verify, with no invented service record.',
    },
    resource: SOURCES.cds,
    sectors: ['Armed forces through official selection'],
    progression:
      'Selected officer cadet to commissioned service after successful training; advancement and service commitments follow official rules. Civilian public-service careers are alternatives, not equivalent commissions.',
  },
  {
    id: 'climate-sustainability',
    title: 'Climate and Sustainability Programme Analyst',
    domain: 'Emerging and interdisciplinary careers',
    description:
      'Connect environmental evidence, development priorities and programme evaluation. Science-led environmental study and cross-stream sustainability study offer different foundations; neither alone is an accredited environmental audit or statutory sign-off authority.',
    interests: ['Environment', 'Climate', 'Social impact', 'Research'],
    strengths: ['Research', 'Critical thinking', 'Data analysis', 'Communication'],
    subjects: ['Biology', 'Geography', 'Economics', 'Chemistry'],
    skills: [
      'Environmental evidence analysis',
      'Sustainability reporting',
      'Spreadsheet analysis',
      'Programme evaluation',
      'Research communication',
    ],
    routes: [
      {
        id: 'climate-msc-environment',
        title: 'Eligible science-related degree to MSc Environmental Science',
        qualification: 'IGNOU MSc Environmental Science (MSCENV)',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: 'Minimum 2 years',
        years: 2,
        steps: [
          'Confirm a completed bachelor degree in Science, Engineering, Agricultural Science, Forestry or Veterinary Science as specified by IGNOU; not every UG degree qualifies.',
          'Complete environmental science coursework and the prescribed lab components; select climate-related study where offered.',
          'Complete the research methodology and dissertation/project requirements.',
          'Develop evidence for analyst or research-support roles; independent statutory assessments, specialist research and doctoral admission have additional requirements.',
        ],
        source: SOURCES.environment,
      },
      {
        id: 'climate-pgdss',
        title: 'Any recognised bachelor degree to Sustainability Science diploma',
        qualification: 'IGNOU Post Graduate Diploma in Sustainability Science (PGDSS)',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: 'Minimum 1 year',
        years: 1,
        steps: [
          'Confirm completion of a bachelor degree from a recognised university or institute; the programme accepts graduates across disciplines.',
          'Study sustainability science, ecological economics, institutions and development strategies.',
          'Complete the required assessments and sustainability project with a transparent method.',
          'Explore programme or sustainability support roles; this diploma is not equivalent to an environmental-science MSc or a professional audit licence.',
        ],
        source: SOURCES.sustainability,
      },
    ],
    project: {
      title: 'Local sustainability indicator brief',
      task: 'Use cited public aggregate environmental or development indicators to compare one local issue across regions or periods. Clearly separate observations, assumptions and missing data; do not issue official compliance claims.',
      deliverable:
        'A reproducible spreadsheet, two charts and a short recommendation brief with sources and uncertainty.',
    },
    resource: SOURCES.sustainability,
    sectors: [
      'Development organisations',
      'Environmental research support',
      'Sustainability teams',
      'Public programmes',
    ],
    progression:
      'Programme or analyst assistant to specialist and programme lead through demonstrated methods and experience; research careers may require further postgraduate or doctoral study.',
  },
  {
    id: 'geospatial-analysis',
    title: 'Geospatial and GIS Analyst',
    domain: 'Emerging and interdisciplinary careers',
    description:
      'Use maps and spatial evidence to understand places, natural resources and public services. Cross-stream graduate routes support exploration; geospatial study does not confer a land-surveyor licence or official cadastral authority.',
    interests: ['Geography', 'Environment', 'Data', 'Research'],
    strengths: ['Spatial reasoning', 'Data analysis', 'Attention to detail', 'Research'],
    subjects: ['Geography', 'Mathematics', 'Computer science'],
    skills: [
      'GIS fundamentals',
      'Spatial data analysis',
      'Cartographic communication',
      'Data quality assessment',
      'Research documentation',
    ],
    routes: [
      {
        id: 'geospatial-pgdgi',
        title: 'Any recognised graduate degree to Geoinformatics diploma',
        qualification: 'IGNOU Post Graduate Diploma in Geoinformatics (PGDGI)',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: 'Minimum 1 year',
        years: 1,
        steps: [
          'Confirm a completed recognised graduate degree in any discipline; an ITI or polytechnic diploma alone does not satisfy this graduate-entry condition.',
          'Study remote sensing, GIS, spatial analysis and the prescribed laboratories.',
          'Complete required practical assessments with documented public data and software.',
          'Build a mapping portfolio and explore junior geospatial roles; further degree admission and regulated surveying permissions require separate verification.',
        ],
        source: SOURCES.geoinformatics,
      },
      {
        id: 'geospatial-msc-geography',
        title: 'Any recognised graduate degree to MSc Geography',
        qualification: 'IGNOU MSc Geography (MSCGG)',
        entryStage: 'ug',
        subjects: [],
        exams: [],
        duration: 'Minimum 2 years',
        years: 2,
        steps: [
          'Confirm completion of a recognised graduate qualification; the cited programme accepts graduates in any stream.',
          'Study physical and human geography, research methods and geospatial technologies.',
          'Complete the required laboratories and project, evaluating data quality and map limitations.',
          'Explore GIS, mapping and research-support roles; the MSc is broader than a GIS diploma and is not a professional surveying authorisation.',
        ],
        source: SOURCES.geography,
      },
    ],
    project: {
      title: 'Public green-space mapping study',
      task: 'Map public green-space coverage using openly licensed data and explain scale, projection and missing-data limitations. Avoid sensitive sites, personal addresses and claims of legal boundary accuracy.',
      deliverable:
        'A cited map, data dictionary and reproducible analysis notes; explicitly label the map as educational, not a legal survey.',
    },
    resource: SOURCES.geoinformatics,
    sectors: [
      'Geospatial services',
      'Environmental organisations',
      'Planning support',
      'Research and development programmes',
    ],
    progression:
      'Junior GIS/data assistant to analyst and specialist through reliable project evidence; advanced remote-sensing research and doctoral work require additional study and selection.',
  },
];
