import type {
  BookNumber,
  BookOverview,
  DossierEntry,
  GameState,
  HeroId,
  HeroProfile,
} from '../types/horizon';

export const BOOK_DEFAULT_TELEMETRY: Record<
  BookNumber,
  { skyquake_tier: string; active_faction_threat: string }
> = {
  1: {
    skyquake_tier: 'Type-I Acoustic Shear',
    active_faction_threat: 'The Prometheus Directorate',
  },
  2: {
    skyquake_tier: 'Type-II Brane-Resonance Fissure',
    active_faction_threat: 'The Null-Harvest Syndicate (Brane-412)',
  },
  3: {
    skyquake_tier: 'Type-III Singularity Implosion',
    active_faction_threat: 'The Ashen Remnant (Brane-19)',
  },
  4: {
    skyquake_tier: 'Type-IV Exotic Fallout & Chrono-Quake',
    active_faction_threat: 'Brane-7 Mirror Watch & Second Horizon Front',
  },
  5: {
    skyquake_tier: 'Type-V Phantom Silence',
    active_faction_threat: 'The Weaver of the Bower',
  },
  6: {
    skyquake_tier: 'Type-VI Lattice Collapse',
    active_faction_threat: 'Boundary Curator Entropic Snapback',
  },
  7: {
    skyquake_tier: 'Type-Zero Silence',
    active_faction_threat: 'None — Causal Ledger Balanced',
  },
};

export const HERO_PROFILES: HeroProfile[] = [
  {
    id: 'Quentin',
    name: 'Dr. Quentin T. Arancino',
    codename: 'Quirk Quark',
    civilianRole: 'Nuclear Chemist & De Facto Strategist',
    heritage: 'Corsican-American',
    enneagramCore: '5w6 · The Problem Solver',
    stressArrow: '7 (Manic over-engineering under crisis)',
    growthArrow: '8 (Decisive self-sacrifice)',
    hook: 'Architect of the Hadronic Circuit who silently burns parallel realities to keep his wife from fading backward in time.',
    powerBranch: 'Subprotonic Physics',
    powerSummary:
      'Generates an asymptotic freedom field that suspends Color Confinement, splitting nucleons into free quarks at >1,000x nuclear yield.',
    suitName: 'Containment Trench-Coat & Cherenkov Visor',
    signatureMoves: [
      {
        name: 'Asymptotic Pulse',
        description: 'Tight cone of deconfinement that disintegrates incoming ordnance or armor into harmless subatomic dust.',
      },
      {
        name: 'Baryon Anchor',
        description: 'Spikes local strong-force binding energy beneath a target to lock heavy mechs or vehicles in place.',
      },
      {
        name: 'Deconfinement Beam',
        description: 'Blinding blue-white quark-fission lance capable of slicing warship hulls at heavy containment strain.',
      },
    ],
    voiceSummary:
      'Dry, precise, clinical restraint masking bone-deep spousal devotion behind equations and contingencies.',
    specialPassive:
      'Involuntary Boundary Curator telemetry bleeds; starts with full knowledge of the Entropy Ledger.',
    portraitUrl: '/assets/aistudio/quirk-quark-closeup_ebf84b2a.png',
  },
  {
    id: 'Floyd',
    name: 'Floyd G. Washington',
    codename: 'Floton',
    civilianRole: 'Mechanical Engineer & Public Leader',
    heritage: 'Black American',
    enneagramCore: '7w6 · The Path-Finder',
    stressArrow: '1 (Bitter self-criticism when betrayed)',
    growthArrow: '5 (Calm, focused front-line anchor)',
    hook: 'Adrenaline-loving, fiercely honest de jure face of the Watch who shoulders imposter syndrome and devotion to Nova.',
    powerBranch: 'Topological Suture · Photonic Exhaust Valve',
    powerSummary:
      'Vents Hadronic radiative pressure into relativistic hard-light constructs, supersonic prism dashes, and strobe bursts.',
    suitName: 'Solar-Gold Interceptor Suit',
    signatureMoves: [
      {
        name: 'Hard-Light Construct',
        description: 'Condenses photonic exhaust into translucent gold shields, battering rams, or mid-air sky-bridges.',
      },
      {
        name: 'Mach-Prism Dash',
        description: 'Rides a focused laser-wake at supersonic speeds, leaving a shimmering golden afterimage trail.',
      },
      {
        name: 'Flash-Nova',
        description: 'Omnidirectional non-lethal photonic strobe burst that disorients hostiles and scrambles optical sensors.',
      },
    ],
    voiceSummary:
      'Warm, unguarded, rapid-fire enthusiasm; wears his heart completely on his sleeve.',
    portraitUrl: '/assets/aistudio/floton-closeup_4c47dfb8.png',
  },
  {
    id: 'Clara',
    name: 'Prof. Clara Inamori',
    codename: 'Cure-ion',
    civilianRole: 'Academic Physician',
    heritage: 'Iranian-Japanese',
    enneagramCore: '2w1 · The Companion',
    stressArrow: '8 (Defiant refusal to let worlds burn for her)',
    growthArrow: '4 (Accepting vulnerability and her right to live)',
    hook: 'The team’s maternal heart whose QKD healing inverts an equal mass of her own body into backward-moving antiparticles.',
    powerBranch: 'Quantum Chronodynamics (QKD)',
    powerSummary:
      'Forces a patient’s past-state cellular particles forward in time—paid for via equal-mass antiparticle inversion of her own body.',
    suitName: 'Caduceus Cloak & Chrono-Gauntlets',
    signatureMoves: [
      {
        name: 'Chrono-Stasis Bubble',
        description: 'Emerald temporal shell that freezes fatal bleeding or structural collapse in place until rescue arrives.',
      },
      {
        name: 'Retro-Pulse Restoration',
        description: 'Translates healthy past-state cells forward into the present, silently costing her own temporal stability.',
      },
      {
        name: 'Entropy Siphon Touch',
        description: 'Reverses polarity on hostile hardware or ordnance, accelerating localized rust and component fatigue.',
      },
    ],
    voiceSummary:
      'Warm maternal authority and sharp, principled fierceness; hides translucent QKD decay beneath long ivory-and-emerald sleeves.',
    portraitUrl: '/assets/aistudio/cure-ion-closeup_fad28dfa.png',
  },
  {
    id: 'Grant',
    name: 'Sgt. Grant Miller',
    codename: 'Gravostrong',
    civilianRole: 'Military Commander & Single Father',
    heritage: 'Black American',
    enneagramCore: '8w9 · The Bear',
    stressArrow: '5 (Cold hyper-compartmentalization)',
    growthArrow: '2 (Open paternal warmth)',
    hook: 'Stoic tactical anchor whose entire moral compass revolves around keeping his children, Makeisha and LeShawn, safe.',
    powerBranch: 'Topological Suture · Strong-Nuclear & Gravity Confinement',
    powerSummary:
      'Replaces natural color confinement around split quarks and bends local spacetime curvature for tactical suppression.',
    suitName: 'Aegis Juggernaut Rig',
    signatureMoves: [
      {
        name: 'G-Lock',
        description: 'Multiplies localized gravitational pull within a 15-meter radius, pinning armored squads without lethal force.',
      },
      {
        name: 'Singularity Slam',
        description: 'Focused mass-augmentation drop that craters pavement and unleashes a defensive kinetic shockwave.',
      },
      {
        name: 'Eventide Bulwark',
        description: 'Refractive gravitational lens projected from his gauntlets that bends artillery shells and beams into the dirt.',
      },
    ],
    voiceSummary:
      'Low, economical, grounded sentences; immovable calm even when reality fractures.',
    portraitUrl: '/assets/aistudio/gravostrong-closeup_49a93a4b.png',
  },
  {
    id: 'Elias',
    name: 'Elias Piotrowicz',
    codename: 'Electrowicz',
    civilianRole: 'Electrical Engineer',
    heritage: 'Polish-American',
    enneagramCore: '7w8 · The Maverick',
    stressArrow: '1 (Sharp-tongued, cynical perfectionism)',
    growthArrow: '5 (Quiet, steadfast craftsmanship)',
    hook: 'Quick-witted improviser who matches Floyd’s chaotic energy with dark humor to mask growing existential dread.',
    powerBranch: 'Topological Suture · Electromagnetic Grid Regulator',
    powerSummary:
      'Modulates quark charge oscillations across the Circuit while wielding city power grids and hypersonic rail fields.',
    suitName: 'Arc-Runner Jacket',
    signatureMoves: [
      {
        name: 'Railgun Coin-Flick',
        description: 'Accelerates copper slugs or steel bearings along twin EM fields at hypersonic speed to disable weapons.',
      },
      {
        name: 'Faraday Dome',
        description: 'Crackling cage of ionized plasma arcs shielding civilians and electronics from EMPs and lightning.',
      },
      {
        name: 'Mag-Line Swing',
        description: 'Acrobatic traversal along city power grids, steel girders, and magnetic induction rails.',
      },
    ],
    voiceSummary:
      'Punchy, irreverent banter that deflects tension before it can crush morale.',
    portraitUrl: '/assets/aistudio/electrowicz-closeup_5be2630b.png',
  },
  {
    id: 'Nova',
    name: 'Dr. Nova Nhi Truong',
    codename: 'Neutrinova',
    civilianRole: 'Theoretical Physicist',
    heritage: 'Hispanic-Vietnamese',
    enneagramCore: '6w5 · The Guardian',
    stressArrow: '3 (Workaholic over-compensation)',
    growthArrow: '9 (Grounded emotional trust)',
    hook: 'Guarded, brilliant theorist who spots the first neutrino anomalies—and hesitates over her age-gap bond with Floyd.',
    powerBranch: 'Topological Suture · Weak-Force & Neutrino Phase-Shifter',
    powerSummary:
      'Shifts her baryonic cross-section to phase through solid matter and tunnels waste energy across the bulk membrane.',
    suitName: 'Ghost-Phase Shroud',
    signatureMoves: [
      {
        name: 'Weak-Force Phase',
        description: 'Mimics sterile neutrinos to walk effortlessly through concrete walls, vault doors, and incoming gunfire.',
      },
      {
        name: 'Cherenkov Shockwave',
        description: 'Concussive burst of weak-force radiation that fries hostile electronics with minimal structural damage.',
      },
      {
        name: 'Dimensional Sonar',
        description: 'Silent neutrino pulses mapping underground bunkers, trapped survivors, and incoming brane rifts.',
      },
    ],
    voiceSummary:
      'Cautious, analytical, qualifying statements with probabilities and caveats until certain of the math.',
    portraitUrl: '/assets/aistudio/neutrinova-closeup_43efae65.png',
  },
  {
    id: 'Elaine',
    name: 'Elaine Tamimi',
    codename: 'Entangla',
    civilianRole: 'University Librarian',
    heritage: 'British-Arab',
    enneagramCore: '9w1 · The Peacemaker',
    stressArrow: '6 (Psychic overwhelm from dying branes)',
    growthArrow: '3 (Courageous truth-teller)',
    hook: 'Quentin’s childhood best friend with a quiet unrequited love for him and an empathic link across quantum states.',
    powerBranch: 'Topological Suture · Quantum Entanglement Synchronizer',
    powerSummary:
      'Phase-locks all seven nervous systems across fractional picoseconds and senses the agony of dying timelines.',
    suitName: 'Silver-Thread Mantle',
    signatureMoves: [
      {
        name: 'Quantum-Link Comms',
        description: 'Entangles the sensory cortices of all seven teammates for split-second, silent battlefield coordination.',
      },
      {
        name: 'Phase-Swap',
        description: 'Instantaneously transposes two quantum-entangled beacons or teammates across the battlefield.',
      },
      {
        name: 'Decoherence Static',
        description: 'Harmless wave of entanglement interference that scrambles enemy coordination and induces acute vertigo.',
      },
    ],
    voiceSummary:
      'Lyrical warmth, gentle humor, and disarming insight into everyone’s unspoken emotions.',
    portraitUrl: '/assets/aistudio/entangla-closeup_67b78a8a.png',
  },
];

export const BOOKS: BookOverview[] = [
  {
    number: 1,
    title: 'TOWER',
    subtitle: 'The Beacon & The Circuit',
    genreTone: 'Kinetic Public Superheroics & Hidden Costs',
    skyquakeTier: 'Type-I Acoustic Shear',
    skyquakeDescription:
      'High-altitude sonic booms and localized grid blackouts sweeping the North Atlantic—always drawing Prometheus Directorate raiders in their wake.',
    premise:
      'A year after the Picogram Incident, Horizon Watch steps onto the world stage during a collapsing North Atlantic station. Between public rescues, corporate opportunists, and strange acoustic tremors, the Circuit holds—though Quentin’s telemetry keeps logging a faint, unaccounted pulse.',
    keyDilemma:
      'Transparency vs. Stability: share the troubling anomalies buried in the diagnostics, or let the world believe in an effortless miracle.',
    coverUrl: '/assets/aistudio/book-1-tower_7e56dbfa.jpg',
    recommended: true,
  },
  {
    number: 2,
    title: 'POWER',
    subtitle: 'The Escalation',
    genreTone: 'Geopolitical Sci-Fi Thriller',
    skyquakeTier: 'Type-II Brane-Resonance Fissure',
    skyquakeDescription:
      'Glass-shattering harmonic screeches and sudden gravity-inversion pockets tearing across contested airspace.',
    premise:
      'As Horizon Watch’s reputation grows, world powers demand weapons-grade access to their tech while hostile raids breach the upper atmosphere. Pushing the Circuit harder keeps the city standing and Clara steady—yet every overclock leaves the math harder to balance.',
    keyDilemma:
      'Reach vs. Restraint: answer escalating threats with maximum output, or hold the line before an unseen bill comes due.',
    coverUrl: '/assets/aistudio/book-2-power_d4bc2a7a.jpg',
  },
  {
    number: 3,
    title: 'COWER',
    subtitle: 'The Fracture',
    genreTone: 'Paranoid Espionage & Mutiny',
    skyquakeTier: 'Type-III Singularity Implosion',
    skyquakeDescription:
      'Coast-rattling sub-bass shockwaves and localized metric collapses striking straight at fortified Watch facilities.',
    premise:
      'Uninvited arrivals breach the Watch Tower carrying impossible telemetry—and accusations that turn seven allies against one another overnight. With trust fractured and public sanctuaries compromised, Horizon Watch must decide how much truth the team, or the world, can survive.',
    keyDilemma:
      'Loyalty vs. Conscience: preserve the Circuit that binds the team together, or fracture the alliance to face what it has been hiding.',
    coverUrl: '/assets/aistudio/book-3-cower_6b7b5dc6.jpg',
  },
  {
    number: 4,
    title: 'SHOWER',
    subtitle: 'The Fallout',
    genreTone: 'Dystopian Cosmic Noir Survival',
    skyquakeTier: 'Type-IV Exotic Fallout & Chrono-Quake',
    skyquakeDescription:
      'Ground-level spatial rifts drifting over quarantined coastlines, raining petrifying static and brief, disorienting slips in time.',
    premise:
      'Under quarantined skies thick with exotic fallout, splintered factions turn desperate while Clara’s condition grows harder to conceal. Operating out of the public eye, the Watch confronts adversaries across the boundary who know every tactic in their playbook—because they share the same faces.',
    keyDilemma:
      'Survival vs. Recognition: do whatever it takes to protect your own, or extend mercy to reflections shaped by a darker path.',
    coverUrl: '/assets/aistudio/book-4-shower_af2087e9.jpg',
  },
  {
    number: 5,
    title: 'BOWER',
    subtitle: 'The False Sanctuary',
    genreTone: 'Melancholic Surrealism & Tragic Romance',
    skyquakeTier: 'Type-V Phantom Silence',
    skyquakeDescription:
      'An eerie, instrument-baffling stillness where every tremor ceases at once—almost as if the sky itself is holding its breath.',
    premise:
      'Adrift beyond normal telemetry, the Watch stumbles into an impossible pocket of calm where heavy suits come off and old wounds seem to heal on their own. Yet the longer they linger in that timeless quiet, the clearer it becomes that nothing in physics stays free for long.',
    keyDilemma:
      'Sanctuary vs. Reckoning: linger inside a gentle miracle, or shatter the quiet before its hidden price consumes everything outside.',
    coverUrl: '/assets/aistudio/book-5-bower_8e83bf2b.jpg',
  },
  {
    number: 6,
    title: 'FLOWER',
    subtitle: 'The Bloom of Singularity',
    genreTone: 'Operatic Apocalyptic Cosmic Horror',
    skyquakeTier: 'Type-VI Lattice Collapse',
    skyquakeDescription:
      'Continuous planet-wide harmonic thunder as the horizon fractures and unfamiliar skies press inward like closing petals.',
    premise:
      'The sky above the ruined Tower blooms with overlapping horizons as the cumulative debt of seven voices comes due at once. With reality folding inward and no escape left in the equations, Quentin faces one final calculation—and a price only one person can pay.',
    keyDilemma:
      'Memory vs. Closure: leave behind an unspoken trace of what endured, or balance the final equation down to zero.',
    coverUrl: '/assets/aistudio/book-6-flower_02bf0e21.jpg',
  },
  {
    number: 7,
    title: 'DOWER',
    subtitle: 'The Quiet Ledger',
    genreTone: 'Intimate, Bittersweet Epilogue',
    skyquakeTier: 'Type-Zero Silence',
    skyquakeDescription:
      'Unbroken morning skies and ordinary weather—yet an odd sense of weightlessness lingers in the quiet after the storm.',
    premise:
      'After the horizon closes, dawn breaks over a strangely ordinary world where the sirens never sounded. Among familiar strangers going about quiet lives, something small feels missing—an outline in the margins that no archive can quite name.',
    keyDilemma:
      'Inheritance vs. Absence: learning how to live forward when the shape of your peace belongs to someone you cannot quite recall.',
    coverUrl: '/assets/aistudio/book-7-dower_32ff8279.jpg',
  },
];

export const DOSSIER_ENTRIES: DossierEntry[] = [
  {
    id: 'subprotonic-physics',
    category: 'Physics & Mechanics',
    title: 'Subprotonic Physics & Color Deconfinement',
    subtitle: 'Branch I · Asymptotic Freedom & Quark Fission',
    minBook: 1,
    summary:
      'Quirk Quark’s meta-gene suspends Color Confinement inside a localized radius, splitting nucleons into isolated free quarks at >1,000x nuclear fission yield.',
    details:
      'Because 99% of a proton’s rest mass resides in its gluon binding field, subprotonic quark fission releases vast energy—but escaping quarks trigger runaway hadronization cascades and scrape the Planck-scale bulk membrane, causing Skyquakes and Curator telemetry bleeds.',
  },
  {
    id: 'qkd-physics',
    category: 'Physics & Mechanics',
    title: 'Quantum Chronodynamics (QKD)',
    subtitle: 'Branch II · Feynman–Stückelberg Healing Inversion',
    minBook: 1,
    secretRequires: 'qchd_cost',
    summary:
      'Cure-ion restores tissue by translating a patient’s past-state healthy cells forward into the present—paid for by inverting equal bodily mass into backward-moving antiparticles.',
    details:
      'Under Chronodynamic Conservation, each healing act erases a fraction of Clara’s physical presence backward along her worldline. She conceals the translucent patches on her forearms beneath her Caduceus Cloak’s ivory-and-emerald sleeves.',
  },
  {
    id: 'topological-suture',
    category: 'Physics & Mechanics',
    title: 'The Topological Suture & Standard Model Rivets',
    subtitle: 'Year -1 Picogram Incident · 0.4-Nanosecond Slip',
    minBook: 1,
    secretRequires: 'entropy_ledger',
    summary:
      'When Quentin’s 0.4-nanosecond containment slip punctured Earth-Prime’s bulk membrane, the Boundary Curator anchored five Standard Model fields into the five nearest humans.',
    details:
      'Floyd (Photonic Exhaust), Grant (Strong-Nuclear/Gravity Confinement), Elias (EM Regulator), Nova (Weak-Force/Neutrino Shifter), and Elaine (Entanglement Synchronizer) are living structural rivets keeping Earth-Prime from unzipping—repurposed by Quentin into the Hadronic Circuit.',
  },
  {
    id: 'entropy-ledger',
    category: 'Physics & Mechanics',
    title: 'The Hadronic Circuit & Interuniversal Entropy Tax',
    subtitle: 'Classified Topology · Finite-Volume Causal Lattice',
    minBook: 1,
    secretRequires: 'entropy_ledger',
    summary:
      'The seven-node Circuit siphons low-entropy order across neighboring branes in the Causal Lattice to exert forward temporal pressure on Clara’s particles.',
    details:
      'Every megajoule anchoring Clara accelerates the thermodynamic heat death of adjacent branes. Uninhabited timelines exhaust first; sustained operation drains populated worlds and escalates Skyquake intensity.',
  },
  {
    id: 'skyquake-escalation',
    category: 'Physics & Mechanics',
    title: 'Bulk-Acoustic Resonances (Skyquakes)',
    subtitle: 'Types I–VI & Type-Zero Restoration',
    minBook: 1,
    summary:
      'Thunderous booms and localized distortions from clear skies caused when the Planck-scale bulk membrane vibrates like a plucked drumhead.',
    details:
      'Escalates from Type-I Acoustic Shears (Book I) and Type-II Harpoon Fissures (Book II) to Type-III Singularity Implosions (Book III), Type-IV Chrono-Quakes (Book IV), Type-V Phantom Silence (Book V), Type-VI Lattice Collapse (Book VI), and Type-Zero Silence (Book VII).',
  },
  {
    id: 'boundary-curator',
    category: 'Multiversal Entities',
    title: 'The Boundary Curator',
    subtitle: 'Non-Baryonic Bulk-Membrane Intelligence',
    minBook: 1,
    secretRequires: 'entropy_ledger',
    summary:
      'An indifferent, ultra-dimensional topological organism woven natively into the Planck membranes separating branes—completely undetectable by human apparatus.',
    details:
      'Not magic or divine: it is the physical immune system enforcing the Bulk Quarantine. Only Quentin receives agonizing, non-linguistic sensory bleeds from its Entropy Ledger whenever his quark fission scrapes the membrane.',
  },
  {
    id: 'makeisha-leshawn',
    category: 'Civilian Anchors',
    title: 'Makeisha & LeShawn Miller',
    subtitle: 'Sgt. Grant Miller’s Children',
    minBook: 1,
    summary:
      'Grant’s older daughter and younger son, raised around military postings, who anchor his tactical pragmatism to human stakes.',
    details:
      'Makeisha (6w5) watches over her younger brother with quiet vigilance, while LeShawn (9w1) sketches the skies outside every safehouse. Protecting their childhood drives Grant’s hardest compromises.',
  },
  {
    id: 'evelyn-vance',
    category: 'Civilian Anchors',
    title: 'Director Evelyn Vance',
    subtitle: 'UN / Global Hadronic Oversight Liaison · 1w2',
    minBook: 1,
    summary:
      'Silver-haired former particle physicist turned diplomat who acts as the Watch’s primary institutional handler.',
    details:
      'Pragmatic and genuinely invested in Earth-Prime stability, Evelyn respects Quentin’s rigor, indulges Floyd’s publicity instincts, and spars with Grant over jurisdiction until the Cower leak forces her loyalties into conflict.',
  },
  {
    id: 'aris-thorne',
    category: 'Civilian Anchors',
    title: 'Dr. Aris Thorne',
    subtitle: 'Chief of Oncological & Isotope Medicine · 2w3',
    minBook: 1,
    summary:
      'Clara’s former doctoral advisor and department chair who treated her after the Year -2 Catalyst Incident.',
    details:
      'Warm, observant, and deeply suspicious of Quentin’s "experimental stabilizer," Dr. Thorne serves as Clara’s tether to conventional clinical medicine.',
  },
  {
    id: 'kasia-piotrowicz',
    category: 'Civilian Anchors',
    title: 'Kasia Piotrowicz',
    subtitle: 'Medical Resident · Elias’s Younger Sister',
    minBook: 1,
    summary:
      'Sharp-tongued physician in Chicago/Warsaw who matches Elias’s Polish-English banter beat for beat.',
    details:
      'Her late-night video calls keep Elias grounded—and force him to keep cracking jokes even in the bleakest days so she never hears panic in his voice.',
  },
  {
    id: 'prometheus-directorate',
    category: 'Earth-Prime Factions',
    title: 'The Prometheus Directorate',
    subtitle: 'General Marcus Vance-Kerr · Black-Ops Defense Consortium',
    minBook: 1,
    summary:
      'A military-industrial consortium determined to isolate Quentin’s asymptotic freedom field as a strategic thermonuclear deterrent.',
    details:
      'Led by General Marcus Vance-Kerr (3w4), Prometheus monitors Type-I Skyquake blackouts to raid particle labs in Tower, deploys acoustic lures and trackers in Power, and leads the manhunt in Cower and Shower.',
  },
  {
    id: 'scavenger-syndicate',
    category: 'Multiversal Entities',
    title: 'The Null-Harvest Syndicate',
    subtitle: 'Vaelen of Brane-412',
    minBook: 2,
    summary:
      'Dimensional scavengers from a high-entropy dying brane who fire harpoons into Earth-Prime’s membrane, triggering Type-II Skyquakes.',
    details:
      'Desperate survivors riding the acoustic fissures down into cities to strip-mine particle colliders and isotope reserves for their own collapsing atmosphere.',
  },
  {
    id: 'ashen-remnant',
    category: 'Multiversal Entities',
    title: 'The Ashen Remnant (Brane-19)',
    subtitle: 'Commander Sera Vane · Forty Survivors',
    minBook: 3,
    summary:
      'The last forty survivors of a populated parallel Earth whose sun suffered premature core collapse during Power.',
    details:
      'Detonating Type-III Singularity Skyquakes, Commander Sera Vane breaches the Watch Tower not to conquer Earth-Prime, but to broadcast the Entropy Ledger and confront the architects of her world’s death.',
  },
  {
    id: 'second-horizon-front',
    category: 'Earth-Prime Factions',
    title: 'The Second Horizon Front',
    subtitle: 'Post-Leak Insurgency & Anti-Watch Movement',
    minBook: 3,
    summary:
      'Formed after the Entropy Ledger leaks, uniting terrified civilians and radicalized physicists against the Watch.',
    details:
      'As Type-IV Exotic Fallout Skyquakes scar coastal cities during Shower, the Front treats every tremor as cosmic judgment and sabotages civil defense grids.',
  },
  {
    id: 'mirror-watch',
    category: 'Multiversal Entities',
    title: 'The Mirror Watch (Brane-7)',
    subtitle: 'Mirror-Quentin (5w4) & Mirror-Elaine',
    minBook: 4,
    summary:
      'Parallel counterparts from a timeline where Mirror-Clara faded out of existence during the Year -2 Catalyst Incident.',
    details:
      'Hollow-eyed and ruthless, Mirror-Quentin fires Type-IV Chrono-Quake artillery across branes during Surgical Pruning raids—while Mirror-Elaine secretly begs Earth-Prime’s Elaine to protect Clara at all costs.',
  },
  {
    id: 'weaver-of-the-bower',
    category: 'Multiversal Entities',
    title: 'The Weaver of the Bower',
    subtitle: 'Symbiotic-Parasitic Topological Organism',
    minBook: 5,
    summary:
      'A non-malicious organism inhabiting an Einstein–Rosen cul-de-sac in a blind spot of the Bulk Quarantine.',
    details:
      'Its inverted entropy gradient naturally stabilizes Clara and acts as a Type-V Phantom Silence muffler—secretly using the dormant Hadronic Circuit as a taproot to starve surrounding branes without tripping Curator alarms.',
  },
];

export function createInitialGameState(
  heroId: HeroId,
  bookNumber: BookNumber
): GameState {
  const hero = HERO_PROFILES.find((h) => h.id === heroId) ?? HERO_PROFILES[0];
  const book = BOOKS.find((b) => b.number === bookNumber) ?? BOOKS[0];
  const bookTelemetry = BOOK_DEFAULT_TELEMETRY[bookNumber];

  const baseEnneagram: Record<HeroId, string> = {
    Quentin: '5w6 (Baseline)',
    Floyd: '7w6 (Baseline)',
    Clara: '2w1 (Baseline)',
    Grant: '8w9 (Baseline)',
    Elias: '7w8 (Baseline)',
    Nova: '6w5 (Baseline)',
    Elaine: '9w1 (Baseline)',
  };

  if (bookNumber === 1) {
    return {
      meta: {
        book_number: 1,
        book_title: book.title,
        chapter_beat: 'Act I · Crucible Activation & North Atlantic Skyquake',
        location: 'Watch Tower — North Atlantic Rig',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 92,
        clara_chronodynamic_stability: 94,
        entropy_debt: 8,
        circuit_cohesion: 88,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: heroId === 'Quentin',
        pov_knows_clara_qchd_cost: heroId === 'Quentin' || heroId === 'Clara',
        team_knows_entropy_ledger: false,
        public_trust_rating: 92,
        prometheus_telemetry_compromised: false,
        quentin_erased: false,
      },
      enneagram_states: baseEnneagram,
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 95,
        Floyd_Nova_Bond: 55,
        Team_Trust_In_Quentin: 88,
        Grant_Kids_Safety: 96,
        phantom_echo_score: 50,
      },
    };
  }

  if (bookNumber === 2) {
    return {
      meta: {
        book_number: 2,
        book_title: book.title,
        chapter_beat: 'Act I · Diplomatic Pressure & Harpoon Skyquake',
        location: 'Watch Tower — UN Oversight Briefing Deck',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 78,
        clara_chronodynamic_stability: 84,
        entropy_debt: 34,
        circuit_cohesion: 76,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: heroId === 'Quentin',
        pov_knows_clara_qchd_cost: heroId === 'Quentin' || heroId === 'Clara',
        team_knows_entropy_ledger: false,
        public_trust_rating: 74,
        prometheus_telemetry_compromised: true,
        quentin_erased: false,
      },
      enneagram_states: {
        ...baseEnneagram,
        Nova: '6w5 (Stress → 3)',
      },
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 88,
        Floyd_Nova_Bond: 68,
        Team_Trust_In_Quentin: 74,
        Grant_Kids_Safety: 84,
        phantom_echo_score: 54,
      },
    };
  }

  if (bookNumber === 3) {
    return {
      meta: {
        book_number: 3,
        book_title: book.title,
        chapter_beat: 'Act I · The Brane-19 Singularity Breach',
        location: 'Watch Tower — Lower Containment Core',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 64,
        clara_chronodynamic_stability: 70,
        entropy_debt: 54,
        circuit_cohesion: 42,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: true,
        pov_knows_clara_qchd_cost: true,
        team_knows_entropy_ledger: true,
        public_trust_rating: 25,
        prometheus_telemetry_compromised: true,
        quentin_erased: false,
      },
      enneagram_states: {
        Quentin: '5w6 (Baseline)',
        Floyd: '7w6 (Stress → 1)',
        Clara: '2w1 (Stress → 8)',
        Grant: '8w9 (Baseline)',
        Elias: '7w8 (Stress → 1)',
        Nova: '6w5 (Stress → 3)',
        Elaine: '9w1 (Stress → 6)',
      },
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 62,
        Floyd_Nova_Bond: 66,
        Team_Trust_In_Quentin: 28,
        Grant_Kids_Safety: 70,
        phantom_echo_score: 58,
      },
    };
  }

  if (bookNumber === 4) {
    return {
      meta: {
        book_number: 4,
        book_title: book.title,
        chapter_beat: 'Act I · Exotic Fallout & Brane-7 Infiltration',
        location: 'The Blindspot — Sub-Subway Safehouse',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 52,
        clara_chronodynamic_stability: 48,
        entropy_debt: 76,
        circuit_cohesion: 58,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: true,
        pov_knows_clara_qchd_cost: true,
        team_knows_entropy_ledger: true,
        public_trust_rating: 12,
        prometheus_telemetry_compromised: true,
        quentin_erased: false,
      },
      enneagram_states: {
        Quentin: '5w6 (Stress → 7)',
        Floyd: '7w6 (Stress → 1)',
        Clara: '2w1 (Baseline)',
        Grant: '8w9 (Stress → 5)',
        Elias: '7w8 (Stress → 1)',
        Nova: '6w5 (Growth → 9)',
        Elaine: '9w1 (Stress → 6)',
      },
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 78,
        Floyd_Nova_Bond: 86,
        Team_Trust_In_Quentin: 48,
        Grant_Kids_Safety: 56,
        phantom_echo_score: 65,
      },
    };
  }

  if (bookNumber === 5) {
    return {
      meta: {
        book_number: 5,
        book_title: book.title,
        chapter_beat: 'Act I · Week Six in the Cul-de-Sac',
        location: 'The Bower — Einstein–Rosen Valley',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 96,
        clara_chronodynamic_stability: 98,
        entropy_debt: 82,
        circuit_cohesion: 88,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: true,
        pov_knows_clara_qchd_cost: true,
        team_knows_entropy_ledger: true,
        public_trust_rating: 10,
        prometheus_telemetry_compromised: false,
        quentin_erased: false,
      },
      enneagram_states: {
        Quentin: '5w6 (Baseline)',
        Floyd: '7w6 (Growth → 5)',
        Clara: '2w1 (Growth → 4)',
        Grant: '8w9 (Growth → 2)',
        Elias: '7w8 (Growth → 5)',
        Nova: '6w5 (Growth → 9)',
        Elaine: '9w1 (Growth → 3)',
      },
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 98,
        Floyd_Nova_Bond: 92,
        Team_Trust_In_Quentin: 72,
        Grant_Kids_Safety: 96,
        phantom_echo_score: 76,
      },
    };
  }

  if (bookNumber === 6) {
    return {
      meta: {
        book_number: 6,
        book_title: book.title,
        chapter_beat: 'Act I · The Entropic Snapback',
        location: 'Blooming Singularity — Ruined Watch Tower',
        pov_hero: `${hero.name} (${hero.codename})`,
        pov_hero_id: heroId,
        turn_count: 1,
        skyquake_tier: bookTelemetry.skyquake_tier,
        active_faction_threat: bookTelemetry.active_faction_threat,
      },
      core_meters: {
        subprotonic_containment: 38,
        clara_chronodynamic_stability: 32,
        entropy_debt: 96,
        circuit_cohesion: 90,
      },
      knowledge_flags: {
        pov_knows_entropy_ledger: true,
        pov_knows_clara_qchd_cost: true,
        team_knows_entropy_ledger: true,
        public_trust_rating: 5,
        prometheus_telemetry_compromised: false,
        quentin_erased: false,
      },
      enneagram_states: {
        Quentin: '5w6 (Growth → 8)',
        Floyd: '7w6 (Growth → 5)',
        Clara: '2w1 (Stress → 8)',
        Grant: '8w9 (Growth → 2)',
        Elias: '7w8 (Growth → 5)',
        Nova: '6w5 (Growth → 9)',
        Elaine: '9w1 (Growth → 3)',
      },
      relationship_and_echo_matrix: {
        Quentin_Clara_Bond: 100,
        Floyd_Nova_Bond: 95,
        Team_Trust_In_Quentin: 84,
        Grant_Kids_Safety: 45,
        phantom_echo_score: 82,
      },
    };
  }

  // Book VII: DOWER
  return {
    meta: {
      book_number: 7,
      book_title: book.title,
      chapter_beat: 'Epilogue · The Quiet Ledger',
      location:
        heroId === 'Quentin'
          ? 'Event Horizon — Zero-Sum Inversion Core'
          : 'Earth-Prime — Restored Morning',
      pov_hero:
        heroId === 'Quentin'
          ? 'The Unanchored Constant'
          : `${hero.name}`,
      pov_hero_id: heroId,
      turn_count: 1,
      skyquake_tier: bookTelemetry.skyquake_tier,
      active_faction_threat: bookTelemetry.active_faction_threat,
    },
    core_meters: {
      subprotonic_containment: 100,
      clara_chronodynamic_stability: 100,
      entropy_debt: 0,
      circuit_cohesion: 100,
    },
    knowledge_flags: {
      pov_knows_entropy_ledger: heroId === 'Quentin',
      pov_knows_clara_qchd_cost: heroId === 'Quentin',
      team_knows_entropy_ledger: false,
      public_trust_rating: 100,
      prometheus_telemetry_compromised: false,
      quentin_erased: heroId !== 'Quentin',
    },
    enneagram_states: {
      Quentin: '5w6 (Growth → 8)',
      Floyd: '7w6 (Growth → 5)',
      Clara: '2w1 (Growth → 4)',
      Grant: '8w9 (Growth → 2)',
      Elias: '7w8 (Growth → 5)',
      Nova: '6w5 (Growth → 9)',
      Elaine: '9w1 (Growth → 3)',
    },
    relationship_and_echo_matrix: {
      Quentin_Clara_Bond: 100,
      Floyd_Nova_Bond: 92,
      Team_Trust_In_Quentin: 90,
      Grant_Kids_Safety: 100,
      phantom_echo_score: 84,
    },
  };
}
