// defaults.js — the starting content of the portfolio.
// Everything here can be changed later from admin.html (nothing needs to be edited in code).
// The site always shows these defaults until you press "Save" in the admin panel.

export const THEMES = {
  lime:   { label: "Lime Light",      accent: "#9be22a", preview: ["#f5f7fa", "#9be22a", "#0d1117"], desc: "Clean light look with big condensed headlines." },
  amber:  { label: "Amber & Black",   accent: "#f6a21a", preview: ["#f6f1e7", "#f6a21a", "#17140f"], desc: "Warm cream, amber and black. Matches the Jenny-style banner." },
  ocean:  { label: "Ocean Blue",      accent: "#2f6bff", preview: ["#f4f7fc", "#2f6bff", "#0f1c3a"], desc: "Fresh white, bright blue and deep navy." },
  ali:    { label: "Cream & Orange",  accent: "#f26a1b", preview: ["#fbf1e3", "#f26a1b", "#2a1608"], desc: "Warm cream, orange and deep brown sections." },
  red:    { label: "Red Pro",         accent: "#ff3b14", preview: ["#f3f3f4", "#ff3b14", "#26262b"], desc: "Light grey, bold red and charcoal panels." },
  forest: { label: "Forest & Gold",   accent: "#f2b01e", preview: ["#fbfaf4", "#f2b01e", "#2e4a38"], desc: "Soft white, forest green and golden yellow." }
};

export const DEFAULTS = {
  theme: "amber",
  defaultMode: "light",   // light | dark | system (what visitors see first)
  animStyle: "smooth",   // smooth | slide | zoom | flip | blur | mixed
  scrollBar: true,       // thin progress line at the top while scrolling
  cardGlow: true,        // soft light that follows the mouse on cards
  parallax: true,        // hero photo moves slightly while scrolling
  clientsMarquee: false, // regions strip scrolls like a ticker
  bgEffect: "dots",      // behind the top banner: none | dots | stars | bubbles | aurora | waves
  planes: true,          // paper aeroplane flying across the banner + plane on the globe
  animations: true,      // scroll & hover animations on/off
  modeToggle: true,      // show the dark/light button for visitors

  brand: { name: "Saad Chaudhary", mark: "SC" },

  seo: {
    title: "Saad Chaudhary | Web Developer, Web Designer, Shopify Expert & Graphic Designer",
    description: "Saad Chaudhary is a web developer, web designer, Shopify store builder and graphic designer with 4+ years of experience, working with clients in the UK, USA, Australia, Canada and Europe."
  },

  roles: [
    { text: "Web Developer" },
    { text: "Web Designer" },
    { text: "Shopify Expert" },
    { text: "Graphic Designer" }
  ],

  hero: {
    showBlob: false,
    pill: "4+ Years Experience",
    nameLead: "I'm",
    subtitle: "Web Developer, Web Designer & Shopify Expert based in Pakistan",
    quote: "Websites and brands that look sharp and sell.",
    chips: [{ text: "Shopify" }, { text: "Web Design" }, { text: "Web Development" }, { text: "Graphic Design" }, { text: "Custom Themes" }],
    followText: "Follow me on",
    primaryText: "Portfolio",
    primaryLink: "#projects",
    secondaryText: "Download CV",
    photo: "assets/saad-placeholder.svg",
    badgeText: "Hire Me \u2022 Hire Me \u2022 Hire Me \u2022 ",
    happyValue: "",
    happyLabel: "Happy Clients",
    happyRating: "",
    happyNote: "Reviews from valued clients",
    happyAvatars: [],
    titleBefore: "Building",
    titleAccent: "Websites",
    titleAfter: "& Brands That Sell.",
    intro: "I'm Saad Chaudhary, a web developer, web designer, Shopify store builder and graphic designer. I help businesses in the UK, USA, Australia, Canada and Europe launch fast, great-looking websites, online stores and brands."
  },

  customColors: { on: false, accent: "#f6a21a", bg: "#f6f1e7", card: "#ffffff", ink: "#17140f", dark: "#17140f" },

  world: {
    eyebrow: "Worldwide",
    titleBefore: "Clients from",
    titleAccent: "around the world.",
    text: "I work remotely with business owners, start-ups and agencies across the globe. Time zones are never a problem.",
    bgGlobe: true,
    home: { name: "Pakistan", lat: "31.5", lng: "74.3" },
    markers: [
      { name: "United Kingdom", lat: "51.5", lng: "-0.1" },
      { name: "USA", lat: "40.7", lng: "-74" },
      { name: "Canada", lat: "43.7", lng: "-79.4" },
      { name: "Germany", lat: "52.5", lng: "13.4" },
      { name: "Australia", lat: "-33.9", lng: "151.2" }
    ],
    items: [
      { value: "5", label: "Regions served" },
      { value: "4+", label: "Years of experience" },
      { value: "4", label: "Core services" }
    ]
  },

  process: {
    eyebrow: "How I work",
    titleBefore: "A simple process,",
    titleAccent: "from idea to launch.",
    items: [
      { title: "Discuss", text: "We talk about your business, your customers, your budget and what you want the website to achieve." },
      { title: "Design", text: "I design the look first, so you can see and approve it before any code is written." },
      { title: "Build", text: "I build the website or Shopify store, mobile first, with fast loading and SEO basics." },
      { title: "Launch & support", text: "I test everything, launch it, and stay available for fixes and small changes after launch." }
    ]
  },

  faq: {
    eyebrow: "Questions",
    titleBefore: "Frequently asked",
    titleAccent: "questions.",
    items: [
      { q: "Which countries do you work with?", a: "I work remotely with clients in the UK, USA, Australia, Canada and Germany/Europe. Time zones are never a problem." },
      { q: "What services do you offer?", a: "Web development, web design, Shopify store building and graphic design (logos, social media posts and brand kits)." },
      { q: "How long does a project take?", a: "A typical Shopify store takes about 7 to 14 days. Websites depend on the number of pages. I will give you a clear time after we talk." },
      { q: "Will my website work on mobile?", a: "Yes. Every website and store I build is designed mobile first and tested on phones, tablets and computers." },
      { q: "How can I contact you?", a: "Use the contact form on this page and I will reply by email." }
    ]
  },

  band: { items: [{ text: "Website Design" }, { text: "Shopify Stores" }, { text: "Web Development" }, { text: "Graphic Design" }, { text: "Branding" }] },

  stats: [
    { value: "4+", label: "Years of Experience" },
    { value: "4", label: "Core Skills" },
    { value: "5", label: "Regions Served" }
  ],

  clients: {
    label: "Working with clients in",
    note: "Open to new projects",
    items: [
      { text: "United Kingdom" },
      { text: "USA" },
      { text: "Australia" },
      { text: "Canada" },
      { text: "Germany & Europe" }
    ]
  },

  expertise: {
    eyebrow: "My services",
    titleBefore: "How I bring",
    titleAccent: "ideas to life.",
    intro: "From the first idea to launch day, I design and build websites, online stores and brand visuals that look sharp and work hard for your business.",
    linkText: "View all projects",
    items: [
      { title: "Web Development", tags: "Responsive websites, Landing pages, Business websites, Speed & SEO", text: "Fast, clean and responsive websites built with modern HTML, CSS and JavaScript." },
      { title: "Web Design", tags: "UI design, Landing page design, Layouts, Mobile-first", text: "Modern, conversion-focused layouts and interfaces that match your brand." },
      { title: "Shopify Stores", tags: "Theme setup, Products & collections, Payments, Speed", text: "Custom Shopify stores: theme setup, products, payments and speed optimisation." },
      { title: "Graphic Design", tags: "Social media posts, Banners, Brand visuals, Print", text: "Logos, social media creatives and brand visuals that keep your look consistent." },
      { title: "Logo & Branding", tags: "Logo design, Colour palette, Brand kit", text: "A clear logo and brand kit so your business looks the same everywhere." }
    ]
  },

  about: {
    eyebrow: "About me",
    titleBefore: "A developer who also",
    titleAccent: "thinks like a designer.",
    text1: "I'm Saad Chaudhary, a web developer, web designer, Shopify store builder and graphic designer with 4 years of hands-on experience. I work with business owners, start-ups and agencies in the UK, USA, Australia, Canada and Germany/Europe.",
    text2: "Because I handle both the design and the code myself, you work with one person who understands how your site should look and how it should work. That means fewer hand-offs, faster delivery and a result that feels consistent from the logo to the checkout page.",
    text3: "Every project starts with a clear conversation about your goals, your customers and your budget. I then design, build and test everything for mobile first, so your website loads fast and is easy to use on any device.",
    facts: [
      { label: "Experience", value: "4+ years" },
      { label: "Services", value: "Web development, web design, Shopify, graphic design" },
      { label: "Works with", value: "UK, USA, Australia, Canada, Germany & Europe" },
      { label: "Based in", value: "Pakistan, working remotely worldwide" },
      { label: "Time zone", value: "Pakistan Standard Time (UTC+5)" },
      { label: "Languages", value: "Urdu, English" }
    ]
  },

  projects: {
    eyebrow: "Featured projects",
    titleBefore: "Real projects.",
    titleAccent: "Real results.",
    intro: "A selection of work across Shopify stores, websites and graphic design. These are sample projects: replace them with your real work.",
    linkText: "Start your project",
    linkUrl: "#contact",
    showFilters: true,
    categories: [{ text: "Shopify Stores" }, { text: "Web Design" }, { text: "Graphic Design" }],
    items: [
      { category: "Shopify Stores", title: "Fashion Store", tags: "Shopify, Liquid, Custom theme", text: "A modern fashion store with a clean product grid, quick checkout and a mobile-first layout.", image: "assets/project-1.svg", link: "" },
      { category: "Web Design", title: "Business Website", tags: "HTML, CSS, JavaScript", text: "A fast, responsive company website with clear services, a simple contact flow and SEO basics.", image: "assets/project-2.svg", link: "" },
      { category: "Graphic Design", title: "Brand Identity Kit", tags: "Logo, Social media, Print", text: "A logo, colour palette and social media templates designed as one consistent brand kit.", image: "assets/project-3.svg", link: "" },
      { category: "Shopify Stores", title: "Home Decor Store", tags: "Shopify, Speed, SEO", text: "A store for home decor products with collections, filters and a smooth checkout.", image: "assets/project-1.svg", link: "" },
      { category: "Web Design", title: "Portfolio Website", tags: "Design, Animation", text: "A personal website with smooth animations and an easy-to-edit admin panel.", image: "assets/project-2.svg", link: "" },
      { category: "Graphic Design", title: "Social Media Pack", tags: "Canva, Photoshop", text: "A set of social media posts and covers that keep the brand look consistent.", image: "assets/project-3.svg", link: "" }
    ]
  },

  caseStudy: {
    eyebrow: "Case study",
    titleBefore: "From idea",
    titleAccent: "to live store.",
    heading: "Shopify Store: Start to Launch",
    text: "A complete store build from concept to launch: brand look, theme customisation, product setup, payments, shipping and speed optimisation, so you can start selling with confidence.",
    image: "assets/case-study.svg",
    linkText: "Start your store",
    linkUrl: "#contact",
    stat1Value: "7-14", stat1Label: "Days, typical build time",
    stat2Value: "100%", stat2Label: "Mobile responsive",
    stat3Value: "SEO", stat3Label: "Ready at launch"
  },

  tech: {
    eyebrow: "Tech stack",
    titleBefore: "Tools for",
    titleAccent: "what's next.",
    capsTitle: "Core capabilities",
    tools: [
      { abbr: "Sh", name: "Shopify" },
      { abbr: "Lq", name: "Liquid" },
      { abbr: "H5", name: "HTML5" },
      { abbr: "C3", name: "CSS3" },
      { abbr: "JS", name: "JavaScript" },
      { abbr: "Wp", name: "WordPress" },
      { abbr: "Fg", name: "Figma" },
      { abbr: "Ps", name: "Photoshop" },
      { abbr: "Ai", name: "Illustrator" },
      { abbr: "Gh", name: "GitHub" },
      { abbr: "Fb", name: "Firebase" },
      { abbr: "Cv", name: "Canva" }
    ],
    skills: [
      { name: "Web Development", percent: 95 },
      { name: "Web Design (UI/UX)", percent: 92 },
      { name: "Shopify Development", percent: 95 },
      { name: "Graphic Design", percent: 90 },
      { name: "Responsive & Mobile Design", percent: 95 },
      { name: "Speed & SEO Basics", percent: 85 }
    ]
  },

  journey: {
    eyebrow: "Journey",
    titleBefore: "Experience",
    titleAccent: "& growth.",
    items: [
      { year: "2022", title: "Started coding", text: "Began learning and building websites, from HTML and CSS to responsive layouts." },
      { year: "2023", title: "Shopify & first clients", text: "Built my first Shopify stores and started freelancing for international clients." },
      { year: "2024", title: "Design + development", text: "Added graphic design and branding, so clients get a complete, consistent look." },
      { year: "2025 - Present", title: "Growing worldwide", text: "Working with clients across the UK, USA, Australia, Canada and Europe." }
    ]
  },

  contact: {
    titleBefore: "Let's build",
    titleAccent: "something great together.",
    text: "Have a project in mind or want to collaborate? I'm always open to discussing new work: websites, Shopify stores or branding.",
    buttonText: "Get in Touch",
    email: "",
    phone: "",
    whatsapp: "",
    location: "Pakistan (working remotely worldwide)",
    availability: "Open to remote work",
    cvUrl: "",
    formEnabled: true,
    formTitle: "Send me a message",
    formSuccess: "Thank you! Your message has been sent. I will reply soon."
  },

  layout: [
    { id: "band", visible: true },
    { id: "intro", visible: true },
    { id: "clients", visible: true },
    { id: "expertise", visible: true },
    { id: "about", visible: true },
    { id: "projects", visible: true },
    { id: "caseStudy", visible: false },
    { id: "reviews", visible: false },   // turn on in admin after adding your real client reviews
    { id: "world", visible: true },
    { id: "process", visible: true },
    { id: "faq", visible: true },
    { id: "tech", visible: true },
    { id: "journey", visible: true },
    { id: "contact", visible: true }
  ],

  // Client reviews. These 3 are only TEMPLATES: replace with real reviews (and screenshots) in admin.html, then switch the section on in "Page layout".
  reviews: {
    eyebrow: "Client reviews",
    titleBefore: "What clients",
    titleAccent: "say about me.",
    intro: "Feedback from people I have worked with. Screenshots of the original reviews are shown where available.",
    autoplay: true,
    items: [
      { name: "Client name", role: "Business owner", country: "United Kingdom", rating: 5, text: "Write your client's real review here.", photo: "", screenshot: "" },
      { name: "Client name", role: "Shopify store owner", country: "USA", rating: 5, text: "Write your client's real review here.", photo: "", screenshot: "" },
      { name: "Client name", role: "Agency", country: "Australia", rating: 5, text: "Write your client's real review here.", photo: "", screenshot: "" }
    ]
  },

  social: [
    { name: "GitHub", url: "" },
    { name: "LinkedIn", url: "" },
    { name: "Instagram", url: "" },
    { name: "Behance", url: "" }
  ],

  footer: {
    role: "Web Developer | Web Designer | Shopify Expert | Graphic Designer",
    tagline: "Ideas today. Live websites tomorrow."
  }
};
