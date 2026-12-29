// Central content for the public website.
// Keeping copy in one place keeps the Home page and the dedicated pages consistent.

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Contact', to: '/contact' },
]

// Placeholder contact details for this demo build (replace before launch).
export const CONTACT_INFO = {
  email: 'hello@evrescue.example',
  phone: '+91 90000 00000',
  hours: 'Charging & roadside requests: 24/7',
  note: 'Contact details are placeholders for this demo build and will be replaced before launch.',
}

export const SERVICES = [
  {
    id: 'mobile-charging',
    icon: 'bolt',
    title: 'Mobile EV Charging',
    tagline: 'Emergency top-up or a full charge, wherever you are parked.',
    description:
      'Our charging van brings the charger to your EV. Whether you ran low at home, in office parking or on the roadside, we top you up enough to reach your destination or the nearest charger.',
    badge: 'Most booked',
    includes: [
      'Emergency top-up to get you home or to a charger',
      'Charging at home, at work or on the roadside',
      'Support for Type 2, CCS2, CHAdeMO and 15A socket connectors',
      'Charging session started and monitored by your driver',
    ],
    note: 'Energy is billed on the kWh actually delivered, reported by your driver when the session ends.',
  },
  {
    id: 'towing',
    icon: 'towTruck',
    title: 'EV Towing',
    tagline: 'Safe transport to the nearest charger or service centre.',
    description:
      'When your EV cannot move safely, our van and driver arrange a careful tow to the nearest compatible charger, your home or a workshop you choose. We handle EVs with the care they need.',
    includes: [
      'Tow to a nearby charger, home or workshop',
      'Careful loading suited to electric vehicles',
      'Coordination with the nearest service centre if needed',
      'Status updates from pickup to drop-off',
    ],
    note: 'Towing covers the base service; longer distances are quoted before dispatch.',
  },
  {
    id: 'puncture-repair',
    icon: 'tire',
    title: 'Puncture Repair',
    tagline: 'Flat tyre fixed on the spot, so you can keep moving.',
    description:
      'A puncture should not end your day. Our roadside team inspects the tyre and repairs or plugs simple punctures at your location, or helps you switch to a spare when a repair is not possible.',
    includes: [
      'On-the-spot inspection of the damaged tyre',
      'Puncture repair or plug where it is safe to do so',
      'Help fitting your spare wheel',
      'Honest advice if the tyre needs replacing',
    ],
  },
  {
    id: 'breakdown-assistance',
    icon: 'wrench',
    title: 'Breakdown Assistance',
    tagline: 'Roadside help for unexpected trouble with your EV.',
    description:
      'Warning light, dead 12V battery or a car that refuses to start? Our driver diagnoses common roadside issues and fixes what can be fixed on the spot — or arranges the right next step.',
    includes: [
      'Roadside checks for common EV and 12V battery issues',
      'Jump-start help for a drained auxiliary battery',
      'Basic minor fixes with the tools and kit on board',
      'Clear next-step advice if a workshop is needed',
    ],
  },
  {
    id: 'battery-inspection',
    icon: 'batteryCheck',
    title: 'Battery Inspection',
    tagline: 'Know the real health of your EV battery.',
    description:
      'Worried about falling range or an unfamiliar warning? We run a charging and battery health check at your location and explain what the numbers mean in plain language.',
    includes: [
      'Battery health and charge-level check',
      'Charging diagnostics and connector inspection',
      'Range and charging-time observations',
      'Plain-language advice on what to do next',
    ],
    note: 'This is a roadside check and guidance service, not a full workshop replacement.',
  },
  {
    id: 'sos-emergency',
    icon: 'siren',
    title: 'SOS Emergency',
    tagline: 'Priority help when you are stranded or unsafe.',
    description:
      'Broken down at night, on a highway or in an unsafe spot? Raise an SOS request and our team prioritises it, keeps in touch and sends the nearest available rescue van.',
    badge: '24/7 priority',
    includes: [
      'Priority handling of urgent requests',
      'Nearest available van dispatched to your location',
      'Live status updates and direct phone contact',
      'Coordination with towing or charging as needed',
    ],
  },
]

// Quick "which service do I need?" rows used on the Services page.
export const SERVICE_TRIAGE = [
  { problem: 'Battery is low and I need to get moving', service: 'Mobile EV Charging' },
  { problem: 'My tyre is flat or punctured', service: 'Puncture Repair' },
  { problem: 'My car will not move and needs a tow', service: 'EV Towing' },
  { problem: 'Warning light, dead 12V battery or odd behaviour', service: 'Breakdown Assistance' },
  { problem: 'Range has dropped and I want a health check', service: 'Battery Inspection' },
  { problem: 'I am stranded or unsafe right now', service: 'SOS Emergency' },
]

export const HOW_IT_WORKS = [
  {
    step: '01',
    icon: 'mapPin',
    title: 'Tell us where you are',
    description:
      'Pick your EV, drop a pin on the map or share your live location, and tell us what is wrong in a line or two.',
    points: [
      'Choose your vehicle and connector type',
      'Drop a pin or use your current location',
      'Describe the issue — low charge, flat tyre, breakdown and more',
    ],
  },
  {
    step: '02',
    icon: 'creditCard',
    title: 'See a clear estimate',
    description:
      'We calculate an upfront estimate from the service, your location and the energy or repair you need — before you confirm.',
    points: [
      'Price is always calculated by EV Rescue, never guessed by your browser',
      'Travel beyond the free kilometres is shown separately',
      'No hidden charges added later',
    ],
  },
  {
    step: '03',
    icon: 'route',
    title: 'A verified van heads your way',
    description:
      'A driver accepts your request and starts moving. Follow the van on the live map and watch each status update.',
    points: [
      'Drivers are verified and approved by our team',
      'Clear status steps: Accepted, On The Way, Arrived',
      'Follow the rescue van on the map in real time',
    ],
  },
  {
    step: '04',
    icon: 'bolt',
    title: 'Service done. Back on the road.',
    description:
      'Your driver completes the charging or repair, confirms the final price and you pay securely online.',
    points: [
      'Final price confirmed when the job is complete',
      'Pay online through Razorpay — test mode in this build',
      'Rate your driver to help other EV owners',
    ],
  },
]

export const WHY_CHOOSE = [
  {
    icon: 'mapPin',
    title: 'We come to you',
    description:
      'No searching for a charger and no waiting for a tow first. Charging and roadside help reach your EV at home, at work or on the road.',
  },
  {
    icon: 'creditCard',
    title: 'Transparent estimates',
    description:
      'See a clear estimate before you book. The final price is calculated by our system from the energy delivered and the distance travelled.',
  },
  {
    icon: 'shieldCheck',
    title: 'Verified drivers, equipped vans',
    description:
      'Every driver is approved by our admin team, and rescue vans carry chargers, connectors and roadside kit.',
  },
  {
    icon: 'route',
    title: 'Live van tracking',
    description:
      'Watch your rescue van move towards you on the map, with clear status updates at every step of the job.',
  },
  {
    icon: 'compass',
    title: 'One platform for both',
    description:
      'Mobile charging and roadside assistance live in one account — every booking, price and receipt in one place.',
  },
  {
    icon: 'headset',
    title: '24/7 SOS support',
    description:
      'Stranded at midnight? Raise an SOS request and our team picks it up immediately — no phone tag, no waiting until morning.',
  },
]

export const PRICING_PLANS = [
  {
    id: 'charging',
    icon: 'bolt',
    name: 'Mobile Charging',
    startingAt: '₹49 visit fee',
    summary: 'We bring the energy to your EV, wherever it is parked.',
    variant: 'primary',
    ctaLabel: 'Book charging',
    badge: 'Pay for what we deliver',
    rates: [
      { label: 'Visit fee', value: '₹49' },
      { label: 'Energy delivered', value: '₹18 / kWh' },
      { label: 'Travel', value: 'Free up to 5 km, then ₹12 / km' },
      { label: 'Taxes', value: '18% GST extra' },
    ],
    footnote:
      'Energy is billed on the kWh actually delivered, reported by your driver at completion.',
  },
  {
    id: 'roadside',
    icon: 'wrench',
    name: 'Roadside Assistance',
    startingAt: 'From ₹199',
    summary: 'Towing, flat tyres, breakdown help and emergency SOS.',
    variant: 'dark',
    ctaLabel: 'Get roadside help',
    badge: 'One visit, one issue fee',
    rates: [
      { label: 'Visit fee', value: '₹99' },
      { label: 'Battery jump-start', value: '₹199' },
      { label: 'Flat tyre repair', value: '₹299' },
      { label: 'Towing', value: '₹499' },
      { label: 'Other issues', value: '₹249' },
      { label: 'Travel', value: 'Free up to 5 km, then ₹12 / km' },
      { label: 'Taxes', value: '18% GST extra' },
    ],
    footnote:
      'The issue fee depends on the service you choose. Travel beyond 5 km is charged at ₹12/km.',
  },
]

export const PRICING_EXAMPLES = [
  {
    title: 'Mobile charging',
    subtitle: '12 kWh delivered, van 4 km away',
    rows: [
      { label: 'Visit fee', value: '₹49.00' },
      { label: 'Energy: 12 kWh × ₹18', value: '₹216.00' },
      { label: 'Travel: 4 km (within 5 free km)', value: '₹0.00' },
      { label: 'Subtotal', value: '₹265.00' },
      { label: 'GST 18%', value: '₹47.70' },
      { label: 'Estimated total', value: '₹312.70', strong: true },
    ],
  },
  {
    title: 'Flat tyre on the roadside',
    subtitle: 'Van 8 km away (3 km beyond free 5 km)',
    rows: [
      { label: 'Visit fee', value: '₹99.00' },
      { label: 'Flat tyre repair', value: '₹299.00' },
      { label: 'Travel: 3 km × ₹12', value: '₹36.00' },
      { label: 'Subtotal', value: '₹434.00' },
      { label: 'GST 18%', value: '₹78.12' },
      { label: 'Estimated total', value: '₹512.12', strong: true },
    ],
  },
]

export const PRICING_POINTS = [
  {
    icon: 'mapPin',
    title: 'Share your location & issue',
    description: 'Pick the service, drop your pin and tell us about your EV.',
  },
  {
    icon: 'sparkles',
    title: 'Get a server-calculated estimate',
    description:
      'The estimate is worked out by EV Rescue from the active rate card — never from numbers typed into your browser.',
  },
  {
    icon: 'check',
    title: 'Final price fixed at completion',
    description:
      'When the job is done, the final price is confirmed using the energy delivered or service completed, plus travel beyond the free kilometres.',
  },
]

// Illustrative stories only — clearly labelled in the UI until real reviews exist.
export const TESTIMONIALS = [
  {
    quote:
      'My battery died in the office basement parking. A rescue van reached in about 25 minutes and I drove home charged. The estimate I saw upfront was almost exactly what I paid.',
    name: 'Ananya R.',
    role: 'EV owner · Daily commuter',
    initials: 'AR',
  },
  {
    quote:
      'Flat tyre on the highway at night — the SOS request and the live map kept me calm. I could see exactly when the van would reach me and the driver explained every step.',
    name: 'Karthik S.',
    role: 'EV owner · Highway breakdown',
    initials: 'KS',
  },
  {
    quote:
      'Clear estimate before dispatch and no haggling at the end. This is exactly how roadside help should work for electric cars.',
    name: 'Meera J.',
    role: 'EV owner · Flat tyre rescue',
    initials: 'MJ',
  },
]

export const FAQS = [
  {
    question: 'How is the price of my charging or roadside job calculated?',
    answer:
      'EV Rescue calculates every price on its own servers from the active rate card: a visit fee, the energy delivered (for charging) or issue fee (for roadside help), and travel beyond the free kilometres, plus GST. You see an estimate before you book, and the final amount is confirmed when the job is complete. Your browser never sets the price.',
  },
  {
    question: 'What equipment does the rescue van carry?',
    answer:
      'Rescue vans carry a mobile charger with Type 2, CCS2, CHAdeMO and 15A socket connectors, a tyre repair kit, a jump pack for 12V batteries, basic tools and diagnostics. Share your vehicle and connector type when booking so we send the right van.',
  },
  {
    question: 'How quickly will a van reach me?',
    answer:
      'It depends on how far away the nearest available van is and on traffic. Once a driver accepts your request you can follow the van live on the map and see clear status updates — Accepted, On The Way, Arrived — so you always know what is happening.',
  },
  {
    question: 'Which areas do you serve?',
    answer:
      'EV Rescue is rolling out city by city. Service depends on the rescue vans online near you, so create an account to check availability for your location. If we cannot reach you yet, we will tell you honestly instead of accepting a booking we cannot fulfil.',
  },
  {
    question: 'Can you fix a flat tyre or tow my EV?',
    answer:
      'Yes. Our roadside team repairs or plugs simple punctures, helps fit your spare, jump-starts a drained 12V battery and arranges a careful tow to a nearby charger, your home or a workshop when your EV cannot move safely.',
  },
  {
    question: 'Are the drivers verified?',
    answer:
      'Every driver is reviewed and approved by our admin team before they can accept a job. Your booking page shows your driver and van details once the job is accepted, and you can rate the driver after completion.',
  },
  {
    question: 'How do I pay?',
    answer:
      'You pay online after the service is complete, through Razorpay. In this build, payments run in Razorpay TEST mode — only test payment methods work and no real money is charged.',
  },
]

export const FOOTER_SERVICE_LINKS = SERVICES.map((service) => ({
  label: service.title,
  to: `/services#${service.id}`,
}))

export const FOOTER_COMPANY_LINKS = [
  { label: 'About us', to: '/about' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Contact', to: '/contact' },
]

// Shown on the pricing pages so the demo rate card is never mistaken for a live offer.
export const PRICING_NOTE =
  'Indicative demo rate card. Final rates live on the server and are managed from the admin pricing module — every estimate and final price is calculated by EV Rescue, never by your browser.'
