import type {
  AnalysisSessionRecord,
  SampleDataset,
} from '../types/feedback.ts';

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'mobile-banking',
    title: 'Mobile Banking App Reviews',
    category: 'FinTech · App Store',
    description:
      '10 user reviews covering biometric login, transfers, card freezes, and customer support.',
    responses: [
      'Biometric login and instant peer transfers work effortlessly every morning.',
      'The app crashed twice while trying to upload a check photo in low light.',
      'Card freeze toggle is easy to find and gave me peace of mind when traveling.',
      'Support chat disconnected after 12 minutes in queue with no transcript saved.',
      'Monthly spending breakdown categories are mostly accurate, though subscriptions get mislabeled.',
      'Face ID stops working after every iOS minor update and forces a full password reset.',
      'Dark mode looks clean and transaction notifications arrive within two seconds.',
      'Wire transfer fee schedule is buried three menus deep before confirmation.',
      'Push alerts work reliably, though I wish we could mute weekend promotional tips.',
      'Exporting PDF statements for my accountant is fast and cleanly formatted.',
    ],
  },
  {
    id: 'ecommerce-checkout',
    title: 'E-Commerce Checkout & Delivery Survey',
    category: 'Retail · Post-Purchase',
    description:
      '10 customer responses from a post-order checkout and shipping experience survey.',
    responses: [
      'One-click Apple Pay checkout took under ten seconds from cart to confirmation.',
      'Promo code field cleared my entire shipping address when I entered an expired code.',
      'Delivery arrived a day early and tracking SMS updates were accurate.',
      'International customs duties were only calculated on the final payment step.',
      'Return label portal worked smoothly without needing to call support.',
      'Guest checkout forced me to verify an email code that arrived seven minutes late.',
      'Order confirmation email lists item SKUs cleanly and includes a direct tracking link.',
      'Size guide measurements vary between product pages and caused an exchange.',
      'Saved payment methods load quickly on desktop, though mobile scrolling feels laggy.',
      'Packaging was recyclable and nothing arrived damaged.',
    ],
  },
  {
    id: 'developer-api',
    title: 'Developer Platform & API Docs Feedback',
    category: 'DevTools · SDK Users',
    description:
      '10 engineering team responses evaluating SDK ergonomics, webhooks, and docs.',
    responses: [
      'TypeScript SDK autocomplete and webhook signature verification saved us two days of boilerplate.',
      'Rate limit headers return Retry-After inconsistently on 429 responses.',
      'Quickstart guide got our staging environment running in fifteen minutes.',
      'Webhook retry logs in the dashboard truncate JSON payloads over 2KB.',
      'API error messages clearly pinpoint missing request fields.',
      'Pagination cursor docs lack a complete Node.js streaming example.',
      'Local CLI tunnel made testing webhook events straightforward.',
      'Sandbox keys occasionally take up to five minutes to propagate across regions.',
      'Latency stays consistently under 90ms for read endpoints.',
      'Changelog RSS feed is helpful for tracking deprecations.',
    ],
  },
];

export function createInitialDemoSession(): AnalysisSessionRecord {
  const rawResponses = [
    'Team workspace setup took less than five minutes and invited everyone cleanly.',
    'Executive sentiment charts load fast and make weekly reviews much clearer.',
    'SSO troubleshooting from support resolved our Okta mapping within an hour.',
    'One-click PDF export saves our product ops lead twenty minutes every Friday.',
    'Keyboard navigation across the dashboard tables works smoothly.',
    'CSV import silently dropped 40 rows when a comment contained a trailing newline.',
    'Upgrade modal does not explain per-seat overage pricing clearly before checkout.',
    'Mobile table view clips the rightmost sentiment column on smaller phone screens.',
    'Search across archived feedback batches takes over four seconds on large workspaces.',
    'Role-change triggers duplicate notification emails to workspace admins.',
    'Webhook payloads include full timestamps, though timezone formatting varies by view.',
    'Workspace permissions cover standard roles; custom read-only presets would be nice.',
  ];

  return {
    id: 'sample-saas-onboarding',
    title: 'B2B SaaS Onboarding & Workspace Survey',
    sourceType: 'sample',
    totalResponses: 12,
    positiveCount: 5,
    negativeCount: 5,
    neutralCount: 2,
    overallSentiment: 'Mixed',
    rawResponses,
    createdAt: '2026-12-09T14:30:00.000Z',
    persistedInDb: false,
    analysisResult: {
      executiveSummary:
        'Across 12 customer responses for the B2B SaaS onboarding survey, users praise rapid team setup, fast executive charts, responsive SSO support, and time-saving PDF exports. Critical friction centers on silent CSV import row drops, confusing upgrade seat-limit pricing, mobile table column clipping, sluggish archive search, and duplicate role-change notification emails.',
      keyObservations: [
        '42% of responses are positive, highlighting onboarding speed, reporting clarity, and SSO support.',
        '42% of responses report functional friction, led by silent data loss during CSV imports and mobile table clipping.',
        'UI responsiveness earns mixed marks: executive charts load fast while archive search lags on larger datasets.',
        'Pricing transparency and notification hygiene represent high-leverage quick fixes before account expansion.',
      ],
      positiveFeedback: [
        {
          quote:
            'Team workspace setup took less than five minutes and invited everyone cleanly.',
          reason: 'Low-friction team provisioning drives immediate time-to-value.',
          topic: 'Onboarding & Setup',
        },
        {
          quote:
            'Executive sentiment charts load fast and make weekly reviews much clearer.',
          reason: 'Reporting speed directly supports weekly stakeholder workflows.',
          topic: 'UI Responsiveness & Performance',
        },
        {
          quote:
            'SSO troubleshooting from support resolved our Okta mapping within an hour.',
          reason: 'Responsive enterprise onboarding support unblocks rollout.',
          topic: 'Support & Integrations',
        },
        {
          quote:
            'One-click PDF export saves our product ops lead twenty minutes every Friday.',
          reason: 'Built-in reporting eliminates manual slide compilation.',
          topic: 'Data Import & Exports',
        },
      ],
      negativeFeedback: [
        {
          quote:
            'CSV import silently dropped 40 rows when a comment contained a trailing newline.',
          reason:
            'Silent row drops erode customer trust in analytics completeness.',
          topic: 'Data Import & Exports',
          severity: 'high',
        },
        {
          quote:
            'Upgrade modal does not explain per-seat overage pricing clearly before checkout.',
          reason: 'Unclear seat pricing creates checkout hesitation and billing tickets.',
          topic: 'Pricing & Billing UX',
          severity: 'high',
        },
        {
          quote:
            'Mobile table view clips the rightmost sentiment column on smaller phone screens.',
          reason: 'Horizontal clipping blocks mobile users from reading sentiment labels.',
          topic: 'UI Responsiveness & Performance',
          severity: 'medium',
        },
        {
          quote:
            'Search across archived feedback batches takes over four seconds on large workspaces.',
          reason: 'Slow query latency degrades historical analysis workflows.',
          topic: 'UI Responsiveness & Performance',
          severity: 'medium',
        },
      ],
      neutralFeedback: [
        {
          quote:
            'Webhook payloads include full timestamps, though timezone formatting varies by view.',
          reason: 'Informational consistency note without blocking core usage.',
          topic: 'Support & Integrations',
        },
        {
          quote:
            'Workspace permissions cover standard roles; custom read-only presets would be nice.',
          reason: 'Current roles meet baseline needs with a minor feature request.',
          topic: 'Onboarding & Setup',
        },
      ],
      sentimentClassification: {
        overall: 'Mixed',
        totalResponses: 12,
        positiveCount: 5,
        negativeCount: 5,
        neutralCount: 2,
        positivePercent: 42,
        negativePercent: 42,
        neutralPercent: 16,
      },
      commonThemes: [
        {
          theme: 'Onboarding & Setup',
          count: 3,
          sentiment: 'positive',
          summary:
            'Fast initial workspace setup and team invitations, with minor requests for custom read-only presets.',
        },
        {
          theme: 'UI Responsiveness & Performance',
          count: 3,
          sentiment: 'mixed',
          summary:
            'Executive charts load quickly, but mobile tables clip columns and archive search lags.',
        },
        {
          theme: 'Support & Integrations',
          count: 3,
          sentiment: 'mixed',
          summary:
            'Okta SSO support is fast, while role-change emails duplicate and webhook timezones vary.',
        },
        {
          theme: 'Data Import & Exports',
          count: 2,
          sentiment: 'mixed',
          summary:
            'PDF exports save weekly prep time, whereas multiline CSV imports risk silent row drops.',
        },
        {
          theme: 'Pricing & Billing UX',
          count: 1,
          sentiment: 'negative',
          summary:
            'Upgrade modal omits clear per-seat overage pricing explanations before payment.',
        },
      ],
      frequentKeywords: [
        { keyword: 'workspace', count: 3, sentiment: 'mixed' },
        { keyword: 'CSV import', count: 1, sentiment: 'negative' },
        { keyword: 'PDF export', count: 1, sentiment: 'positive' },
        { keyword: 'SSO / Okta', count: 1, sentiment: 'positive' },
        { keyword: 'per-seat pricing', count: 1, sentiment: 'negative' },
        { keyword: 'archive search', count: 1, sentiment: 'negative' },
      ],
      majorProblems: [
        {
          problem:
            'CSV parser silently drops rows with trailing newlines inside quoted comments.',
          frequency: 1,
          impact: 'High',
          affectedArea: 'Data Import & Exports',
        },
        {
          problem:
            'Upgrade checkout modal lacks transparent per-seat overage pricing breakdown.',
          frequency: 1,
          impact: 'High',
          affectedArea: 'Pricing & Billing UX',
        },
        {
          problem:
            'Mobile table layout clips sentiment columns and archive search exceeds 4 seconds.',
          frequency: 2,
          impact: 'Medium',
          affectedArea: 'UI Responsiveness & Performance',
        },
      ],
      actionableRecommendations: [
        {
          title: 'Harden RFC-4180 CSV parser & surface row-level validation warnings',
          description:
            'Support multiline quoted strings in CSV imports and display an exact count of parsed vs. skipped rows before running analysis.',
          priority: 'High',
          expectedImpact: 'Eliminates silent data loss and restores import reliability.',
          targetArea: 'Data Import & Exports',
        },
        {
          title: 'Add itemized seat-overage preview inside the upgrade modal',
          description:
            'Display projected monthly total, included seats, and per-seat overage rate prior to payment confirmation.',
          priority: 'High',
          expectedImpact: 'Reduces upgrade abandonment and billing support inquiries.',
          targetArea: 'Pricing & Billing UX',
        },
        {
          title: 'Index archived feedback queries and add responsive table scrolling',
          description:
            'Add a PostgreSQL GIN/trigram index on archived feedback text and wrap narrow mobile tables with card stacking or sticky columns.',
          priority: 'Medium',
          expectedImpact: 'Cuts archive search latency under 500ms and fixes mobile readability.',
          targetArea: 'UI Responsiveness & Performance',
        },
        {
          title: 'Deduplicate role-change email triggers and standardize UTC timestamps',
          description:
            'Idempotency-key role update notifications and normalize webhook/UI timestamp formatting to ISO-8601 + local timezone label.',
          priority: 'Low',
          expectedImpact: 'Reduces admin notification noise.',
          targetArea: 'Support & Integrations',
        },
      ],
      classifiedResponses: [
        {
          index: 0,
          text: rawResponses[0],
          sentiment: 'positive',
          topics: ['Onboarding & Setup'],
        },
        {
          index: 1,
          text: rawResponses[1],
          sentiment: 'positive',
          topics: ['UI Responsiveness & Performance'],
        },
        {
          index: 2,
          text: rawResponses[2],
          sentiment: 'positive',
          topics: ['Support & Integrations'],
        },
        {
          index: 3,
          text: rawResponses[3],
          sentiment: 'positive',
          topics: ['Data Import & Exports'],
        },
        {
          index: 4,
          text: rawResponses[4],
          sentiment: 'positive',
          topics: ['Onboarding & Setup'],
        },
        {
          index: 5,
          text: rawResponses[5],
          sentiment: 'negative',
          topics: ['Data Import & Exports'],
        },
        {
          index: 6,
          text: rawResponses[6],
          sentiment: 'negative',
          topics: ['Pricing & Billing UX'],
        },
        {
          index: 7,
          text: rawResponses[7],
          sentiment: 'negative',
          topics: ['UI Responsiveness & Performance'],
        },
        {
          index: 8,
          text: rawResponses[8],
          sentiment: 'negative',
          topics: ['UI Responsiveness & Performance'],
        },
        {
          index: 9,
          text: rawResponses[9],
          sentiment: 'negative',
          topics: ['Support & Integrations'],
        },
        {
          index: 10,
          text: rawResponses[10],
          sentiment: 'neutral',
          topics: ['Support & Integrations'],
        },
        {
          index: 11,
          text: rawResponses[11],
          sentiment: 'neutral',
          topics: ['Onboarding & Setup'],
        },
      ],
    },
  };
}
