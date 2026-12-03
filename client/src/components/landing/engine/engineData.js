// Shared, dependency-free data for the hero "intelligence engine".
// Used by both the WebGL scene and the static SVG fallback so the two
// render the same composition. Nothing here imports three.js.

export const CAMERA = { z: 7, fov: 40 };

// Resting tilt of the scene (radians) — also used to project the fallback.
export const REST_ROTATION = { x: 0.12, y: 0 };

// The four interactive nodes. Each maps to a real capability of the app.
export const INTEL_NODES = [
  {
    id: "sales",
    label: "Sales Intelligence",
    description:
      "Every recorded sale is aggregated in MongoDB into revenue, order counts, top customers, top products and a 12-month revenue trend.",
    href: "#capabilities",
    cta: "See sales analytics",
    position: [1.75, 1.2, 0.3],
    color: "#5b8cff",
  },
  {
    id: "customers",
    label: "Customer Analytics",
    description:
      "Each customer's usual ordering gap is learned from their history, so the app can flag who is overdue, slipping, growing or lost.",
    href: "#capabilities",
    cta: "See buying patterns",
    position: [-1.85, 0.75, -0.2],
    color: "#3fe3ee",
  },
  {
    id: "products",
    label: "Product Performance",
    description:
      "Rising and falling products over the last 30 days, who buys each one, and active customers who have never ordered it.",
    href: "#showcase",
    cta: "See the product view",
    position: [-1.35, -1.45, 0.5],
    color: "#8cf0f5",
  },
  {
    id: "ai",
    label: "AI Insights",
    description:
      "Gemini turns the computed pattern signals into a weekly brief, call talking points and streamed answers to your questions.",
    href: "#assistant",
    cta: "See the assistant",
    position: [1.55, -1.3, -0.3],
    color: "#a291ff",
  },
];

const PHI = (1 + Math.sqrt(5)) / 2;

// A molecular cage: icosahedron atoms + bonds, with a few terminal groups
// branching outward so it reads as a molecule rather than a wireframe.
export function buildMolecule(radius = 1.05) {
  const raw = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ];
  const len = Math.hypot(1, PHI);
  const cage = raw.map((v) => v.map((c) => (c / len) * radius));

  const bonds = [];
  for (let i = 0; i < raw.length; i += 1) {
    for (let j = i + 1; j < raw.length; j += 1) {
      const d = Math.hypot(raw[i][0] - raw[j][0], raw[i][1] - raw[j][1], raw[i][2] - raw[j][2]);
      if (Math.abs(d - 2) < 1e-6) bonds.push([i, j]);
    }
  }

  const atoms = cage.map((position, i) => ({
    position,
    kind: i % 4 === 0 ? "accent" : "base",
    radius: i % 4 === 0 ? 0.09 : 0.072,
  }));

  [1, 4, 6, 9, 10].forEach((i) => {
    atoms.push({
      position: cage[i].map((c) => c * 1.45),
      kind: "terminal",
      radius: 0.05,
    });
    bonds.push([i, atoms.length - 1]);
  });

  return { atoms, bonds };
}

// Control point for the curved link from a node to the core.
export function linkControlPoint([x, y, z]) {
  return [x * 0.55 - y * 0.25, y * 0.55 + x * 0.2, z + 0.6];
}

function rotate([x, y, z], rx, ry) {
  // Three.js Euler "XYZ": apply Y first, then X.
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

// Project a scene point to percentage coordinates of a square viewport,
// matching the WebGL camera. Returns [xPct, yPct, scale].
export function projectPoint(point, rotation = REST_ROTATION) {
  const [x, y, z] = rotate(point, rotation.x, rotation.y);
  const f = 1 / Math.tan(((CAMERA.fov / 2) * Math.PI) / 180);
  const w = CAMERA.z - z;
  const ndcX = (x * f) / w;
  const ndcY = (y * f) / w;
  return [(ndcX * 0.5 + 0.5) * 100, (-ndcY * 0.5 + 0.5) * 100, f / w];
}

// Deterministic pseudo-random generator so the fallback is stable.
export function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
