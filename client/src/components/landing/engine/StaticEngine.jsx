// SVG rendering of the intelligence engine. Shown while the WebGL chunk
// loads, and permanently when WebGL is unavailable or fails — so the hero
// never shows an empty canvas. Uses the same projection as the 3D scene.
import { memo, useMemo } from "react";
import {
  INTEL_NODES,
  buildMolecule,
  linkControlPoint,
  projectPoint,
  seeded,
} from "./engineData";

const MOLECULE_ROTATION = { x: 0.52, y: 0.2 };

const StaticEngine = ({ activeId = null, className = "" }) => {
  const { atoms, bonds, particles, ring, links } = useMemo(() => {
    const { atoms: rawAtoms, bonds: rawBonds } = buildMolecule(1.05);
    const atoms = rawAtoms.map((a) => ({ ...a, p: projectPoint(a.position, MOLECULE_ROTATION) }));

    const rand = seeded(7);
    const particles = Array.from({ length: 70 }, () => ({
      x: rand() * 100,
      y: rand() * 100,
      r: 0.12 + rand() * 0.28,
      o: 0.15 + rand() * 0.45,
    }));

    const ring = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const tiltX = 0.35;
      const point = [Math.cos(a) * 1.62, Math.sin(a) * 1.62 * Math.sin(tiltX), Math.sin(a) * 1.62 * Math.cos(tiltX)];
      return projectPoint(point);
    });

    const links = INTEL_NODES.map((node) => {
      const [x1, y1] = projectPoint(node.position);
      const [cx, cy] = projectPoint(linkControlPoint(node.position));
      return { id: node.id, color: node.color, d: `M${x1} ${y1} Q${cx} ${cy} 50 ${projectPoint([0, 0, 0])[1]}`, x: x1, y: y1 };
    });

    return { atoms, bonds: rawBonds, particles, ring, links };
  }, []);

  const [, coreY] = projectPoint([0, 0, 0]);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Diagram of the PharmaInsight intelligence engine: sales, customer, product and AI nodes connected to a central analytical core."
    >
      <defs>
        <radialGradient id="se-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9f8ff" />
          <stop offset="35%" stopColor="#3fe3ee" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#1f55d6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1f55d6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="se-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3fe3ee" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3fe3ee" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="se-node" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {particles.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#93b4ff" opacity={p.o} />
      ))}

      <circle cx="50" cy={coreY} r="26" fill="url(#se-halo)" />

      <polyline
        points={ring.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#3fe3ee"
        strokeOpacity="0.2"
        strokeWidth="0.15"
      />
      {ring.filter((_, i) => i % 3 === 0).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.35" fill="#3fe3ee" opacity="0.7" />
      ))}

      {links.map((link) => (
        <path
          key={link.id}
          d={link.d}
          fill="none"
          stroke={link.color}
          strokeWidth={activeId === link.id ? 0.45 : 0.25}
          strokeOpacity={activeId && activeId !== link.id ? 0.2 : activeId === link.id ? 0.95 : 0.5}
          strokeDasharray="1.2 1.4"
          className="engine-link-flow"
        />
      ))}

      <circle cx="50" cy={coreY} r="7.5" fill="url(#se-core)" />

      {bonds.map(([i, j], k) => (
        <line
          key={k}
          x1={atoms[i].p[0]}
          y1={atoms[i].p[1]}
          x2={atoms[j].p[0]}
          y2={atoms[j].p[1]}
          stroke="#7ea6ff"
          strokeOpacity="0.5"
          strokeWidth="0.22"
        />
      ))}
      {atoms.map((a, i) => (
        <circle
          key={i}
          cx={a.p[0]}
          cy={a.p[1]}
          r={a.radius * a.p[2] * 50}
          fill={a.kind === "accent" ? "#3fe3ee" : a.kind === "terminal" ? "#a291ff" : "#cfe0ff"}
        />
      ))}

      {links.map((link) => (
        <g key={link.id}>
          <circle cx={link.x} cy={link.y} r={activeId === link.id ? 6 : 4.5} fill={link.color} opacity="0.22" />
          <circle cx={link.x} cy={link.y} r={activeId === link.id ? 2.4 : 1.8} fill={link.color} />
          <circle cx={link.x} cy={link.y} r="1" fill="url(#se-node)" />
        </g>
      ))}
    </svg>
  );
};

export default memo(StaticEngine);
