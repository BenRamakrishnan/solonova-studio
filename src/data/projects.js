// Each self-initiated concept has one canonical route and one original interface preview.
export const archive = [
  {
    slug: "strata",
    galleryAlt: "Sunlit travertine courtyard with a reflecting pool and a red chair.",
    displayTitle: "Strata Architects",
    category: "web",
    discipline: "Architecture",
    image: "./showcase/strata.jpg",
    cover: "strata",
    coverAlt: "Sunlit stone stairs and a deep arch opening onto pale blue sky.",
    summary: "An architectural portfolio direction built around large images, quiet typography, and a considered sense of space.",
    fullDescription: "Strata translates architectural materials and negative space into a portfolio concept. Photography and project composition take priority over interface decoration. The proposed experience would pair image galleries with concise project descriptions and a clear inquiry route.",
    designGoals: ["Image-led project galleries","Concise project narratives","Fluid typography and spacing","A clear project inquiry flow"],
    proposedStack: ["Responsive Images","CSS Variables","JavaScript Modules","IntersectionObserver"]
  },
  {
    slug: "velour",
    galleryAlt: "A sculptural silver ear cuff worn against a black silk shoulder.",
    displayTitle: "Velour Fine Jewelry",
    category: "ecom",
    discipline: "Commerce",
    image: "./showcase/velour.jpg",
    cover: "velour",
    coverAlt: "A sculptural silver cuff resting on deep red satin.",
    summary: "An editorial jewelry storefront that gives product imagery, collection storytelling, and buying decisions room to breathe.",
    fullDescription: "Velour is a concept for a jewelry boutique with the rhythm of a fashion editorial. Refined typography and generous product imagery lead the experience. A production build could connect collection browsing, product detail views, a concierge channel, and an appropriate checkout integration.",
    designGoals: ["Image-led collection browsing","Detailed product views","Direct concierge contact","Accessible checkout journey"],
    proposedStack: ["JavaScript Modules","CSS Grid","Responsive Images","Razorpay Integration"]
  },
  {
    slug: "lumina",
    galleryAlt: "Cyan optical glass splitting a thin beam of light.",
    displayTitle: "Lumina Engine",
    category: "saas",
    discipline: "Product design",
    image: "./showcase/lumina.jpg",
    summary: "A visual direction for an AI workspace, with connected agent workflows and a focused, technical interface.",
    fullDescription: "This concept explores how an autonomous-agent workspace could make complex workflows easier to understand. A dark canvas, connected nodes, and a clear command hierarchy give the interface its visual direction. The proposed build would prioritize legible status feedback and responsive workflow interactions.",
    designGoals: ["Connected workflow visualization","Clear agent and task status","Keyboard-accessible commands","Responsive workspace layout"],
    proposedStack: ["Vite","JavaScript Modules","Canvas","CSS Tokens"]
  },
  {
    slug: "apex",
    galleryAlt: "Silver architectural lattice and ascending metal fins.",
    displayTitle: "Apex Terminal",
    category: "saas",
    discipline: "Financial technology",
    image: "./showcase/apex.jpg",
    summary: "A dense financial dashboard concept, balancing data visibility with a clear hierarchy of balances, charts, and actions.",
    fullDescription: "Apex explores a financial workspace where dense information remains readable. The concept brings account balances, market views, and activity into a consistent visual system. Any live financial implementation would define its data sources, permissions, and integration requirements as part of the project scope.",
    designGoals: ["Readable financial data tables","Clear balance and activity hierarchy","Responsive chart presentation","Defined account permissions"],
    proposedStack: ["JavaScript Modules","Charting Library","CSS Grid","Data API Integration"]
  },
  {
    slug: "kroma",
    galleryAlt: "A hand adjusting a cinema lens under violet light.",
    displayTitle: "Kroma Labs",
    category: "landing",
    discipline: "Product launch",
    image: "./showcase/kroma.jpg",
    summary: "A bold AI video product concept with a focused proposition, prompt-led preview, and an early-access signup direction.",
    fullDescription: "Kroma explores the first impression of an AI video product. A focused message and a prompt-driven product preview introduce the experience before an early-access call to action. A live build could connect the preview and signup flow to the product and email systems selected for the launch.",
    designGoals: ["A clear product proposition","Prompt-led demonstration flow","Early-access signup","Shareable product metadata"],
    proposedStack: ["Vite","JavaScript","Responsive CSS","Signup API Integration"]
  },
  {
    slug: "carepulse",
    galleryAlt: "A clinician in teal scrubs reviewing a tablet with a patient.",
    displayTitle: "CarePulse",
    category: "web",
    discipline: "Digital health",
    image: "./showcase/carepulse.jpg",
    summary: "A welcoming healthcare interface direction for finding a clinician and understanding the steps of appointment booking.",
    fullDescription: "CarePulse is a concept for a calm appointment-booking experience. Clear navigation, clinician discovery, and an understandable booking sequence are the design priorities. A live implementation would define scheduling, patient-data handling, and confirmation integrations before development.",
    designGoals: ["Clear clinician discovery","Understandable date and time selection","Accessible booking forms","Defined appointment confirmations"],
    proposedStack: ["JavaScript Modules","Accessible Dialogs","CSS Grid","Scheduling API"]
  }
];

export const studyPath = project => `work/${project.slug}/`;
