export type ProductCategoryKey =
  | 'all'
  | 'web-apps'
  | 'ai-infrastructure'
  | 'apis-dev-tools'
  | 'android-apk'
  | 'desktop-software'
  | 'experimental';

export interface ProductCategory {
  key: ProductCategoryKey;
  label: string;
  description: string;
}

export interface ProductItem {
  id: string;
  index: string;
  slug: string;
  name: string;
  url: string;
  displayDomain: string;
  categoryLabel: string;
  categories: Exclude<ProductCategoryKey, 'all'>[];
  summary: string;
  overview: string;
  architectureFocus: string[];
  platform: string;
  embeddable: boolean;
  embedNote?: string;
  screenshotUrl?: string;
  statusNote: string;
  visualPattern: 'gateway' | 'chat' | 'agent' | 'portfolio' | 'grading' | 'relay' | 'builder' | 'automation';
}

export interface ExecutiveProfile {
  name: string;
  role: string;
  department: string;
  portraitUrl: string;
  portraitFallbackUrl: string;
  statement: string;
  biography: string;
  focusAreas: string[];
}

export interface SocialLinkSlot {
  id: string;
  platform: string;
  url: string | null;
}

export const SITE_CONFIG = {
  brandName: 'AIRCIMPco',
  wordmarkText: 'aircimp.co',
  legalName: 'Artificial Intelligence Research, Collaboration, Integration, Migration Corporation Limited.',
  headline: 'Innovating Future of Software Development by Artificial Intelligence.',
  heroSupport:
    "Engineering intelligent technologies, building transformative software, and developing the infrastructure that powers tomorrow's digital experiences.",
  motto: 'Curiosity Brings Knowledge.',
  logo: {
    darkSm: '/assets/brand/aircimpco-logo-dark-sm.png',
    darkMd: '/assets/brand/aircimpco-logo-dark-md.png',
    darkLg: '/assets/brand/aircimpco-logo-dark-lg.png',
    lightSm: '/assets/brand/aircimpco-logo-light-sm.png',
    lightMd: '/assets/brand/aircimpco-logo-light-md.png',
    lightLg: '/assets/brand/aircimpco-logo-light-lg.png',
    markDarkSm: '/assets/brand/aircimpco-mark-dark-sm.png',
    markDarkMd: '/assets/brand/aircimpco-mark-dark-md.png',
    markLightSm: '/assets/brand/aircimpco-mark-light-sm.png',
    markLightMd: '/assets/brand/aircimpco-mark-light-md.png',
  },
  integrations: {
    officialEmail: null as string | null,
    googleForm: {
      formActionUrl: null as string | null,
      publicViewUrl: null as string | null,
      fieldEntries: {
        name: '',
        email: '',
        category: '',
        subject: '',
        message: '',
        referenceUrl: '',
      },
    },
    businessInquiryEndpoint: null as string | null,
    contactInquiryEndpoint: null as string | null,
  },
  socialLinks: [
    { id: 'github', platform: 'GitHub', url: null },
    { id: 'linkedin', platform: 'LinkedIn', url: null },
    { id: 'x', platform: 'X (Twitter)', url: null },
    { id: 'youtube', platform: 'YouTube', url: null },
  ] as SocialLinkSlot[],
};

export const CEO_PROFILE: ExecutiveProfile = {
  name: 'Mahmud Nil',
  role: 'Chief Executive Officer',
  department: 'Executive Leadership',
  portraitUrl: '/assets/team/mahmud-nil-monochrome.webp',
  portraitFallbackUrl: '/assets/team/mahmud-nil-monochrome.jpg',
  statement: 'Curiosity brings knowledge — and disciplined engineering turns that knowledge into real software.',
  biography:
    'Mahmud Nil leads AIRCIMPco as Chief Executive Officer, guiding the organization’s direction across artificial intelligence research, software architecture, infrastructure integration, and its growing suite of web-based products.',
  focusAreas: [
    'Corporate Direction & Product Strategy',
    'AI Systems & Software Architecture',
    'Technology Portfolio Oversight',
    'Research, Collaboration & Engineering Standards',
  ],
};

export const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Leadership', path: '/leadership' },
  { label: 'Technologies', path: '/technologies' },
  { label: 'Contact', path: '/contact' },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    key: 'all',
    label: 'All Published',
    description: 'All currently published web platforms and software systems from AIRCIMPco.',
  },
  {
    key: 'web-apps',
    label: 'Web Applications',
    description: 'Browser-accessible software applications deployed on the web.',
  },
  {
    key: 'ai-infrastructure',
    label: 'AI Infrastructure',
    description: 'Core platforms supporting AI routing, orchestration, and agent workflows.',
  },
  {
    key: 'apis-dev-tools',
    label: 'APIs & Developer Tools',
    description: 'Gateways, harnesses, and developer-facing creation environments.',
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'opencimpco-api-gateway',
    index: '01',
    slug: 'opencimpco-api-gateway',
    name: 'Opencimpco API Gateway',
    url: 'https://opencimpco.lovable.app',
    displayDomain: 'opencimpco.lovable.app',
    categoryLabel: 'AI Infrastructure / API Gateway',
    categories: ['web-apps', 'ai-infrastructure', 'apis-dev-tools'],
    summary: 'Unified gateway interface designed for AI infrastructure and API access management.',
    overview:
      'Opencimpco API Gateway operates as AIRCIMPco’s web-based API gateway entry point within the AI infrastructure category. Explore the live deployment embedded alongside or launch it directly in a full tab.',
    architectureFocus: ['AI Infrastructure', 'API Gateway', 'Web-Based Access'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'gateway',
  },
  {
    id: 'cortex-chats',
    index: '02',
    slug: 'cortex-chats',
    name: 'Cortex Chats',
    url: 'https://cortex-chats.ai.studio',
    displayDomain: 'cortex-chats.ai.studio',
    categoryLabel: 'AI Chat Platform',
    categories: ['web-apps'],
    summary: 'Conversational AI web platform built under the Cortex product line.',
    overview:
      'Cortex Chats is a browser-based AI chat platform published within AIRCIMPco’s software ecosystem. Preview the live application right here or open it in a dedicated window.',
    architectureFocus: ['AI Chat Interface', 'Conversational Workflows', 'Web Platform'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'chat',
  },
  {
    id: 'cortex-agent-platform',
    index: '03',
    slug: 'cortex-agent-development-platform',
    name: 'Cortex Agent Development Platform',
    url: 'https://cortex-agent-harness-beta.vercel.app',
    displayDomain: 'cortex-agent-harness-beta.vercel.app',
    categoryLabel: 'AI Development Infrastructure / Agent Platform',
    categories: ['web-apps', 'ai-infrastructure', 'apis-dev-tools'],
    summary: 'Development harness and infrastructure environment for building AI agents.',
    overview:
      'Cortex Agent Development Platform focuses on AI development infrastructure and agent orchestration workflows. Hosted on a live beta domain for interactive exploration.',
    architectureFocus: ['Agent Infrastructure', 'Development Harness', 'Beta Web Environment'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live beta deployment embedded directly from official host.',
    visualPattern: 'agent',
  },
  {
    id: 'aircimpco-portfolio',
    index: '04',
    slug: 'aircimpco-portfolio',
    name: 'AIRCIMPco Portfolio',
    url: 'https://tasnim-ruddy.vercel.app',
    displayDomain: 'tasnim-ruddy.vercel.app',
    categoryLabel: 'Corporate / Personal Portfolio',
    categories: ['web-apps'],
    summary: 'Showcase portfolio property linked within the AIRCIMPco web ecosystem.',
    overview:
      'AIRCIMPco Portfolio is a corporate and personal showcase link published alongside the organization’s software catalog. Use the direct link to check current deployment availability.',
    architectureFocus: ['Digital Presence', 'Corporate Showcase', 'Web Presentation'],
    platform: 'Web Application',
    embeddable: false,
    embedNote: 'This host returned an unavailable status during embed check — open directly to verify.',
    statusNote: 'Direct link provided; external deployment is currently updating or unreachable.',
    visualPattern: 'portfolio',
  },
  {
    id: 'graderlabs',
    index: '05',
    slug: 'graderlabs',
    name: 'GraderLabs',
    url: 'https://graderlabs.vercel.app',
    displayDomain: 'graderlabs.vercel.app',
    categoryLabel: 'Educational Technology / Grading Platform',
    categories: ['web-apps'],
    summary: 'Educational technology web platform focused on structured grading workflows.',
    overview:
      'GraderLabs represents AIRCIMPco’s entry into educational technology and grading software. Interact with the live landing page directly inside the frame or open it full screen.',
    architectureFocus: ['Educational Technology', 'Assessment Workflows', 'Web Platform'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'grading',
  },
  {
    id: 'airhub-relayline-chats',
    index: '06',
    slug: 'airhub-relayline-chats',
    name: 'AirHub RelayLine Chats',
    url: 'https://air-hub-chats.vercel.app',
    displayDomain: 'air-hub-chats.vercel.app',
    categoryLabel: 'Communication / Messaging Platform',
    categories: ['web-apps'],
    summary: 'Web-based communication and messaging platform under the AirHub umbrella.',
    overview:
      'AirHub RelayLine Chats provides communication and messaging software delivered through the browser. Explore the live deployment directly or open it in a dedicated tab.',
    architectureFocus: ['Messaging Platform', 'Communication Systems', 'Web Application'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'relay',
  },
  {
    id: 'opencimpco-ai-builder',
    index: '07',
    slug: 'opencimpco-ai-builder',
    name: 'Opencimpco AI Builder',
    url: 'https://open-matrix.lovable.app',
    displayDomain: 'open-matrix.lovable.app',
    categoryLabel: 'AI Application Development',
    categories: ['web-apps', 'ai-infrastructure', 'apis-dev-tools'],
    summary: 'Application development environment within the Opencimpco ecosystem.',
    overview:
      'Opencimpco AI Builder focuses on AI-assisted application development delivered over the web. Preview the live application right inside AIRCIMPco.',
    architectureFocus: ['AI Application Development', 'Builder Environment', 'Developer Tooling'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'builder',
  },
  {
    id: 'vibeagent-whatsapp-bot',
    index: '08',
    slug: 'vibeagent-whatsapp-bot',
    name: 'VibeAgent WhatsApp Bot',
    url: 'https://vibe-agent.ai.studio',
    displayDomain: 'vibe-agent.ai.studio',
    categoryLabel: 'AI Automation / Messaging',
    categories: ['web-apps', 'ai-infrastructure'],
    summary: 'AI automation and messaging interface tailored for WhatsApp bot workflows.',
    overview:
      'VibeAgent WhatsApp Bot combines AI automation and messaging workflow tooling into a web-hosted interface. Preview the live site directly or open it in a new browser tab.',
    architectureFocus: ['AI Automation', 'Messaging Integration', 'Workflow Tooling'],
    platform: 'Web Application',
    embeddable: true,
    statusNote: 'Live deployment embedded directly from official host.',
    visualPattern: 'automation',
  },
];

export const CORPORATE_PILLARS = [
  {
    number: '01',
    title: 'Research & Development',
    body: 'Investigating practical applications of artificial intelligence across software architecture, automation, and human-computer interfaces before bringing tools to public release.',
  },
  {
    number: '02',
    title: 'Collaboration & Integration',
    body: 'Designing platforms and gateways that connect AI models, messaging environments, and web applications into cohesive operational workflows.',
  },
  {
    number: '03',
    title: 'Migration & Modernization',
    body: 'Supporting the transition from static, manual software systems toward adaptable, AI-assisted engineering processes and modern web infrastructure.',
  },
  {
    number: '04',
    title: 'Independent Engineering',
    body: 'Building and maintaining focused software products under clear technical ownership without unnecessary platform bloat or fabricated metrics.',
  },
];

export const BUILD_PROJECT_CATEGORIES = [
  'Website Development',
  'Mobile Application Development',
  'AI Integration',
  'AI Agent Development',
  'API & Infrastructure',
  'Custom Software',
  'Automation',
  'Other',
];

export const BUILD_SCOPES = [
  'Exploratory Concept / Consultation',
  'Prototype or MVP',
  'Production Web or App System',
  'Integration or Migration of Existing System',
  'Ongoing Engineering Support',
];

export const COMMUNITY_CATEGORIES = [
  'Suggest New Product',
  'Recommend Improvement',
  'Report Bug',
  'Feature Request',
  'Business Collaboration Idea',
  'Experimental Technology Proposal',
  'General Feedback',
];

export const CONTACT_DEPARTMENTS = [
  {
    key: 'general',
    label: 'General Inquiries',
    description: 'Corporate questions, press requests, and general communication with AIRCIMPco.',
  },
  {
    key: 'business',
    label: 'Business Collaboration',
    description: 'Partnerships, joint product initiatives, and organizational discussions.',
  },
  {
    key: 'development',
    label: 'Product Development',
    description: 'Custom engineering inquiries and technical scoping conversations.',
  },
  {
    key: 'support',
    label: 'Technical Support',
    description: 'Routing for issues affecting any published AIRCIMPco web application.',
  },
];
