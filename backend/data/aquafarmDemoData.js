/*
 * AquaFarm AI - DEMO DATA
 * All records below are illustrative sample data.
 * Do not present them as live measurements or market quotations.
 */

export const demoPonds = [
  {
    id: "DEMO-POND-001",
    name: "Demo Pond A",
    species: "Vannamei Shrimp",
    cultureStage: "Grow-out",
    area: "1 acre",
    location: "Bhimavaram, Andhra Pradesh",
    isDemo: true,
    waterQuality: {
      ph: 8.8,
      temperature: 32,
      ammonia: 0.5,
      dissolvedOxygen: 3.2,
      salinity: 15
    }
  },
  {
    id: "DEMO-POND-002",
    name: "Demo Pond B",
    species: "Vannamei Shrimp",
    cultureStage: "Grow-out",
    area: "1.5 acres",
    location: "Bhimavaram, Andhra Pradesh",
    isDemo: true,
    waterQuality: {
      ph: 7.8,
      temperature: 29,
      ammonia: 0.1,
      dissolvedOxygen: 5.5,
      salinity: 12
    }
  }
];

export const demoWaterReports = [
  {
    id: "DEMO-REPORT-001",
    pondId: "DEMO-POND-001",
    reportDate: "2026-12-20",
    isDemo: true,
    parameters: {
      ph: 8.8,
      temperature: 32,
      ammonia: 0.5,
      dissolvedOxygen: 3.2,
      salinity: 15
    },
    status: "Sample report - needs expert interpretation"
  },
  {
    id: "DEMO-REPORT-002",
    pondId: "DEMO-POND-002",
    reportDate: "2026-12-21",
    isDemo: true,
    parameters: {
      ph: 7.8,
      temperature: 29,
      ammonia: 0.1,
      dissolvedOxygen: 5.5,
      salinity: 12
    },
    status: "Sample report - needs expert interpretation"
  }
];

export const demoDailyLogs = [
  {
    id: "DEMO-LOG-001",
    pondId: "DEMO-POND-001",
    date: "2026-12-20",
    activity: "Feed given",
    notes: "Sample feeding record",
    isDemo: true
  },
  {
    id: "DEMO-LOG-002",
    pondId: "DEMO-POND-001",
    date: "2026-12-21",
    activity: "Water quality checked",
    notes: "Sample water observation",
    isDemo: true
  },
  {
    id: "DEMO-LOG-003",
    pondId: "DEMO-POND-002",
    date: "2026-12-21",
    activity: "Pond inspection",
    notes: "Sample pond inspection",
    isDemo: true
  }
];

export const demoCalendarEvents = [
  {
    id: "DEMO-EVENT-001",
    title: "Water quality check",
    date: "2026-12-23",
    pondId: "DEMO-POND-001",
    isDemo: true
  },
  {
    id: "DEMO-EVENT-002",
    title: "Feed stock check",
    date: "2026-12-24",
    pondId: "DEMO-POND-002",
    isDemo: true
  },
  {
    id: "DEMO-EVENT-003",
    title: "Sample pond inspection",
    date: "2026-12-26",
    pondId: "DEMO-POND-001",
    isDemo: true
  }
];

export const demoMarketPrices = [
  {
    id: "DEMO-PRICE-001",
    species: "Vannamei Shrimp",
    count: "30 count",
    pricePerKgINR: null,
    location: "Andhra Pradesh",
    note: "Demo price - enter a verified buyer quotation",
    isDemo: true
  },
  {
    id: "DEMO-PRICE-002",
    species: "Vannamei Shrimp",
    count: "40 count",
    pricePerKgINR: null,
    location: "Andhra Pradesh",
    note: "Demo price - enter a verified buyer quotation",
    isDemo: true
  },
  {
    id: "DEMO-PRICE-003",
    species: "Vannamei Shrimp",
    count: "50 count",
    pricePerKgINR: null,
    location: "Andhra Pradesh",
    note: "Demo price - enter a verified buyer quotation",
    isDemo: true
  },
  {
    id: "DEMO-PRICE-004",
    species: "Vannamei Shrimp",
    count: "60 count",
    pricePerKgINR: null,
    location: "Andhra Pradesh",
    note: "Demo price - enter a verified buyer quotation",
    isDemo: true
  }
];

export const demoSchemes = [
  {
    id: "SCHEME-001",
    name: "Pradhan Mantri Matsya Sampada Yojana (PMMSY)",
    url: "https://pmmsy.dof.gov.in/",
    isDemo: false
  },
  {
    id: "SCHEME-002",
    name: "Pradhan Mantri Matsya Kisan Samridhi Sah-Yojana",
    url: "https://dof.gov.in/schemes/pmmkssy",
    isDemo: false
  },
  {
    id: "SCHEME-003",
    name: "National Fisheries Digital Platform",
    url: "https://nfdp.dof.gov.in/nfdp/",
    isDemo: false
  },
  {
    id: "SCHEME-004",
    name: "Andhra Pradesh Fisheries Department",
    url: "https://www.fisheries.ap.gov.in/",
    isDemo: false
  },
  {
    id: "SCHEME-005",
    name: "National Fisheries Development Board",
    url: "https://nfdb.gov.in/",
    isDemo: false
  }
];

export const demoNearbyServices = [
  {
    id: "DEMO-SERVICE-001",
    name: "Sample Fisheries Support Centre",
    category: "Fisheries office",
    location: "Bhimavaram, Andhra Pradesh",
    contact: "Not available",
    isDemo: true
  },
  {
    id: "DEMO-SERVICE-002",
    name: "Sample Aquaculture Water Testing Lab",
    category: "Water testing laboratory",
    location: "Bhimavaram, Andhra Pradesh",
    contact: "Not available",
    isDemo: true
  },
  {
    id: "DEMO-SERVICE-003",
    name: "Sample Aquaculture Feed Supplier",
    category: "Feed supplier",
    location: "Bhimavaram, Andhra Pradesh",
    contact: "Not available",
    isDemo: true
  },
  {
    id: "DEMO-SERVICE-004",
    name: "Sample Aquaculture Expert",
    category: "Expert support",
    location: "Bhimavaram, Andhra Pradesh",
    contact: "Not available",
    isDemo: true
  }
];

export const demoAssistantExamples = [
  {
    id: "DEMO-AI-001",
    question: "Why should I monitor dissolved oxygen?",
    answer: "Dissolved oxygen is important for shrimp health. Check it regularly, especially during early morning hours. Compare the reading with guidance for your species and culture stage.",
    isDemo: true
  },
  {
    id: "DEMO-AI-002",
    question: "What should I do when water readings change?",
    answer: "Recheck the measurement, record the time and pond conditions, and consult an aquaculture expert before making major water-treatment changes.",
    isDemo: true
  }
];
