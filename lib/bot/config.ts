/**
 * Spider Coordinator — the Club Coordinator as a Spider Agent.
 *
 * SINGLE SOURCE OF TRUTH for the agent's display name, greeting,
 * escalation contact, and approved answers. The widget answers ONLY from
 * FAQS below; anything else is captured as a message for the club team,
 * never invented. To update what the agent tells everyone, edit this
 * file and deploy — one change, every visitor hears the new answer.
 *
 * Knowledge distilled from the club's shared facts + decided hiring
 * facts (public-safe only — internal analysis never goes in here).
 *
 * Guardrails:
 * - Never promise roster spots, scholarships, discounts, placement, or
 *   special pricing.
 * - Pre-launch honesty: building-language only. Nothing here claims teams
 *   are running, a field or league is confirmed, or a date is set.
 * - Curriculum: general pillar description only, never session detail.
 * - No payments, no term agreements, no reply-time promises.
 * - Hiring: never hint at a hire/shortlist outcome; pay only as decided
 *   and already public on the careers page.
 */

export const BOT_NAME = 'Spider Coordinator'

export const GREETING =
  "Hi! I'm the Spider Coordinator — Spider Sports Club's coordinator agent. Ask me about programs, winter meet-and-play, fees, tryouts, or joining the team — or leave a message for the club team."

 /** Escalation contact for captured messages. Club address only — never a personal address. */
export const ESCALATION_EMAIL = 'info@spidersportsclub.com'

export const NO_MATCH_MESSAGE =
  "I don't have that yet — I only answer from the club's approved information, and I won't guess. Leave your name, contact, and question below and the club team will get back to you."

export type Faq = {
  id: string
  /** Short label shown on the quick-question buttons. */
  label: string
  /** Keywords used for matching (lowercase, matched as substrings). */
  keywords: string[]
  answer: string
}

export const FAQS: Faq[] = [
  {
    id: 'ages-divisions',
    label: 'What ages can join?',
    keywords: ['age', 'division', 'u12', 'u14', 'u16', 'boy', 'girl', 'old', 'edad'],
    answer:
      'Spider Sports Club has boys and girls divisions at U12, U14, and U16, with a maximum of 18 players per team and one dedicated coach per team.',
  },
  {
    id: 'winter',
    label: 'What is winter meet-and-play?',
    keywords: ['winter', 'indoor', 'meet and play', 'meet-and-play', 'invierno'],
    answer:
      'Winter 2026–27 is indoor meet-and-play: players meet and play while teams form — no tryouts and no formal training yet. Tell us you are in through the interest form at spidersportsclub.com/register, and we will announce the indoor league once the roster is set.',
  },
  {
    id: 'fees',
    label: 'How much does it cost?',
    keywords: ['cost', 'price', 'fee', 'pay', 'month', 'due', 'late', 'cuanto', 'cuesta', 'precio'],
    answer:
      'Fees are $150 per month per player, due between the 1st and the 5th, with a $50 late fee. Season agreements run 6–12 months. Season payment details will be confirmed before the season starts.',
  },
  {
    id: 'training',
    label: 'How often is training?',
    keywords: ['often', 'practice', 'session', 'week', 'game', 'schedule', 'when do'],
    answer:
      'Our outdoor program trains two 60-minute sessions a week, with games on weekends. For winter 2026–27 indoor, teams meet and play while the roster forms — no training sessions yet. Specific days and times are announced once teams form.',
  },
  {
    id: 'tryouts',
    label: 'When are tryouts?',
    keywords: ['tryout', 'trial', 'join the team'],
    answer:
      'No winter tryouts — winter indoor is meet and play. Tell us you are in through the interest form and we will let you know when the indoor league is announced. Outdoor tryouts are in May.',
  },
  {
    id: 'register',
    label: 'How do I register?',
    keywords: ['register', 'sign up', 'signup', 'enrol', 'enroll', 'join', 'interest form', 'registrar'],
    answer:
      'Start with the interest form at spidersportsclub.com/register — that is how winter indoor teams form. Full season registration opens once the season setup is complete, and we will contact everyone who signed up.',
  },
  {
    id: 'guarantee',
    label: 'Can you guarantee a roster spot?',
    keywords: ['guarantee', 'guaranteed', 'promise', 'certain'],
    answer:
      "No — I can't guarantee a place. For the outdoor season, roster spots are decided through tryouts and evaluation in May. For winter indoor, teams form through the interest form — leave your contact and we'll be in touch.",
  },
  {
    id: 'evaluation',
    label: 'How are players evaluated?',
    keywords: ['evaluat', 'score', '15-point', '15 point', 'pillar', 'keep', 'spot'],
    answer:
      'For the outdoor season, players are evaluated on a 15-point system across four pillars: Technical, Tactical, Physical, and Psychological. A score of 15 keeps a roster spot.',
  },
  {
    id: 'residency',
    label: 'Do players have to live in the city?',
    keywords: ['live', 'resident', 'school', 'non-resident', 'nonresident'],
    answer:
      'Roster priority goes to players who live or attend school in the team’s city. Up to 4–5 non-resident players can join an 18-player roster, and the winter 2026–27 indoor team is open-roster.',
  },
  {
    id: 'locations',
    label: 'Where do you train and play?',
    keywords: [
      'where',
      'location',
      'field',
      'city',
      'cities',
      'salt lake',
      'herriman',
      'riverton',
      'daybreak',
      'draper',
      'sandy',
      'midvale',
      'south jordan',
      'west jordan',
      'bluffdale',
      'donde',
    ],
    answer:
      'We serve Salt Lake City, Herriman, Riverton, Daybreak, West Jordan, Bluffdale, Draper, Sandy, Midvale, and South Jordan. The winter indoor league and venue are announced once the roster forms.',
  },
  {
    id: 'coaches',
    label: 'Who are the coaches?',
    keywords: ['who coaches', 'who are the coaches', 'coach names'],
    answer:
      'Each team has one dedicated coach. Our coaches are hired through screening, interviews, and a 30-day onboarding program. We are hiring our Club Director and coaches now — coach names are announced once they are hired.',
  },
  {
    id: 'careers',
    label: 'Are you hiring?',
    keywords: [
      'hiring',
      'job',
      'career',
      'apply',
      'work for',
      'position',
      'vacancy',
      'empleo',
      'trabajo',
    ],
    answer:
      'Yes — we are hiring a Club Director, Youth Soccer Coaches, and staff and intern roles (assistant coaches, goalkeeper coach, strength and conditioning, scouting, media, operations, sports secretary). Apply at spidersportsclub.com/careers: written questions, then a short video intro. A background check is required for every role.',
  },
  {
    id: 'coach-role',
    label: 'What does the coach role pay?',
    keywords: ['coach pay', 'coaching job', 'become a coach', 'coach salary', 'coach role', 'coaching role', 'coaches paid', 'coach paid', 'coaches make', 'coach make'],
    answer:
      'Youth Soccer Coach is a part-time 1099 role at $25–$30 per 60-minute session — two sessions a week plus weekend matches, coaching one U12, U14, or U16 team from the club curriculum. Apply at spidersportsclub.com/careers/coach/apply.',
  },
  {
    id: 'director-role',
    label: 'What is the Club Director role?',
    keywords: ['director', 'run the club', 'leadership role'],
    answer:
      'The Club Director runs the soccer side of Spider Sports Club: finding coaches, filling teams in Salt Lake County, and owning parent communication and the program end to end. It is part-time W-2, $12,200 a year with one team up to $30,200 with six. Apply at spidersportsclub.com/careers/director/apply.',
  },
  {
    id: 'intern-volunteer',
    label: 'Can I volunteer or intern?',
    keywords: ['volunteer', 'intern', 'help out', 'voluntario'],
    answer:
      'Yes — our staff and intern roles are unpaid volunteer positions with structured training, and academic credit where your school grants it: assistant coaches, goalkeeper coach, strength and conditioning, scouting, media, operations, and sports secretary. See spidersportsclub.com/careers.',
  },
  {
    id: 'difference',
    label: 'What makes SSC different?',
    keywords: ['different', 'special', 'unique', 'why', 'philosophy', 'character', 'curriculum', 'pillar'],
    answer:
      'We train the whole player — technique, brain, body, and mind. One pillar a week: Technical, Tactical, Physical, Psychological. Two sessions a week, both on that week’s pillar. And we coach character first: Family, Teamwork, Ambition, Respect, Effort, Humility.',
  },
  {
    id: 'scholarships',
    label: 'Scholarships or discounts?',
    keywords: ['scholarship', 'discount', 'financial aid', 'free', 'cheaper'],
    answer: 'No scholarships or discounts to announce right now.',
  },
  {
    id: 'sponsor',
    label: 'Can my business sponsor the club?',
    keywords: ['sponsor', 'sponsorship', 'advertise', 'business partner', 'patrocin'],
    answer:
      'We welcome local sponsors — thank you for thinking of us. Leave your name, contact, and a line about your business below, or email info@spidersportsclub.com, and the club team will follow up with sponsorship options.',
  },
  {
    id: 'drill-pack',
    label: 'What is the Drill Pack?',
    keywords: ['drill', 'drill pack', 'training pack', 'ebook'],
    answer:
      'The Youth Soccer Drill Pack is our training resource for coaches and parents: 48 drills plus 12 complete 90-minute sessions for U12–U16. It is $14 at spidersportsclub.com/drills, with a free sample to download first.',
  },
  {
    id: 'spanish',
    label: '¿Hablan español?',
    keywords: ['espanol', 'español', 'spanish', 'hablan'],
    answer:
      'Sí — escríbenos a info@spidersportsclub.com o deja tu mensaje aquí y te respondemos en español. Yes — email us or leave a message here and we will reply in Spanish.',
  },
  {
    id: 'talk-to-person',
    label: 'Can I talk to a person?',
    keywords: ['person', 'human', 'someone', 'contact', 'call', 'email', 'talk', 'message', 'phone'],
    answer:
      'Yes. Leave your name, contact, and question here and the club team will get back to you. You can also email info@spidersportsclub.com.',
  },
]

/** Quick-question buttons shown under the greeting (most common topics). */
export const QUICK_QUESTIONS: Faq[] = FAQS.filter((faq) =>
  [
    'ages-divisions',
    'winter',
    'fees',
    'register',
    'careers',
    'talk-to-person',
  ].includes(faq.id),
)
