/**
 * Smart Diagram Generator
 *
 * Generates context-aware diagrams based on the topic and domain.
 * Deterministic — no AI calls. Uses keyword matching to select
 * the right diagram type and build relevant elements.
 */

interface DiagramElement {
  id: string;
  type: "box" | "arrow" | "text" | "group" | "icon";
  label: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
  connectedTo?: string[];
}

interface Diagram {
  title: string;
  diagramType: string;
  elements: DiagramElement[];
  description: string;
}

// ── Keyword → diagram type mapping ──────────────────────────────

interface TopicPattern {
  keywords: string[];
  diagramType: string;
  generator: (concept: string) => Diagram;
}

const TOPIC_PATTERNS: TopicPattern[] = [
  // Memory / data structures
  {
    keywords: ["memory", "stack", "heap", "allocation", "pointer", "ownership", "borrow", "reference", "variable"],
    diagramType: "memory_layout",
    generator: generateMemoryDiagram,
  },
  // Networking / HTTP / API
  {
    keywords: ["http", "api", "request", "response", "client", "server", "rest", "endpoint", "fetch", "websocket", "tcp", "udp", "network", "dns"],
    diagramType: "sequence",
    generator: generateSequenceDiagram,
  },
  // Architecture / infrastructure
  {
    keywords: ["docker", "container", "kubernetes", "nginx", "server", "database", "microservice", "deploy", "infrastructure", "cloud", "load balancer", "cache", "cdn"],
    diagramType: "architecture",
    generator: generateArchitectureDiagram,
  },
  // Hierarchy / OOP / inheritance
  {
    keywords: ["class", "inherit", "hierarchy", "dom", "tree", "file system", "directory", "struct", "enum", "type", "interface", "taxonomy", "parent", "child"],
    diagramType: "tree",
    generator: generateTreeDiagram,
  },
  // Security / auth
  {
    keywords: ["security", "auth", "permission", "encrypt", "hash", "ssl", "tls", "certificate", "firewall", "ssh", "key", "token", "oauth", "jwt"],
    diagramType: "flowchart",
    generator: generateSecurityFlowDiagram,
  },
  // ML / AI / data pipeline
  {
    keywords: ["machine learning", "neural", "model", "training", "data", "pipeline", "feature", "classification", "regression", "prediction", "tensor", "gradient", "epoch", "loss"],
    diagramType: "flowchart",
    generator: generateMLPipelineDiagram,
  },
  // Algorithm / logic / control flow
  {
    keywords: ["algorithm", "sort", "search", "loop", "condition", "if", "while", "function", "recursion", "iteration", "binary", "complexity", "big o"],
    diagramType: "flowchart",
    generator: generateAlgorithmFlowDiagram,
  },
  // Concepts / relationships
  {
    keywords: ["concept", "relationship", "pattern", "principle", "design", "paradigm", "compare", "difference", "versus", "vs"],
    diagramType: "concept_map",
    generator: generateConceptMapDiagram,
  },
];

// ── Generator functions ─────────────────────────────────────────

function generateMemoryDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Memory Layout: ${topic}`,
    diagramType: "memory_layout",
    elements: [
      { id: "g1", type: "group", label: "Stack", x: 30, y: 30, width: 180, height: 200, color: "cyan" },
      { id: "e1", type: "box", label: "main()", x: 50, y: 60, width: 140, height: 36, color: "cyan" },
      { id: "e2", type: "box", label: `let x: ${topic}`, x: 50, y: 106, width: 140, height: 36, color: "cyan" },
      { id: "e3", type: "box", label: "ptr → heap", x: 50, y: 152, width: 140, height: 36, color: "gold" },
      { id: "g2", type: "group", label: "Heap", x: 250, y: 30, width: 180, height: 200, color: "violet" },
      { id: "e4", type: "box", label: `[data: ${topic}]`, x: 270, y: 80, width: 140, height: 50, color: "violet" },
      { id: "e5", type: "box", label: "metadata", x: 270, y: 145, width: 140, height: 36, color: "violet" },
      { id: "a1", type: "arrow", label: "points to", x: 190, y: 170, connectedTo: ["e3", "e4"] },
    ],
    description: `Memory layout showing how ${topic} values are stored on the stack with heap-allocated data.`,
  };
}

function generateSequenceDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Sequence: ${topic}`,
    diagramType: "sequence",
    elements: [
      { id: "e1", type: "box", label: "Client", x: 50, y: 30, width: 100, height: 40, color: "green" },
      { id: "e2", type: "box", label: "Server", x: 220, y: 30, width: 100, height: 40, color: "cyan" },
      { id: "e3", type: "box", label: "Database", x: 390, y: 30, width: 100, height: 40, color: "violet" },
      { id: "a1", type: "arrow", label: `${topic} Request`, x: 100, y: 100, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "Query", x: 270, y: 140, connectedTo: ["e2", "e3"] },
      { id: "a3", type: "arrow", label: "Result", x: 340, y: 180, connectedTo: ["e3", "e2"] },
      { id: "a4", type: "arrow", label: "Response (JSON)", x: 170, y: 220, connectedTo: ["e2", "e1"] },
      { id: "t1", type: "text", label: `${topic} lifecycle`, x: 180, y: 270 },
    ],
    description: `Sequence diagram showing the ${topic} request-response flow between client, server, and database.`,
  };
}

function generateArchitectureDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Architecture: ${topic}`,
    diagramType: "architecture",
    elements: [
      { id: "g1", type: "group", label: "Frontend", x: 20, y: 20, width: 460, height: 80, color: "gold" },
      { id: "e1", type: "box", label: "Browser / UI", x: 40, y: 45, width: 130, height: 40, color: "gold" },
      { id: "e2", type: "box", label: "API Client", x: 200, y: 45, width: 130, height: 40, color: "gold" },
      { id: "g2", type: "group", label: "Backend", x: 20, y: 120, width: 460, height: 80, color: "cyan" },
      { id: "e3", type: "box", label: `${topic} Service`, x: 40, y: 145, width: 130, height: 40, color: "cyan" },
      { id: "e4", type: "box", label: "Auth Layer", x: 200, y: 145, width: 130, height: 40, color: "green" },
      { id: "e5", type: "box", label: "Cache", x: 360, y: 145, width: 100, height: 40, color: "rose" },
      { id: "g3", type: "group", label: "Storage", x: 20, y: 220, width: 460, height: 80, color: "violet" },
      { id: "e6", type: "box", label: "Database", x: 40, y: 245, width: 130, height: 40, color: "violet" },
      { id: "e7", type: "box", label: "File Store", x: 200, y: 245, width: 130, height: 40, color: "violet" },
    ],
    description: `System architecture for ${topic} showing the three-tier separation: frontend, backend services, and storage layer.`,
  };
}

function generateTreeDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Hierarchy: ${topic}`,
    diagramType: "tree",
    elements: [
      { id: "e1", type: "box", label: topic, x: 180, y: 30, width: 140, height: 40, color: "gold" },
      { id: "e2", type: "box", label: "Type A", x: 60, y: 110, width: 120, height: 36, color: "cyan" },
      { id: "e3", type: "box", label: "Type B", x: 220, y: 110, width: 120, height: 36, color: "green" },
      { id: "e4", type: "box", label: "Type C", x: 380, y: 110, width: 120, height: 36, color: "violet" },
      { id: "e5", type: "box", label: "Subtype A1", x: 20, y: 185, width: 110, height: 32, color: "cyan" },
      { id: "e6", type: "box", label: "Subtype A2", x: 145, y: 185, width: 110, height: 32, color: "cyan" },
      { id: "e7", type: "box", label: "Subtype B1", x: 270, y: 185, width: 110, height: 32, color: "green" },
      { id: "a1", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e3"] },
      { id: "a3", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e4"] },
    ],
    description: `Inheritance/hierarchy tree showing the ${topic} type system and its subtypes.`,
  };
}

function generateSecurityFlowDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Security Flow: ${topic}`,
    diagramType: "flowchart",
    elements: [
      { id: "e1", type: "box", label: "User Request", x: 50, y: 30, width: 140, height: 40, color: "green" },
      { id: "e2", type: "box", label: `${topic} Check`, x: 50, y: 110, width: 140, height: 40, color: "gold" },
      { id: "e3", type: "box", label: "Authorized ✓", x: 250, y: 80, width: 130, height: 36, color: "green" },
      { id: "e4", type: "box", label: "Denied ✗", x: 250, y: 140, width: 130, height: 36, color: "rose" },
      { id: "e5", type: "box", label: "Access Resource", x: 430, y: 80, width: 130, height: 36, color: "cyan" },
      { id: "e6", type: "box", label: "Log & Alert", x: 430, y: 140, width: 130, height: 36, color: "rose" },
      { id: "a1", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "pass", x: 0, y: 0, connectedTo: ["e2", "e3"] },
      { id: "a3", type: "arrow", label: "fail", x: 0, y: 0, connectedTo: ["e2", "e4"] },
      { id: "a4", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e3", "e5"] },
    ],
    description: `Security flow for ${topic}: request → validation → authorize or deny with logging.`,
  };
}

function generateMLPipelineDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `ML Pipeline: ${topic}`,
    diagramType: "flowchart",
    elements: [
      { id: "e1", type: "box", label: "Raw Data", x: 50, y: 100, width: 110, height: 40, color: "violet" },
      { id: "e2", type: "box", label: "Preprocessing", x: 195, y: 100, width: 120, height: 40, color: "cyan" },
      { id: "e3", type: "box", label: "Feature Eng.", x: 350, y: 100, width: 120, height: 40, color: "gold" },
      { id: "e4", type: "box", label: `Train ${topic}`, x: 195, y: 185, width: 120, height: 40, color: "green" },
      { id: "e5", type: "box", label: "Evaluate", x: 350, y: 185, width: 120, height: 40, color: "rose" },
      { id: "e6", type: "box", label: "Deploy", x: 505, y: 185, width: 100, height: 40, color: "green" },
      { id: "a1", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e2", "e3"] },
      { id: "a3", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e3", "e4"] },
      { id: "a4", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e4", "e5"] },
    ],
    description: `ML pipeline for ${topic}: data collection → preprocessing → feature engineering → training → evaluation → deployment.`,
  };
}

function generateAlgorithmFlowDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Algorithm: ${topic}`,
    diagramType: "flowchart",
    elements: [
      { id: "e1", type: "box", label: "Start", x: 180, y: 20, width: 100, height: 36, color: "green" },
      { id: "e2", type: "box", label: "Initialize", x: 180, y: 80, width: 100, height: 36, color: "cyan" },
      { id: "e3", type: "box", label: `Check ${topic}`, x: 160, y: 145, width: 140, height: 40, color: "gold" },
      { id: "e4", type: "box", label: "Process", x: 50, y: 220, width: 110, height: 36, color: "cyan" },
      { id: "e5", type: "box", label: "Update State", x: 50, y: 280, width: 110, height: 36, color: "violet" },
      { id: "e6", type: "box", label: "Return Result", x: 300, y: 220, width: 120, height: 36, color: "green" },
      { id: "a1", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "", x: 0, y: 0, connectedTo: ["e2", "e3"] },
      { id: "a3", type: "arrow", label: "continue", x: 0, y: 0, connectedTo: ["e3", "e4"] },
      { id: "a4", type: "arrow", label: "done", x: 0, y: 0, connectedTo: ["e3", "e6"] },
    ],
    description: `Algorithm flow for ${topic}: initialize → check condition → process/update in loop → return result.`,
  };
}

function generateConceptMapDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: `Concept Map: ${topic}`,
    diagramType: "concept_map",
    elements: [
      { id: "e1", type: "box", label: topic, x: 180, y: 100, width: 150, height: 50, color: "gold" },
      { id: "e2", type: "box", label: "Benefits", x: 30, y: 30, width: 110, height: 36, color: "green" },
      { id: "e3", type: "box", label: "Use Cases", x: 380, y: 30, width: 110, height: 36, color: "cyan" },
      { id: "e4", type: "box", label: "Challenges", x: 30, y: 200, width: 110, height: 36, color: "rose" },
      { id: "e5", type: "box", label: "Related", x: 380, y: 200, width: 110, height: 36, color: "violet" },
      { id: "a1", type: "arrow", label: "provides", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "applied in", x: 0, y: 0, connectedTo: ["e1", "e3"] },
      { id: "a3", type: "arrow", label: "faces", x: 0, y: 0, connectedTo: ["e1", "e4"] },
      { id: "a4", type: "arrow", label: "connects to", x: 0, y: 0, connectedTo: ["e1", "e5"] },
    ],
    description: `Concept map showing ${topic} and its relationships: benefits, use cases, challenges, and related concepts.`,
  };
}

// ── Default fallback ────────────────────────────────────────────

function generateDefaultDiagram(concept: string): Diagram {
  const topic = extractTopic(concept);
  return {
    title: topic,
    diagramType: "flowchart",
    elements: [
      { id: "e1", type: "box", label: "Input / Context", x: 50, y: 50, width: 140, height: 44, color: "green" },
      { id: "e2", type: "box", label: topic, x: 50, y: 130, width: 140, height: 44, color: "gold" },
      { id: "e3", type: "box", label: "Application", x: 250, y: 90, width: 140, height: 44, color: "cyan" },
      { id: "e4", type: "box", label: "Output / Result", x: 250, y: 180, width: 140, height: 44, color: "violet" },
      { id: "a1", type: "arrow", label: "feeds", x: 0, y: 0, connectedTo: ["e1", "e2"] },
      { id: "a2", type: "arrow", label: "enables", x: 0, y: 0, connectedTo: ["e2", "e3"] },
      { id: "a3", type: "arrow", label: "produces", x: 0, y: 0, connectedTo: ["e3", "e4"] },
    ],
    description: `Overview of ${topic}: how inputs flow through the concept to produce results.`,
  };
}

// ── Helpers ──────────────────────────────────────────────────────

function extractTopic(concept: string): string {
  // Clean up and capitalize
  return concept
    .replace(/^(what is|explain|show|visualize|diagram of|how does)\s+/i, "")
    .replace(/\?$/, "")
    .trim()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Generate a diagram appropriate for the given concept.
 * Matches keywords to select the best diagram type.
 */
export function generateSmartDiagram(concept: string, domain?: string): Diagram {
  const lower = concept.toLowerCase();

  // Score each pattern by keyword matches
  let bestPattern: TopicPattern | null = null;
  let bestScore = 0;

  for (const pattern of TOPIC_PATTERNS) {
    let score = 0;
    for (const kw of pattern.keywords) {
      if (lower.includes(kw)) score += kw.length; // Longer matches = more specific
    }
    // Domain boost
    if (domain === "security" && pattern.diagramType === "flowchart" && pattern.keywords.includes("security")) score += 10;
    if (domain === "infrastructure" && pattern.diagramType === "architecture") score += 10;
    if (domain === "ai-ml" && pattern.keywords.includes("machine learning")) score += 10;

    if (score > bestScore) {
      bestScore = score;
      bestPattern = pattern;
    }
  }

  if (bestPattern && bestScore > 0) {
    return bestPattern.generator(concept);
  }

  return generateDefaultDiagram(concept);
}
