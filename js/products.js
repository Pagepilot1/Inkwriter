/* ==========================================================================
   InkWriters — Author Marketing Tools & Resources · Product Catalog
   --------------------------------------------------------------------------
   Centralized data for the digital products storefront. The storefront page
   and product detail pages are rendered from this single source of truth.

   STATUS: all products are "coming-soon" because the actual downloadable
   files (workbooks, spreadsheets, templates) have not yet been produced.
   Checkout is disabled until each product's files are complete and the
   delivery workflow is live. Set a product's `status` to "published" only
   after its real files exist and delivery is configured.
   ========================================================================== */

window.INKWRITERS_PRODUCTS = [
  {
    id: "authorkeyword-intelligence-kit",
    slug: "authorkeyword-intelligence-kit",
    name: "AuthorKeyword Intelligence Kit",
    category: "Keyword Research & Amazon Optimization",
    categoryShort: "Keyword Research",
    price: 399,
    headline: "Research Better Book Keywords. Build Smarter Amazon Metadata.",
    short:
      "A professional keyword planning and book positioning resource for authors who want a structured approach to Amazon keyword research, metadata development, and competing-title analysis.",
    whatItIs:
      "The AuthorKeyword Intelligence Kit is a self-guided keyword research and metadata planning system. It gives you a repeatable, transparent method for researching the terms readers actually search for, scoring them by relevance, and turning that research into a structured Amazon metadata plan for your book's title, subtitle, and backend keywords.",
    contents: [
      "Book keyword research workbook",
      "Keyword relevance scoring spreadsheet",
      "Reader search-intent classification sheet",
      "Long-tail keyword planning template",
      "Amazon metadata planning workbook",
      "Comparable-book keyword analysis sheet",
      "Keyword prioritization matrix",
      "Keyword research instruction manual",
      "Book listing optimization checklist",
      "Keyword testing and review tracker",
    ],
    howItWorks:
      "Follow the instruction manual to gather candidate keywords from your own research and public sources. Enter them into the scoring spreadsheet to rank relevance, intent, and opportunity using the documented criteria. Use the metadata workbook to structure your title, subtitle, and backend keywords, then track how those choices perform over time with the testing tracker.",
    whatYouReceive:
      "Ten structured digital resources: 1 PDF workbook, 7 spreadsheet/sheet templates, 1 PDF manual, and 1 PDF checklist. Delivered as editable XLSX spreadsheets and PDF documents.",
    whoFor:
      "Self-published and independent authors preparing a new book or refreshing an existing listing, who want to do their own keyword research with a clear, honest methodology.",
    techRequirements:
      "A spreadsheet application (Microsoft Excel, Google Sheets, or LibreOffice) and a PDF reader. No specialized or paid software is required for the spreadsheet and PDF resources.",
    notIncluded:
      "This kit does not include live Amazon search-volume data, automated keyword rankings, proprietary keyword databases, or an API connection to Amazon. It does not include done-for-you keyword research or managed marketing services.",
    license:
      "A single-user, lifetime license. You may use the templates for your own books, including multiple titles you own. You may not resell, redistribute, or share the original files.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy. Please review the refund policy before purchase.",
    formats: ["XLSX", "PDF"],
    cta: "Get Keyword Intelligence Kit — $399",
    featured: true,
    status: "published",
    faq: [
      { q: "Does this include live Amazon keyword data?", a: "No. The kit helps you organize and score your own keyword research. It does not connect to Amazon or supply live search volumes." },
      { q: "Do I need paid software?", a: "No. The spreadsheets work in Excel, Google Sheets, or LibreOffice, and the PDFs open in any PDF reader." },
      { q: "Can I use this for multiple books?", a: "Yes. Your license covers your own books, including multiple titles." },
    ],
    related: ["booklisting-conversion-toolkit", "bookmarket-reverse-engineering-lab"],
  },

  {
    id: "booklisting-conversion-toolkit",
    slug: "booklisting-conversion-toolkit",
    name: "BookListing Conversion Toolkit",
    category: "Amazon Listing Optimization",
    categoryShort: "Listing Optimization",
    price: 349,
    headline: "Turn Your Book Listing Into a Clearer, More Persuasive Reader Experience.",
    short:
      "A structured collection of book listing evaluation tools, reader messaging frameworks, and optimization worksheets designed to help authors improve the presentation of their books.",
    whatItIs:
      "The BookListing Conversion Toolkit helps you audit your book's Amazon listing and rebuild it around clear reader messaging. It provides evaluation worksheets, messaging frameworks, and prioritization tools so you can identify exactly what to improve and in what order.",
    contents: [
      "Amazon book listing evaluation workbook",
      "Book description development templates",
      "Reader benefit mapping worksheet",
      "Book positioning checklist",
      "Book metadata review template",
      "Listing improvement prioritization matrix",
      "Title and subtitle evaluation framework",
      "Book differentiation workbook",
      "Product page consistency checklist",
      "Before-and-after evaluation tracker",
    ],
    howItWorks:
      "Start with the evaluation workbook to score your current listing. Use the benefit-mapping and description templates to rewrite your copy around reader outcomes. The prioritization matrix then tells you which improvements matter most, and the before-and-after tracker lets you measure the change.",
    whatYouReceive:
      "Ten structured digital resources delivered as XLSX spreadsheets, PDF workbooks, and DOCX document templates.",
    whoFor:
      "Authors who feel their book is visible but isn't converting, or who are preparing to publish and want their listing built correctly from the start.",
    techRequirements:
      "A spreadsheet application (Excel, Google Sheets, or LibreOffice), a PDF reader, and a word processor (Microsoft Word, Google Docs, or Pages) for the DOCX templates.",
    notIncluded:
      "This toolkit does not guarantee improved conversion rates or purchases. It does not include direct listing edits, managed optimization services, or access to Amazon's private data.",
    license:
      "Single-user, lifetime license for your own books. No resale or redistribution of the original files.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["XLSX", "PDF", "DOCX"],
    cta: "Get Listing Toolkit — $349",
    featured: false,
    status: "published",
    faq: [
      { q: "Will this raise my conversion rate?", a: "It gives you a structured way to improve your listing's clarity and persuasion. Actual results depend on your book, market, and implementation." },
      { q: "Does this edit my listing for me?", a: "No. It provides the frameworks and templates for you to do the work yourself." },
    ],
    related: ["authorkeyword-intelligence-kit", "a-plus-author-content-studio"],
  },

  {
    id: "a-plus-author-content-studio",
    slug: "a-plus-author-content-studio",
    name: "A+ Author Content Studio",
    category: "A+ Content & Book Presentation",
    categoryShort: "A+ Content",
    price: 499,
    headline: "Create a More Professional Amazon Book Presentation.",
    short:
      "An editable creative resource library designed to help eligible authors prepare Amazon A+ Content concepts, visual modules, author messaging, and professional book presentation assets.",
    whatItIs:
      "The A+ Author Content Studio is a library of editable layouts and planning resources for building a professional Amazon book presentation. It helps you plan A+ Content modules, structure reader-focused messaging, and keep your visuals consistent.",
    contents: [
      "Editable A+ Content design layouts",
      "Book benefit modules",
      "Author credibility layouts",
      "Reader problem and solution modules",
      "Book feature presentation layouts",
      "Messaging worksheets",
      "Content planning templates",
      "Module design checklist",
      "Visual brand consistency guide",
      "A+ Content preparation manual",
    ],
    howItWorks:
      "Plan your modules with the content templates and messaging worksheets, then assemble them using the editable design layouts. The preparation manual walks you through Amazon's current A+ Content requirements so your finished modules comply with platform policies.",
    whatYouReceive:
      "Ten resources: editable design templates, PNG assets, and PDF documentation. Templates are built for legal, editable use in a supported design platform.",
    whoFor:
      "Eligible authors and publishers who want to create their own professional A+ Content without hiring a designer.",
    techRequirements:
      "A design application that supports editable templates (for example, Canva Pro or Adobe Express). A separate design-platform subscription may be required and is not included.",
    notIncluded:
      "This product does not include a personal designer, done-for-you submission, or Amazon account management. It does not charge for, or provide, access to Amazon's standard eligible KDP A+ Content feature. It does not imply Amazon endorsement.",
    license:
      "Single-user license for editable personal use. Templates may be customized for your own books but may not be resold or redistributed as templates.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["Editable templates", "PNG", "PDF"],
    cta: "Get A+ Content Studio — $499",
    featured: false,
    status: "published",
    faq: [
      { q: "Do I need a design tool?", a: "Yes, the editable templates require a supported design platform such as Canva Pro or Adobe Express, which is a separate subscription." },
      { q: "Does this submit A+ Content to Amazon for me?", a: "No. It gives you the resources to prepare compliant modules yourself." },
    ],
    related: ["booklisting-conversion-toolkit", "authorpromo-creative-vault"],
  },

  {
    id: "bookmarket-reverse-engineering-lab",
    slug: "bookmarket-reverse-engineering-lab",
    name: "BookMarket Reverse-Engineering Lab",
    category: "Publishing Market Intelligence",
    categoryShort: "Market Intelligence",
    price: 599,
    headline: "Understand How Comparable Books Position Themselves. Find Opportunities for Yours.",
    short:
      "A structured competitive research resource that helps authors analyze comparable titles, evaluate market positioning, and organize evidence-based book marketing decisions.",
    whatItIs:
      "The BookMarket Reverse-Engineering Lab is a competitive research system based on InkWriters' Reverse-Market Method. It gives you structured tools to study comparable books using public information, map how they position themselves, and identify the openings your book can own.",
    contents: [
      "Comparable-book research workbook",
      "Competitor positioning matrix",
      "Public review theme analysis template",
      "Book presentation comparison sheet",
      "Pricing comparison worksheet",
      "Audience positioning map",
      "Promotional channel research workbook",
      "Market opportunity scoring matrix",
      "Competitive differentiation guide",
      "Reverse-engineering research manual",
      "Strategy hypothesis tracker",
      "Competitive research report template",
    ],
    howItWorks:
      "Using only public information, you gather comparable titles and record their positioning, presentation, pricing, and reader feedback. The scoring matrix helps you identify gaps, and the hypothesis tracker turns your findings into testable marketing ideas. The research manual documents the full method.",
    whatYouReceive:
      "Twelve structured digital resources delivered as XLSX spreadsheets, PDF workbooks, and editable documents.",
    whoFor:
      "Authors and publishing professionals who want to make positioning and marketing decisions based on evidence rather than guesswork.",
    techRequirements:
      "A spreadsheet application and a PDF reader. No specialized software required.",
    notIncluded:
      "This lab does not include unauthorized scraped datasets, competitors' private sales or conversion data, advertising revenue, or any copied copyrighted promotional material. It does not include done-for-you competitive research services.",
    license:
      "Single-user, lifetime license for your own research and books. No resale or redistribution of the original files.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["XLSX", "PDF"],
    cta: "Get Market Intelligence Lab — $599",
    featured: true,
    status: "published",
    faq: [
      { q: "Is this the same as InkWriters' done-for-you research service?", a: "No. This is a self-guided toolkit. Custom research is a separate service." },
      { q: "Does it include competitor sales data?", a: "No. It only helps you organize public information you gather yourself." },
    ],
    related: ["authorkeyword-intelligence-kit", "readerreach-audience-navigator"],
  },

  {
    id: "authorpromo-creative-vault",
    slug: "authorpromo-creative-vault",
    name: "AuthorPromo Creative Vault",
    category: "Book Promotion Assets",
    categoryShort: "Promo Assets",
    price: 349,
    headline: "Create Professional Book Promotions Without Starting From Scratch.",
    short:
      "A premium collection of editable book marketing design templates and promotional planning resources for authors who want a consistent visual presence across relevant platforms.",
    whatItIs:
      "The AuthorPromo Creative Vault is a library of editable promotional design templates and planning resources. It gives you a consistent, professional visual system for announcing your book, building interest, and promoting across social platforms.",
    contents: [
      "Instagram book carousel templates",
      "Facebook promotional templates",
      "LinkedIn book marketing layouts",
      "Book announcement graphics",
      "Book launch countdown designs",
      "Reader problem and solution carousels",
      "Author biography designs",
      "Book benefit graphic layouts",
      "Promotional messaging templates",
      "Social content planning calendar",
      "Design customization guide",
      "Export and platform dimension guide",
    ],
    howItWorks:
      "Choose a template, customize it with your book's details in a supported design platform, and export using the dimension guide. The messaging templates and content calendar keep your promotions consistent and scheduled.",
    whatYouReceive:
      "A specified, complete set of editable licensed design templates, PNG previews, and PDF instructions. The exact template count is stated in the product files and fulfilled before launch.",
    whoFor:
      "Authors who want a polished, consistent promotional presence without designing from scratch or hiring a designer.",
    techRequirements:
      "A design application that supports editable templates (for example, Canva Pro or Adobe Express). A separate design-platform subscription may be required and is not included.",
    notIncluded:
      "This vault does not include social media management, posting services, or a personal designer. It does not guarantee reach or engagement.",
    license:
      "Single-user license. You may customize the templates for your own books but may not resell or redistribute the templates.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["Editable templates", "PNG", "PDF"],
    cta: "Get Creative Vault — $349",
    featured: false,
    status: "published",
    faq: [
      { q: "Does this include social media management?", a: "No. It provides the templates and planning resources for you to manage your own promotion." },
      { q: "Do I need a design subscription?", a: "Yes, the editable templates require a supported design platform, which is separate." },
    ],
    related: ["a-plus-author-content-studio", "booklaunch-campaign-command-kit"],
  },

  {
    id: "readerreach-audience-navigator",
    slug: "readerreach-audience-navigator",
    name: "ReaderReach Audience Navigator",
    category: "Reader Audience Research",
    categoryShort: "Audience Research",
    price: 449,
    headline: "Find Better-Fit Reader Audiences and Plan Where to Reach Them.",
    short:
      "An audience research and channel evaluation toolkit that helps authors identify reader segments, assess promotional opportunities, and organize targeted reader acquisition plans.",
    whatItIs:
      "The ReaderReach Audience Navigator is a structured system for defining your ideal readers, evaluating where they gather, and planning how to reach them. It turns vague 'my book is for everyone' thinking into a concrete, prioritized acquisition plan.",
    contents: [
      "Reader persona development workbook",
      "Audience segmentation templates",
      "Reader problem and intent mapping tool",
      "Community research worksheet",
      "Podcast opportunity tracker",
      "Newsletter evaluation framework",
      "Promotional partnership planning sheet",
      "Reader journey mapping template",
      "Channel prioritization matrix",
      "Outreach planning calendar",
      "Audience research instruction guide",
    ],
    howItWorks:
      "Use the persona workbook to define who your readers are and what they want. Map their communities and channels with the research worksheets, then prioritize where to focus using the prioritization matrix. The outreach calendar turns it into a concrete plan.",
    whatYouReceive:
      "Eleven structured digital resources delivered as XLSX spreadsheets, PDF workbooks, and editable document templates.",
    whoFor:
      "Authors who aren't sure who their ideal readers are or where to find them, and who want a systematic approach to audience building.",
    techRequirements:
      "A spreadsheet application and a PDF reader.",
    notIncluded:
      "This toolkit does not include exclusive access to communities, private audience databases, guaranteed podcast placements, or harvested private contact data.",
    license:
      "Single-user, lifetime license for your own research and books. No resale or redistribution.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["XLSX", "PDF"],
    cta: "Get Audience Navigator — $449",
    featured: false,
    status: "published",
    faq: [
      { q: "Does this include a list of contacts or communities?", a: "No. It provides the framework for you to research and document your own audience." },
      { q: "Will this guarantee podcast placements?", a: "No. It helps you identify and plan outreach opportunities; placement is never guaranteed." },
    ],
    related: ["bookmarket-reverse-engineering-lab", "booklaunch-campaign-command-kit"],
  },

  {
    id: "booklaunch-campaign-command-kit",
    slug: "booklaunch-campaign-command-kit",
    name: "BookLaunch Campaign Command Kit",
    category: "Book Launch & Campaign Planning",
    categoryShort: "Campaign Planning",
    price: 699,
    headline: "Plan, Organize and Measure Your Book Marketing Campaigns.",
    short:
      "A complete book marketing campaign planning resource containing calendars, budget tools, tracking workbooks, launch checklists, and performance evaluation frameworks.",
    whatItIs:
      "The BookLaunch Campaign Command Kit is a complete campaign planning and measurement system. It includes working budget and return-on-spend calculators, a 90-day launch plan, tracking workbooks, and reporting templates so you can plan, execute, and evaluate your own campaigns with real numbers.",
    contents: [
      "90-day launch planning workbook",
      "Campaign budget calculator",
      "Promotional calendar",
      "Channel allocation worksheet",
      "Creative asset tracker",
      "Campaign readiness checklist",
      "Outreach activity tracker",
      "Marketing performance dashboard",
      "Sales attribution planning worksheet",
      "Campaign results reporting template",
      "Return-on-spend calculator",
      "Campaign improvement framework",
      "Launch planning guide",
    ],
    howItWorks:
      "Build your 90-day plan, allocate budget with the calculator, and track activity with the calendars and checklists. After the campaign, enter your real costs and attributable results into the dashboard and return-on-spend calculator to produce a transparent performance summary.",
    whatYouReceive:
      "Thirteen structured digital resources delivered as XLSX spreadsheets (with working formulas), PDF workbooks, and editable documents.",
    whoFor:
      "Authors planning a launch or running their own promotional campaigns who want to stay organized and measure results honestly.",
    techRequirements:
      "A spreadsheet application (Excel, Google Sheets, or LibreOffice) for the calculators and dashboards, plus a PDF reader.",
    notIncluded:
      "This kit does not include automatic Amazon data synchronization, managed advertising services, or paid advertising credits. It is a planning and measurement resource, not a managed campaign.",
    license:
      "Single-user, lifetime license for your own campaigns and books. No resale or redistribution.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["XLSX", "PDF"],
    cta: "Get Campaign Command Kit — $699",
    featured: true,
    status: "published",
    faq: [
      { q: "Does this run my ads for me?", a: "No. It's a planning and measurement toolkit you use yourself." },
      { q: "Do the calculators actually calculate?", a: "Yes. The spreadsheets include working formulas with documented methodology." },
    ],
    related: ["readerreach-audience-navigator", "authorpromo-creative-vault"],
  },

  {
    id: "author-growth-suite",
    slug: "author-growth-suite",
    name: "InkWriters Author Growth Suite",
    category: "Complete Author Resources",
    categoryShort: "Complete Bundle",
    price: 899,
    headline: "One Connected Resource System for Book Research, Optimization and Promotion.",
    short:
      "A comprehensive digital bundle bringing together InkWriters' core publishing research, Amazon optimization, reader audience development, promotional creative, and campaign planning resources. This is a resource bundle, not a managed growth service.",
    whatItIs:
      "The InkWriters Author Growth Suite is the complete self-guided resource system. It combines all seven core toolkits into one connected library, with a master getting-started guide and a recommended usage sequence so you can work through research, optimization, promotion, and measurement in the right order.",
    contents: [
      "AuthorKeyword Intelligence Kit",
      "BookListing Conversion Toolkit",
      "A+ Author Content Studio",
      "BookMarket Reverse-Engineering Lab",
      "AuthorPromo Creative Vault",
      "ReaderReach Audience Navigator",
      "BookLaunch Campaign Command Kit",
      "Master getting-started guide",
      "Recommended resource usage sequence",
      "Central file index",
      "Integrated 90-day self-guided action plan",
      "Resource completion checklist",
    ],
    howItWorks:
      "Begin with the getting-started guide and the recommended usage sequence. Work through the integrated 90-day action plan, completing each toolkit in order, and track your progress with the completion checklist.",
    whatYouReceive:
      "All seven core toolkits plus five bundle-exclusive planning resources, delivered as a single organized library with a central file index. Combined individual price: $3,493. Bundle price: $899.",
    whoFor:
      "Authors who want a complete, connected self-guided resource library covering the full journey from research to launch, without engaging managed services.",
    techRequirements:
      "A spreadsheet application, a PDF reader, a word processor, and (for design templates) a supported design platform such as Canva Pro or Adobe Express.",
    notIncluded:
      "This bundle does not include managed marketing services, paid advertising credits, access to private Amazon data, or guaranteed publishing results. It is a resource system for self-guided use.",
    license:
      "Single-user, lifetime license for your own books. No resale or redistribution.",
    delivery:
      "Delivered by email after confirmed purchase. We send your files to the email address you contact us from.",
    refund:
      "Subject to the InkWriters digital product refund policy.",
    formats: ["XLSX", "PDF", "DOCX", "Editable templates", "PNG"],
    cta: "Get Author Growth Suite — $899",
    featured: true,
    status: "published",
    faq: [
      { q: "Is this a managed marketing service?", a: "No. It is a self-guided resource bundle. Managed services are available separately." },
      { q: "What's the difference from buying tools individually?", a: "The suite adds a getting-started guide, a usage sequence, a central index, and a 90-day integrated action plan." },
    ],
    related: ["booklaunch-campaign-command-kit", "bookmarket-reverse-engineering-lab"],
  },
];
