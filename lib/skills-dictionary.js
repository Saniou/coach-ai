// Offline skill dictionary for the resume ↔ job match (lib/job-fit.js).
// One entry per line:  Label | alias, alias, ...
// - matching is case-insensitive; the label is an alias too
// - "!Label" = the label is a plain word ("Go", "Excel"): match only via its aliases
// - Ukrainian aliases are word stems: "лідерств" matches "лідерство", "лідерства"…
// - the same label in several blocks is merged (aliases are combined)
// Keys follow the industry ids in data/industries.js (every sub-industry is
// covered), plus cross-industry blocks. scripts/check-job-fit.mjs validates it.

export const DICTIONARY = {
  // ───────────── cross-industry ─────────────
  general: `
    Communication | communication skills, комунікаб, комунікативн
    Teamwork | team player, collaboration, командна робота, роботи в команді
    Leadership | team lead, people management, лідерств, керівництво команд
    Mentoring | coaching, наставництв, менторств
    Problem solving | problem-solving, вирішення проблем
    Critical thinking | analytical thinking, analytical skills, аналітичне мислення, аналітичні навички
    Time management | тайм-менеджмент, управління часом
    Attention to detail | detail-oriented, уважність до деталей
    Negotiation | negotiations, переговор
    Presentation skills | public speaking, presentations, презентац, публічні виступи
    Customer service | customer support, client service, обслуговування клієнтів, клієнтський сервіс
    Stakeholder management | stakeholders, стейкхолдер
    Project management | project manager, pmp, prince2, управління проєкт, управління проект
    Agile | scrum, kanban, agile methodologies, safe
    Waterfall
    Jira | confluence
    Budgeting | budget management, бюджетуван
    Strategic planning | strategy development, стратегічне планування
    Reporting | reports, звітн
    Multitasking | багатозадачн
    Adaptability | flexibility, адаптивн
    Self-motivation | proactive, self-starter, ініціативн
    Conflict resolution | вирішення конфлікт
    Decision making | decision-making, прийняття рішень
    Creativity | creative thinking, креативн
    Emotional intelligence | емоційний інтелект
    Cross-functional collaboration | cross-functional
    Remote work | remote, віддален
    Microsoft Office | ms office, office 365, microsoft 365
    !Excel | ms excel, microsoft excel, google sheets, spreadsheets, vlookup, pivot tables, зведені таблиці
    PowerPoint | google slides, keynote
    Microsoft Word | ms word, google docs
    Google Workspace | g suite, gsuite
    Notion
    Slack | microsoft teams
    Trello | asana, monday.com, clickup
    CRM | crm systems, crm-систем
    Salesforce
    HubSpot
    Zoho
    SAP | sap erp, sap s/4hana
    1C | 1с, 1c:enterprise, bas
    ERP | erp systems
    Data entry | введення даних
    Document management | документообіг, діловодств
    Office administration | office manager, офіс-менеджер, адміністративна підтримка
    Scheduling | calendar management, планування зустрічей
    Process documentation | sop, standard operating procedures, регламент
    KPI | okr, kpis
    English | upper-intermediate, intermediate english, b2, c1, fluent english, англійськ
    German | deutsch, німецьк
    French | français, французьк
    Polish | polski, польськ
    Spanish | español, іспанськ
    Italian | italiano, італійськ
    Chinese | mandarin, китайськ
    Ukrainian | українськ
    Driving license | driver's license, водійське посвідчення, водійські права
  `,

  design: `
    Figma | figjam
    Adobe Photoshop | photoshop
    Adobe Illustrator | illustrator
    Adobe InDesign | indesign
    Adobe XD
    Adobe After Effects | after effects
    Adobe Premiere Pro | premiere pro, final cut
    DaVinci Resolve
    Canva
    Sketch
    Framer | webflow
    UI design | ui designer, interface design
    UX research | user research, usability testing, user interviews, customer journey
    UI/UX | ux, user experience, ux/ui
    Product design | product designer
    Prototyping | wireframing, wireframes, прототипуван
    Design systems | design system
    Accessibility | a11y, wcag
    Typography | типографік
    Branding | brand identity, logo design, брендинг
    Graphic design | графічний дизайн
    Motion design | motion graphics, моушн
    Illustration | ілюстрац
    3D modeling | blender, cinema 4d, 3ds max, maya, zbrush, 3d-моделюван
    Photography | фотограф, lightroom
    Print design | prepress, поліграф
  `,

  marketing: `
    Digital marketing | online marketing, інтернет-маркетинг, digital-маркетинг
    SEO | search engine optimization, ahrefs, semrush, keyword research
    SEM | ppc, paid search
    Google Ads | adwords
    Meta Ads | facebook ads, instagram ads
    TikTok Ads
    LinkedIn Ads
    Programmatic advertising | programmatic, dsp
    Google Analytics | ga4
    Google Tag Manager | gtm
    Content marketing | контент-маркетинг
    Content strategy | контент-стратег
    Copywriting | copywriter, копірайт
    SMM | social media marketing, social media management, соцмереж
    Email marketing | mailchimp, email campaigns, klaviyo, розсил
    Marketing strategy | маркетингова стратегія
    Market research | дослідження ринку
    Brand management | бренд-менеджмент
    Product marketing | go-to-market, gtm strategy
    Growth marketing | growth hacking
    Performance marketing | user acquisition, перфоманс
    Influencer marketing | інфлюенс
    Affiliate marketing | партнерський маркетинг
    Public relations | media relations, press releases, зв'язки з громадськістю, піар
    Crisis communications | кризові комунікації
    Internal communications | внутрішні комунікації
    Event management | event planning, організація подій, івент
    CRO | conversion rate optimization
    Lead generation | лідогенерац
    Marketing automation | marketo, pardot
    Media planning | media buying, медіапланув
    Trade marketing | трейд-маркетинг
    ASO | app store optimization
    Customer insights | consumer insights
  `,

  hr: `
    Recruitment | recruiting, talent acquisition, рекрутинг, підбір персоналу
    Sourcing | linkedin recruiter, boolean search
    Interviewing | співбесід
    Onboarding | адаптація персоналу
    HR management | human resources, hrm, управління персоналом
    HRBP | hr business partner
    Employee relations
    Employee engagement | залученість персоналу
    Performance management | performance reviews, оцінка персоналу
    Compensation and benefits | c&b, компенсац
    Training and development | l&d, learning and development, навчання персоналу
    Labor law | employment law, трудове законодавство, кзпп
    HR administration | hr documentation, кадрове діловодство, кадров
    HR analytics | people analytics
    Employer branding | hr-бренд
    Organizational development | org design, організаційний розвиток
    Workday | bamboohr, successfactors
    HRIS
    Career coaching | career counseling, кар'єрне консультуван
  `,

  legal: `
    Legal research | правовий аналіз
    Contract law | contracts, contract management, договірн
    Corporate law | корпоративне право
    Litigation | судов
    Legal drafting | drafting legal documents
    Legal advice | юридичні консультац
    Intellectual property | ip law, trademarks, patents, інтелектуальна власність, торговельні марки
    GDPR | data protection, захист персональних даних
    Due diligence
    Mergers and acquisitions | m&a
    Notary | нотаріа
    Paralegal
    Regulatory compliance | regulatory, регуляторн
    Licensing | ліцензуван
    Arbitration | арбітраж
  `,

  // ───────────── industries (data/industries.js) ─────────────
  tech: `
    JavaScript | js, es6, ecmascript
    TypeScript | ts
    React | react.js, reactjs
    React Native | expo
    Next.js | nextjs
    Vue | vue.js, vuejs
    Nuxt | nuxt.js
    Angular | angularjs, rxjs
    Svelte | sveltekit
    Redux | redux toolkit, rtk, zustand, mobx
    HTML | html5
    CSS | css3
    Sass | scss, less
    Tailwind CSS | tailwind, tailwindcss
    Node.js | node, nodejs
    Express | express.js, expressjs
    NestJS | nest.js
    GraphQL | apollo
    REST API | restful, rest apis, openapi, swagger
    gRPC | protobuf
    WebSockets | websocket, socket.io
    Python
    Django
    FastAPI
    Flask
    Java
    Spring | spring boot, hibernate
    Kotlin
    Swift | swiftui
    Objective-C
    C# | .net, dotnet, asp.net, entity framework
    C++ | stl, qt
    C language | ansi c, c programming
    !Go | golang, go developer, go engineer
    Rust
    PHP | laravel, symfony, wordpress
    Ruby | rails, ruby on rails
    Scala
    Elixir
    Haskell
    R language | r programming, rstudio
    MATLAB | simulink
    Flutter | dart
    iOS | ios development, xcode
    Android | android development, jetpack compose
    SQL | mysql, sql server, t-sql, pl/sql, mariadb
    PostgreSQL | postgres
    MongoDB | mongo, mongoose
    Redis
    Oracle | oracle db
    Cassandra | dynamodb, nosql
    Prisma | typeorm, sequelize
    Elasticsearch | opensearch
    Kafka
    RabbitMQ
    Linux | unix, bash, shell scripting
    Windows Server | active directory, powershell
    Networking | tcp/ip, dns, dhcp, vpn, мережев
    Git | github, gitlab, bitbucket
    Jest | vitest, mocha
    Testing Library | react testing library
    Cypress
    Playwright
    Selenium | webdriver
    Unit testing | unit tests, tdd, bdd
    QA | quality assurance, manual testing, test cases, тестуван
    Test automation | automation testing, автоматизоване тестування
    Performance testing | load testing, jmeter, k6
    API testing | postman
    Webpack
    Vite
    Storybook
    Microservices | event-driven, distributed systems
    System design | software architecture, архітектура систем
    OOP | object-oriented, solid, design patterns
    Web performance | web vitals, core web vitals, performance optimization
    Code review
    Technical support | help desk, service desk, технічна підтримка
    IT support | it administration, системний адміністратор, sysadmin
    ITIL | it service management, itsm
    Technical writing | documentation, технічна документац
    Business analysis | business analyst, requirements gathering, бізнес-аналіз
    Product management | product manager, product owner, product roadmap, продакт
    UML | bpmn
    SaaS
    Cybersecurity | information security, infosec, кібербезпек, інформаційна безпека
    Penetration testing | pentest, ethical hacking, burp suite
    Security operations | soc, siem, splunk, incident response
    Vulnerability management | vulnerability assessment, nessus
    Identity and access management | iam, oauth, sso, okta
    Cryptography | encryption, pki, криптограф
    Security compliance | iso 27001, soc 2, nist
    Network security | firewall, ids/ips, zero trust
    OWASP
    AWS | amazon web services, ec2, s3, lambda, cloudformation
    GCP | google cloud
    Azure
    Cloud architecture | cloud architect, cloud computing, хмарн
    Serverless
    Docker | containers
    Kubernetes | k8s, helm, openshift
    Terraform | infrastructure as code, iac, pulumi
    Ansible | puppet
    CI/CD | github actions, gitlab ci, jenkins, circleci, argocd
    DevOps
    SRE | site reliability
    Monitoring | prometheus, grafana, datadog, observability, моніторинг систем
    Machine learning | ml, scikit-learn, машинне навчання
    Deep learning | neural networks, нейромереж
    LLM | large language models, generative ai, genai, prompt engineering, rag, langchain
    NLP | natural language processing
    Computer vision | opencv, image recognition
    TensorFlow | keras
    PyTorch
    MLOps | mlflow, kubeflow
    Reinforcement learning
    Data science | data scientist
    Data engineering | etl, elt, data pipelines, airflow, spark, dbt, hadoop
    Data analysis | data analytics, data analyst, аналіз даних
    Data visualization | візуалізація даних
    Pandas | numpy, jupyter
    Power BI | dax
    Tableau
    Looker | metabase, superset
    Data warehousing | bigquery, snowflake, redshift, databricks
    Statistics | statistical analysis, regression, статистик
    A/B testing | ab testing, a/b tests, experimentation
    Big data
    Web development | web developer, веброзробк
    Frontend | front-end, front end, фронтенд
    Backend | back-end, back end, бекенд
    Full stack | fullstack, full-stack
    CMS | headless cms, strapi, contentful
    Robotics | robot, робототехн
    ROS | robot operating system
    Motion control | kinematics, servo
    Control systems | control theory, pid, теорія керування
    Sensor fusion | lidar, slam
    Quantum computing | qiskit, quantum algorithms, квантов
    Blockchain | distributed ledger, блокчейн
    Solidity | smart contracts, evm
    Web3 | defi, nft, dapps
    Ethereum | bitcoin, cryptocurrency, крипт
    IoT | internet of things, mqtt, iot devices
    Embedded systems | embedded, firmware, rtos, microcontrollers, stm32, arduino, вбудован
    Raspberry Pi
    AR/VR | augmented reality, virtual reality, xr, arkit, arcore
    Unity | c# unity
    Unreal Engine | unreal
    Game development | gamedev, game design, геймдев
    3D graphics | opengl, webgl, three.js, shaders
    PixiJS | pixi.js, pixi
    GSAP | greensock
    Canvas API | html5 canvas, canvas
    Web animations | css animations, framer motion, lottie
    Semiconductors | напівпровідник
    VLSI | asic, chip design
    FPGA | verilog, vhdl
    PCB design | altium, kicad, друковані плати
    Electronics | circuit design, схемотехн, електронік
  `,

  finance: `
    Accounting | бухгалтер, бухгалтерський облік
    Financial analysis | фінансовий аналіз
    Financial modeling | financial modelling, dcf, valuation, оцінка бізнесу
    Financial reporting | фінансова звітність
    Management accounting | управлінський облік
    IFRS | мсфз
    GAAP | us gaap
    Auditing | audit, internal audit, аудит
    Tax | taxation, tax planning, оподаткуван, податков
    Payroll | розрахунок зарплати
    Accounts payable | accounts receivable, дебіторськ, кредиторськ
    Bookkeeping | первинна документац
    Forecasting | прогнозуван
    FP&A | budget planning
    Treasury | cash management, liquidity management
    Cost accounting | калькуляц, собівартість
    Risk management | ризик-менеджмент, управління ризиками
    Credit risk | кредитний ризик
    Market risk | var, value at risk
    Operational risk
    Compliance | комплаєнс
    AML | kyc, anti-money laundering, фінмоніторинг
    Basel | basel iii
    Banking | банківськ
    Retail banking | роздрібний банкінг
    Corporate banking | корпоративний бізнес
    Credit analysis | underwriting, credit scoring, кредитн
    Loan processing | lending, mortgage, кредитуван, іпотек
    Collections | debt collection, стягнення заборгованості
    Investment banking | ib, capital markets, ipo
    Equity research | equity analyst
    Investment analysis | investments, інвестиц
    Portfolio management | portfolio manager
    Asset management | asset manager, управління активами
    Wealth management | financial advisor, private banking
    Financial planning | retirement planning
    Private equity | pe, lbo, buyout
    Venture capital | vc, startup investing, венчур
    Capital raising | investor relations
    Trading | trader, трейдинг
    Derivatives | options, futures, swaps
    Fixed income | bonds, облігац
    Quantitative analysis | quant, quantitative finance
    Insurance | страхуван
    Actuarial science | actuary, актуар
    Claims handling | claims, врегулювання збитків
    Insurance underwriting
    Fintech
    Payments | payment processing, payment gateways, acquiring, платіжн
    PCI DSS
    !SWIFT payments | swift transfers, swift code, sepa, iban
    Digital assets | crypto assets, tokenization
    Real estate investment | reit, property investment
    Bloomberg terminal | bloomberg
    QuickBooks | xero, netsuite
    M.E.Doc | медок
    CFA
    ACCA
    !CPA (accounting) | certified public accountant
  `,

  healthcare: `
    Patient care | догляд за пацієнтами
    Nursing | nurse, registered nurse, медсестр
    Physician | doctor, лікаря, лікарем
    Clinical assessment | clinical skills, клінічн
    Medical terminology | медична термінолог
    EHR | emr, electronic health records, epic, cerner
    Medical coding | icd-10, cpt, medical billing
    Pharmacology | фармаколог
    Pharmacy | pharmacist, фармацевт, провізор
    Diagnostics | діагностик
    Laboratory | lab work, laboratory techniques, лаборатор
    First aid | cpr, bls, acls, перша допомога
    Infection control | інфекційний контроль
    Clinical research | clinical trials, клінічні дослідження
    Good clinical practice | ich-gcp
    GMP | good manufacturing practice
    GLP | good laboratory practice
    HIPAA
    Medical devices | медичні вироби
    ISO 13485
    Regulatory affairs | fda, ema, реєстрація лікарських
    Pharmacovigilance | drug safety, фармаконагляд
    Drug development | drug discovery
    Biotechnology | biotech, біотехнолог
    Molecular biology | pcr, cell culture, молекулярн
    Genomics | genetics, ngs, sequencing, генетик, геном
    Bioinformatics | біоінформатик
    Biostatistics | sas, біостатистик
    Healthcare IT | health informatics, hl7, fhir
    Healthcare analytics | health data
    Telemedicine | telehealth, телемедицин
    Mental health | психічне здоров
    Psychology | psychologist, психолог
    Psychotherapy | cbt, counseling, психотерап
    Social care | caregiving, доглядальн
    Elder care | geriatrics, геріатр
    Physiotherapy | physical therapy, фізіотерап, реабілітац
    Occupational therapy | ерготерап
    Dentistry | dental, стоматолог
    Radiology | imaging, mri, ct scan, рентген
    Emergency medicine | невідкладна допомога
    Surgery | surgical, хірург
    Pediatrics | педіатр
    Nutrition | dietitian, дієтолог, нутриціолог
    Veterinary medicine | veterinarian, ветеринар
    Alternative medicine | acupuncture, naturopathy, ayurveda
    Massage therapy | масаж
    Public health | epidemiology, епідеміолог, громадське здоров
    Healthcare administration | hospital administration, medical office
  `,

  manufacturing: `
    Lean manufacturing | lean, ощадливе виробництво
    Six Sigma | dmaic, green belt, black belt
    Kaizen | 5s, continuous improvement
    Quality control | qc, контроль якості
    Quality management system | qms
    ISO 9001 | iso standards
    IATF 16949 | ppap, apqp, fmea
    Production planning | mrp, планування виробництва
    Production management | виробництв
    Supply chain management | supply chain, scm, ланцюг постачання
    Procurement | purchasing, закупівл
    Vendor management | supplier management, постачальник
    CAD | solidworks, catia, inventor, siemens nx, creo
    CAM | mastercam
    CNC | cnc machining, чпк
    Mechanical engineering | mechanical engineer, інженер-механік
    Electrical engineering | electrical engineer, електротехн
    Industrial engineering | process engineering, технолог виробництва
    Automation | plc, scada, hmi, siemens tia, автоматизац
    Industrial robotics | fanuc, kuka, abb robots
    Maintenance | preventive maintenance, tpm, технічне обслуговуван
    Health and safety | hse, ehs, osha, охорона праці
    Welding | mig, tig, зварюван
    Metal fabrication | sheet metal, metalworking, металообробк
    Machining | lathe, milling, токар, фрезер
    Root cause analysis | rca, 8d
    Automotive | automotive industry, автомобільн
    Aerospace | avionics, as9100, авіабудуван
    Defense | military, оборонн
    Electronics manufacturing | smt, pcb assembly
    Chemical engineering | chemical processes, хімічн
    Process safety | hazop
    Consumer goods | fmcg, cpg
    Food processing | food production, харчове виробництво
    Food safety | haccp, brc, iso 22000
    Textile | apparel manufacturing, garment, текстил, швейн
    Additive manufacturing | 3d printing, 3d-друк
    Machinery | equipment design, обладнан
    Packaging | packaging design, пакуван
    Plastics | injection molding, rubber, пластмас, лиття під тиском
    Materials science | metallurgy, матеріалознавств
    Technical drawings | blueprints, gd&t, креслен
  `,

  retail: `
    Sales | продаж
    B2B sales | b2b
    B2C sales | b2c
    Account management | account manager
    Business development | bizdev, розвиток бізнесу
    Cold calling | холодні дзвінки
    Lead qualification
    Sales pipeline | pipeline management, воронка продаж
    Key account management | key account
    Upselling | cross-selling
    Customer retention | retention, loyalty programs, програми лояльності
    Customer experience | cx
    Merchandising | visual merchandising, мерчандайз
    Retail | роздрібна торгівля, рітейл
    Store management | store manager, керуючий магазин
    E-commerce | ecommerce, інтернет-магазин
    Shopify | woocommerce, magento, bigcommerce
    Marketplace | amazon seller, amazon fba, rozetka, prom.ua
    D2C | direct-to-consumer, dtc
    Omnichannel | омніканальн
    Category management | категорійн
    Assortment planning | асортимент
    Pricing | price management, ціноутворен
    Inventory management | управління запасами, інвентаризац
    Point of sale | pos, касов
    Retail technology | retail tech
    Fashion | apparel, fashion design, мода, одяг
    Luxury | luxury goods, premium brands, люкс
    Consumer electronics | побутова техніка
    Grocery | food retail, продуктов
    Beauty | cosmetics, skincare, beauty industry, косметик
    Sports equipment | sporting goods, спортивн
    Home and garden | home improvement, furniture
    Pet products | pet care, зоотовар
    Product knowledge | знання продукту
    Cash handling | робота з касою
  `,

  media: `
    Journalism | journalist, журналіст
    News writing | newsroom, новин
    Editing | editor, proofreading, редагуван, редактор, коректур
    Content creation | content creator, створення контенту
    Video production | відеовиробництв
    Video editing | монтаж відео, відеомонтаж
    Storytelling | сторітелінг
    Scriptwriting | screenwriting, сценар
    Broadcasting | broadcast, тб
    Film production | filmmaking, cinematography, кіновиробництв
    Directing | director, режисур
    Camera operation | camera operator, оператор
    Lighting | gaffer, освітлен
    Music production | ableton, logic pro, fl studio, pro tools
    Sound design | audio editing, mixing, mastering, звукорежисер
    Podcasting | podcast, подкаст
    Streaming | live streaming, obs, стрім
    YouTube | youtube channel
    Publishing | book publishing, видавн
    Advertising | ad campaigns, реклам
    Creative direction | creative director, art direction
    Media sales | ad sales
    Animation | 2d animation, 3d animation, анімац
    VFX | visual effects, compositing, nuke
    Gaming | esports, games industry, ігров
    Community management | community manager, discord
    Translation | перекла
    Localization | локалізац
    Sports media | sports marketing, sports broadcasting
    Event production | stage management, concerts
  `,

  education: `
    Teaching | teacher, викладан, вчител
    Curriculum development | curriculum design, навчальн програм
    Lesson planning | планування урок
    E-learning | online learning, дистанційне навчання
    Instructional design | instructional designer, addie, articulate storyline
    LMS | moodle, canvas lms, google classroom, blackboard
    EdTech | освітні технології
    Classroom management
    Tutoring | репетитор
    Assessment | оцінювання, testing and evaluation
    Special education | sen, inclusive education, інклюзивн
    Early childhood education | preschool, дошкільн, вихователь
    K-12 | primary education, secondary education, школ
    Higher education | university, faculty, університет, вищої освіти
    Academic research | scientific research, research publications, наукова робота, наукових досліджень, науковий співробітник
    Academic writing | scientific writing, наукові публікац
    Grant writing | грант
    Corporate training | soft skills training, корпоративне навчання
    Training delivery | facilitation, trainer, тренер, фасилітац
    Language teaching | esl, tefl, celta, tesol, викладач англійськ
    Vocational training | професійно-технічн
    Career guidance | профорієнтац
    Educational consulting | education consultant
    Educational publishing | textbooks, підручник
    Student advising | academic advising
  `,

  energy: `
    Renewable energy | renewables, відновлювана енергетика, вде
    Solar energy | solar, photovoltaic, pv, сонячн
    Wind energy | wind turbines, вітров
    Energy storage | battery storage, bess, батаре
    Clean technology | cleantech
    Hydrogen | воднев
    Power systems | power engineering, енергосистем
    Energy management | energy audit, енергоменеджмент
    Energy efficiency | енергоефективн
    Smart grid | grid, power grid, distribution networks, електромереж
    Utilities | комунальн
    Oil and gas | upstream, downstream, нафтогаз, нафтов
    Drilling | буріння
    Petroleum engineering | reservoir engineering
    Nuclear energy | nuclear power, атомн, ядерн
    Electrical installation | електромонтаж
    Carbon management | carbon accounting, ghg, carbon footprint, вуглецев
    Sustainability | esg, сталий розвиток
    Environmental compliance | environmental impact assessment, ehs compliance, екологічн
    Waste management | recycling, відходи, утилізац
    Water treatment | wastewater, водопідготовк, очисн
    Mining | гірнич
    Geology | geologist, геолог
    GIS | arcgis, qgis
    Environmental science | ecology, екологія
  `,

  consulting: `
    Management consulting | consulting, консалтинг
    Strategy consulting | business strategy, corporate strategy
    IT consulting | technology consulting
    Digital transformation | цифрова трансформац
    Business advisory | business consulting
    Process improvement | business process, bpm, оптимізація процесів
    Change management | управління змінами
    Operations management | операційн
    Market analysis | competitive analysis, аналіз ринку
    Business case | cost-benefit analysis, roi analysis
    Workshop facilitation
    Client management | client relationship, робота з клієнтами
    Proposal writing | rfp, tenders, тендер
    BPO | outsourcing, аутсорсинг
    Research and development | r&d, ндр
    Engineering services | engineering design
    Architecture | architect, архітектор
    Accounting and tax services | tax advisory
  `,

  telecom: `
    Telecommunications | telecom, телекомунікац
    Network engineering | network engineer, cisco, ccna, ccnp, juniper
    Routing and switching | bgp, ospf, mpls
    Wireless communications | wireless, wi-fi, бездротов
    RF engineering | radio frequency, rf planning
    5G | lte, 4g, ran, open ran
    Fiber optics | ftth, gpon, оптоволок
    Network infrastructure | network operations, noc
    Satellite communications | satellite, супутников
    Data centers | data center, цод
    VoIP | sip, asterisk, unified communications
    Cloud communications | ucaas, ccaas, twilio
    Mobile technology | mobile networks
    Telecom equipment | ericsson, nokia, huawei
    ISP | internet service provider, broadband, інтернет-провайдер
  `,

  transportation: `
    Logistics | логіст
    Supply chain planning | supply planning
    Warehouse management | wms, warehousing, складськ, склад
    Freight forwarding | freight, cargo, експедирован, вантаж
    Fleet management | управління автопарком
    Transport management | tms, transportation management
    Customs | customs clearance, митн, зед
    Import/export | foreign trade, import, export
    Route planning | route optimization, маршрут
    Last-mile delivery | last mile, кур'єр, доставк
    Demand planning | планування попиту
    Incoterms
    Dispatching | dispatcher, диспетчер
    Forklift | forklift operation, навантажувач
    Truck driving | cdl, водій вантажівки, далекобій
    Electric vehicles | ev, ev charging, battery systems, електромобіл
    Autonomous vehicles | self-driving, adas
    Aviation | aircraft, airline, авіац
    Aircraft maintenance | mro, easa part-66, avionics technician
    Air traffic | атс, управління повітряним рухом
    Railways | rail, railway operations, залізниц
    Maritime | shipping, vessel, ship operations, морськ, судноплав
    Port operations | порт
    Urban mobility | micromobility, ride sharing
    Public transportation | public transit, громадський транспорт
    Space industry | aerospace engineering, spacecraft, космічн
  `,

  agriculture: `
    Agronomy | agronomist, агроном
    Crop production | crop management, рослинництв
    Farming | farm management, фермер
    Livestock | animal husbandry, тваринництв
    Aquaculture | fish farming, рибництв
    Veterinary medicine
    AgTech | агротех
    Precision agriculture | precision farming, точне землеробство
    Agricultural drones | drones, дрон
    Sustainable agriculture | regenerative agriculture
    Organic farming | organic certification, органічне землеробство, органічного землеробства
    Vertical farming | indoor farming, hydroponics, гідропон
    Soil science | soil analysis, ґрунт
    Plant protection | pest management, захист рослин
    Irrigation | зрошен
    Agricultural machinery | farm equipment, tractors, агротехнік, сільгосптехнік
    Agricultural biotechnology | plant breeding, селекц
    Food technology | food science, харчові технології
    Plant-based foods | alternative protein
    Grain trading | elevator, зерн, елеватор
  `,

  construction: `
    Construction management | construction manager, управління будівництвом
    Civil engineering | civil engineer, цивільне будівництво
    Structural engineering | structural analysis, конструктор
    Architecture design | architectural design, архітектурн
    Revit | bim, archicad, navisworks
    AutoCAD
    SketchUp | lumion
    Estimating | cost estimation, quantity surveying, кошторис
    Site supervision | site manager, технагляд, виконроб
    Building codes | дбн, будівельні норми
    Construction safety | site safety
    Infrastructure | roads, bridges, інфраструктур
    Building materials | concrete, будматеріал
    Residential construction | житлове будівництво
    Commercial construction | комерційне будівництво
    Real estate | real estate agent, realtor, нерухом
    Real estate development | девелопмент
    Property management | управління нерухомістю
    Facility management | facilities, експлуатац будівел
    Leasing | lease management, оренд
    Property valuation | appraisal, оцінка нерухомості
    PropTech | real estate technology
    Smart buildings | building automation, bms
    Green building | leed, breeam, sustainable building
    HVAC | вентиляц, опален, кондиціюван
    Plumbing | сантехн
    Electrical works | електрик
    Interior design | дизайн інтер'єр
    Urban planning | city planning, містобудуван
    Landscape design | ландшафтн
  `,

  hospitality: `
    Hospitality | гостинн
    Hotel management | hotel operations, готельн
    Revenue management | yield management
    Front desk | reception, receptionist, рецепц
    Food and beverage | f&b
    Restaurant management | ресторан
    Culinary | cooking, chef, кухар, кулінар
    Pastry | кондитер
    Barista | бариста
    Bartending | bartender, бармен
    Waiting staff | waiter, waitress, офіціант
    Catering | кейтеринг
    Food safety | haccp
    Tourism | туризм
    Travel agency | travel agent, tour operator, турагент
    Tour guiding | tour guide, екскурсовод
    Booking systems | opera pms, booking.com, amadeus, galileo, sabre
    Online travel | ota, expedia
    Vacation rentals | airbnb, short-term rentals
    Cruise | cruise line
    Theme parks | entertainment venues
    Housekeeping | покоївк
    Guest relations | guest experience
    Concierge | консьєрж
    Event management | wedding planning, conference organization
    Cultural tourism | heritage, museum
    Spa | wellness
  `,

  nonprofit: `
    Fundraising | donor relations, фандрейзинг
    Volunteer management | volunteers, волонтер
    Program management | program coordinator, управління програм
    Grant management | grant reporting, донор
    Community outreach | community engagement
    Community development | розвиток громад
    Social work | social worker, соціальна робота, соціальн працівник
    Case management | ведення випадку
    Advocacy | policy advocacy, адвокац
    Public policy | policy analysis, публічна політика
    Monitoring and evaluation | m&e, meal, моніторинг та оцінка
    Humanitarian | humanitarian aid, emergency response, гуманітарн
    International development | development cooperation, міжнародн розвит
    Environmental conservation | conservation, wildlife, охорона довкілля
    Animal welfare | animal rescue, зоозахист
    Arts management | arts and culture, культурн менеджмент
    Youth work | youth programs, молодіжн
    Social enterprise | social impact, соціальне підприємництво
    Capacity building | розбудова спроможн
    Protection | psychosocial support, mhpss, gbv
  `,
};

// "Label | a, b" lines -> [{ label, aliases[] }], labels merged across blocks
export const SKILL_ENTRIES = (() => {
  const byLabel = new Map();
  for (const block of Object.values(DICTIONARY)) {
    for (const line of block.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const [head, rest = ""] = line.split("|");
      const plain = head.trim().startsWith("!");
      const label = head.trim().replace(/^!/, "");
      const aliases = rest.split(",").map((a) => a.trim().toLowerCase()).filter(Boolean);
      const entry = byLabel.get(label) ?? { label, aliases: plain ? [] : [label.toLowerCase()] };
      entry.aliases = [...new Set([...entry.aliases, ...aliases])];
      byLabel.set(label, entry);
    }
  }
  return [...byLabel.values()];
})();
