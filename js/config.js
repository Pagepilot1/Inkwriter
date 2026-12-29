/* ==========================================================================
   InkWriters, Centralized Site Configuration
   --------------------------------------------------------------------------
   Everything brand-related lives here. Update this single file to change
   the brand name, contact details, social links, navigation and services
   across the entire website. The header and footer are rendered from this
   data at runtime, so edits here propagate everywhere automatically.
   ========================================================================== */

window.INKWRITERS = {
  /* ---- Brand ----------------------------------------------------------- */
  brand: {
    name: "InkWriters",
    wordmark: "InkWriters",
    tagline: "Book marketing, author growth & creative strategy",
    // Short descriptor used in the footer and meta
    descriptor:
      "A book marketing and author growth agency. We help authors understand why readers buy, uncover market opportunities and build marketing systems that turn attention into book sales.",
  },

  /* ---- Contact (replace with your real details) ------------------------ */
  contact: {
    email: "info@inkwriters.co",
    phone: "+1 (319) 535-5796",
    // Timezone / availability note shown on the contact page
    availability:
      "We reply to every enquiry within two business days. Book Growth Assessments are reviewed personally, no autoresponder-only replies.",
    // Optional physical presence (leave fields empty to hide the row)
    location: {
      label: "Working worldwide",
      city: "",
    },
  },

  /* ---- Social profiles (shown as icons in the footer) ------------------ */
  social: [
    { label: "LinkedIn", url: "https://www.linkedin.com/company/inkwritersresources/" },
    { label: "X", url: "https://x.com/inkwriter_s" },
  ],

  /* ---- Primary navigation (nested items render as dropdowns) ----------- */
  nav: [
    {
      label: "Publishing Services",
      items: [
        { label: "Manuscript Evaluation", url: "services.html#manuscript-evaluation" },
        { label: "Book Editing", url: "services.html#editing" },
        { label: "Book Cover Design", url: "services.html#cover-design" },
        { label: "Interior Formatting", url: "services.html#formatting" },
        { label: "Back Cover Text", url: "services.html#back-cover" },
        { label: "Ghostwriting", url: "services.html#ghostwriting" },
        { label: "Kindle Direct Publishing", url: "services.html#kdp" },
      ],
    },
    {
      label: "Marketing Services",
      items: [
        { label: "The Reverse-Market Method", url: "services.html#reverse-engineering" },
        { label: "Author Market Intelligence", url: "services.html#market-intelligence" },
        { label: "Book Creative Strategy", url: "services.html#creative-strategy" },
        { label: "Sales Page Optimization", url: "services.html#sales-page" },
        { label: "Author Website Development", url: "services.html#author-website" },
        { label: "Launch & Reader Acquisition", url: "services.html#launch-acquisition" },
        { label: "Reader Retention Systems", url: "services.html#retention" },
        { label: "Book Reviews Service", url: "services.html#reviews" },
        { label: "Optimized Amazon Listing", url: "services.html#amazon-listing" },
        { label: "Video Book Trailers", url: "services.html#trailers" },
      ],
    },
    {
      label: "Who We Help",
      items: [
        { label: "First-time authors", url: "for-authors.html#first-time" },
        { label: "Self-published authors", url: "for-authors.html#self-published" },
        { label: "Fiction & nonfiction", url: "for-authors.html#fiction" },
        { label: "Business authors", url: "for-authors.html#business" },
        { label: "Children's book authors", url: "for-authors.html#childrens" },
        { label: "ESL authors", url: "for-authors.html#esl" },
        { label: "Spiritual book authors", url: "for-authors.html#spiritual" },
        { label: "Multi-book authors", url: "for-authors.html#multi-book" },
        { label: "Preparing a release", url: "for-authors.html#new-release" },
        { label: "Independent publishers", url: "for-authors.html#publishers" },
      ],
    },
    { label: "Pricing", url: "pricing.html" },
    { label: "Author Tools", url: "author-resources.html" },
    {
      label: "Resources",
      items: [
        { label: "About InkWriters", url: "about.html" },
        { label: "Our Process", url: "process.html" },
        { label: "Case Studies", url: "case-studies.html" },
        { label: "Insights", url: "insights.html" },
        { label: "Blog", url: "blog.html" },
        { label: "Author Questions", url: "insights/book-marketing-questions.html" },
        { label: "FAQ", url: "index.html#faq" },
      ],
    },
  ],
  primaryCta: { label: "Get Your Book Growth Assessment", url: "contact.html" },

  /* ---- Trust / credibility --------------------------------------------- */
  trustLine:
    "Helping independent authors get discovered, sell more books and build a readership that grows.",
  // Media outlets that have featured our work
  media: ["ABC News", "Bloomberg", "Inc. Magazine", "USA Today", "The Wall Street Journal", "Yahoo!"],
  // Platforms we help authors sell on (rendered as a wordmark strip)
  platforms: ["Amazon", "Apple Books", "Barnes & Noble", "Kobo", "Google Play Books", "IngramSpark"],
  // Real track-record numbers
  stats: [
    { value: "3", label: "years in operation" },
    { value: "5+", label: "years of founder experience" },
    { value: "1:1", label: "personalized growth plan for every author" },
  ],
  // Founder / leader
  founder: {
    name: "Israel Oni",
    title: "Founder and Publishing Intelligence Strategist",
    quote: "", // TODO(Oni): add a short quote in your own words, if you want one shown
    photo: "assets/israel-oni.jpg",
  },

  /* ---- Footer link groups ---------------------------------------------- */
  footer: {
    explore: [
      { label: "About InkWriters", url: "about.html" },
      { label: "Services", url: "services.html" },
      { label: "Book Marketing Agency", url: "book-marketing-agency.html" },
      { label: "Amazon Book Marketing", url: "amazon-book-marketing.html" },
      { label: "Book Promotion Services", url: "book-promotion-services.html" },
      { label: "Book Launch Marketing", url: "book-launch-marketing.html" },
      { label: "Self-Published Authors", url: "book-marketing-for-self-published-authors.html" },
      { label: "Author Marketing", url: "author-marketing.html" },
      { label: "Amazon KDP Publishing", url: "amazon-kdp-marketing.html" },
      { label: "Book Trailer Services", url: "book-trailer-services.html" },
      { label: "Pricing", url: "pricing.html" },
      { label: "Author Tools", url: "author-resources.html" },
      { label: "Our Process", url: "process.html" },
      { label: "For Authors", url: "for-authors.html" },
      { label: "Case Studies", url: "case-studies.html" },
      { label: "Insights", url: "insights.html" },
    ],
    services: [
      { label: "Manuscript Evaluation", url: "services.html#manuscript-evaluation" },
      { label: "Book Editing", url: "services.html#editing" },
      { label: "Book Cover Design", url: "services.html#cover-design" },
      { label: "Interior Formatting", url: "services.html#formatting" },
      { label: "Ghostwriting", url: "services.html#ghostwriting" },
      { label: "Kindle Direct Publishing", url: "services.html#kdp" },
      { label: "The Reverse-Market Method", url: "services.html#reverse-engineering" },
      { label: "Author Market Intelligence", url: "services.html#market-intelligence" },
      { label: "Book Creative Strategy", url: "services.html#creative-strategy" },
      { label: "Sales Page Optimization", url: "services.html#sales-page" },
      { label: "Author Website Development", url: "services.html#author-website" },
      { label: "Book Reviews Service", url: "services.html#reviews" },
      { label: "Video Book Trailers", url: "services.html#trailers" },
    ],
  },

  /* ---- Meta defaults (used by pages that don't override) --------------- */
  meta: {
    titleSuffix: "InkWriters",
    description:
      "InkWriters is a book marketing and author growth agency. We use reader research, market intelligence, reverse engineering and creative strategy to turn attention into book sales.",
    ogImage: "", // optional absolute URL to a share image
    twitterHandle: "@inkwriter_s",
  },

  /* ---- Anti-scam notice (shown on every page load) --------------------- */
  scamNotice: {
    enabled: true,
    heading: "Scam alert",
    text:
      "The only email domain used by InkWriters is @inkwriters.co. We will never contact you from any other address, or ask for payment or personal details outside official channels. If you receive a message claiming to be us from another domain, it is not us.",
  },

  /* ---- Testimonials (real client reviews, carried over from our publishing record) */
  testimonials: [
    {
      quote: "It's been two weeks and I've already sold over 1,500 copies, with a 5-star rating on Amazon and over 60 reviews. I recommend them heavily.",
      name: "Jaime Rogozinski",
      role: "Author, WallStreetBets",
    },
    {
      quote: "They were patient, understanding and walked me through every step, even helping me navigate the Amazon process. I'm forever grateful.",
      name: "William Diebold",
      role: "Author, Hell is So Green",
    },
    {
      quote: "As a novice author I needed help getting my book from manuscript to print. They were there at every step, and I bought the full package.",
      name: "John Wood",
      role: "Author, As the Prop Turns",
    },
    {
      quote: "I've now published two novels with them, from editing through interior and cover design to publishing. My cover design was perfect.",
      name: "Daphne Ashling Purpus",
      role: "Author, Dragon Sanctuary",
    },
    {
      quote: "They nailed my cover design on the first try. When I had concerns they were responsive and made communication smooth and easy.",
      name: "Adrienne Youdim",
      role: "Author, Hungry for More",
    },
    {
      quote: "World-class editing. My editor's comments taught me finer points of grammar and style. I'm a better writer as a result.",
      name: "Mary Kay Kindhauser",
      role: "Author, People Who Like Cats",
    },
    {
      quote: "I felt I had a true partner by my side. The copy editing was impressive and the cover design exceeded my expectations.",
      name: "Dagny Mofid",
      role: "Author, Baba's Wisdom",
    },
    {
      quote: "Well-informed, professional and patient. They answered all my frequently panicked emails, often in a matter of minutes.",
      name: "Greg Redlin",
      role: "Author, White Hawk",
    },
    {
      quote: "So pleased with the editing, interior layout and cover design. I loved their work enough to book them for my next book.",
      name: "Britney Davis",
      role: "Author, EMALD",
    },
    {
      quote: "Thrilled with the marketing and editing services. Thoughtful, consistent editing that enhanced my writing, plus excellent customer service.",
      name: "Robert McMackin",
      role: "Author",
    },
  ],

  /* ---- Primary CTAs reused across the site ----------------------------- */
  ctas: {
    assessment: { label: "Get Your Book Growth Assessment", url: "contact.html" },
    approach: { label: "Explore Our Approach", url: "process.html" },
    reverseEngineering: { label: "Explore Our Reverse Engineering Process", url: "services.html#reverse-engineering" },
    services: { label: "See All Services", url: "services.html" },
    forAuthors: { label: "Find Your Author Path", url: "for-authors.html" },
    insights: { label: "Browse Insights", url: "insights.html" },
    contact: { label: "Discuss Your Book Marketing Goals", url: "contact.html" },
  },
};
