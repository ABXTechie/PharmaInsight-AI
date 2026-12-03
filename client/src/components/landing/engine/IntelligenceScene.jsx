// WebGL scene for the hero: a molecular cage around an analytical core,
// four capability nodes, curved data links with pulses flowing inward,
// orbiting "transaction" points and a sparse particle field.
//
// Loaded lazily (React.lazy) so three.js never touches the app bundle.
// Geometries/materials declared in JSX are disposed by React Three Fiber
// on unmount; the generated glow texture is disposed explicitly.
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CAMERA,
  INTEL_NODES,
  REST_ROTATION,
  buildMolecule,
  linkControlPoint,
  seeded,
} from "./engineData";

const damp = THREE.MathUtils.damp;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const INTRO_SECONDS = 1.2;

function useGlowTexture() {
  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.6)");
    g.addColorStop(0.45, "rgba(255,255,255,0.14)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/* ---------------------------------------------------------------- core */

const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const coreFragment = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uRim;
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.0);
    float pulse = 0.9 + 0.1 * sin(uTime * 1.7);
    vec3 col = mix(uCore, uRim, f) * (0.55 + 0.9 * f) * pulse * uEnergy;
    gl_FragColor = vec4(col, 0.35 + 0.65 * f);
    #include <colorspace_fragment>
  }
`;

function Core({ glow, motion }) {
  const material = useRef();
  const halo = useRef();
  const uniforms = useMemo(
    () => ({
      uCore: { value: new THREE.Color("#1f55d6") },
      uRim: { value: new THREE.Color("#8cf0f5") },
      uTime: { value: 0 },
      uEnergy: { value: 1 },
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime * motion;
    if (material.current) material.current.uniforms.uTime.value = t;
    if (halo.current) {
      const s = 2.5 + Math.sin(t * 1.7) * 0.08;
      halo.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.46, 48, 48]} />
        <shaderMaterial
          ref={material}
          args={[{ uniforms, vertexShader: coreVertex, fragmentShader: coreFragment }]}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshBasicMaterial color="#c9f8ff" toneMapped={false} />
      </mesh>
      <sprite ref={halo} scale={[2.5, 2.5, 1]}>
        <spriteMaterial
          map={glow}
          color="#3fe3ee"
          opacity={0.55}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

/* ------------------------------------------------------------ molecule */

const UP = new THREE.Vector3(0, 1, 0);

function Molecule({ motion }) {
  const group = useRef();
  const atomsRef = useRef();
  const bondsRef = useRef();
  const { atoms, bonds } = useMemo(() => buildMolecule(1.05), []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const color = new THREE.Color();
    const palette = { base: "#cfe0ff", accent: "#3fe3ee", terminal: "#a291ff" };

    atoms.forEach((atom, i) => {
      s.setScalar(atom.radius);
      m.compose(new THREE.Vector3(...atom.position), q.identity(), s);
      atomsRef.current.setMatrixAt(i, m);
      atomsRef.current.setColorAt(i, color.set(palette[atom.kind]));
    });
    atomsRef.current.instanceMatrix.needsUpdate = true;
    if (atomsRef.current.instanceColor) atomsRef.current.instanceColor.needsUpdate = true;

    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const dir = new THREE.Vector3();
    bonds.forEach(([i, j], k) => {
      a.set(...atoms[i].position);
      b.set(...atoms[j].position);
      dir.subVectors(b, a);
      const length = dir.length();
      q.setFromUnitVectors(UP, dir.normalize());
      s.set(1, length, 1);
      m.compose(a.clone().add(b).multiplyScalar(0.5), q, s);
      bondsRef.current.setMatrixAt(k, m);
    });
    bondsRef.current.instanceMatrix.needsUpdate = true;
  }, [atoms, bonds]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.1) * motion;
    group.current.rotation.y += d * 0.09;
    group.current.rotation.z += d * 0.03;
  });

  return (
    <group ref={group} rotation={[0.4, 0.2, 0]}>
      <instancedMesh ref={atomsRef} args={[undefined, undefined, atoms.length]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial roughness={0.25} metalness={0.35} emissive="#16305f" emissiveIntensity={0.6} />
      </instancedMesh>
      <instancedMesh ref={bondsRef} args={[undefined, undefined, bonds.length]}>
        <cylinderGeometry args={[0.014, 0.014, 1, 8, 1, true]} />
        <meshStandardMaterial color="#7ea6ff" roughness={0.4} metalness={0.2} transparent opacity={0.55} />
      </instancedMesh>
    </group>
  );
}

/* --------------------------------------------------- nodes and links */

function NodeLink({ node, active, dimmed, glow, motion, introRef }) {
  const tube = useRef();
  const tubeMat = useRef();
  const pulses = useRef([]);
  const marker = useRef();
  const halo = useRef();
  const color = useMemo(() => new THREE.Color(node.color), [node.color]);

  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...node.position),
        new THREE.Vector3(...linkControlPoint(node.position)),
        new THREE.Vector3(0, 0, 0)
      ),
    [node.position]
  );
  const offsets = useMemo(() => [0, 0.34, 0.67], []);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const intro = introRef.current;

    // Draw the connection in during the intro.
    const geo = tube.current?.geometry;
    if (geo?.index) {
      const linkIntro = THREE.MathUtils.clamp((intro - 0.35) / 0.65, 0, 1);
      geo.setDrawRange(0, Math.floor(geo.index.count * linkIntro / 3) * 3);
    }

    const targetOpacity = active ? 0.95 : dimmed ? 0.12 : 0.32;
    tubeMat.current.opacity = damp(tubeMat.current.opacity, targetOpacity, 6, d);

    const targetScale = active ? 1.45 : 1;
    const sc = damp(marker.current.scale.x, targetScale, 8, d);
    marker.current.scale.setScalar(sc);
    halo.current.scale.setScalar(sc * (0.95 + (active ? 0.12 * Math.sin(t * 4 * motion) : 0)));
    halo.current.material.opacity = damp(halo.current.material.opacity, active ? 0.95 : dimmed ? 0.3 : 0.6, 6, d);

    const speed = (active ? 0.42 : 0.2) * motion;
    pulses.current.forEach((sprite, i) => {
      if (!sprite) return;
      const p = (t * speed + offsets[i]) % 1;
      curve.getPoint(p, sprite.position);
      const fade = Math.sin(Math.PI * p);
      sprite.material.opacity = fade * (active ? 1 : dimmed ? 0.25 : 0.65) * (motion ? intro : 0);
      const ps = (active ? 0.34 : 0.24) * (0.6 + 0.4 * fade);
      sprite.scale.set(ps, ps, 1);
    });
  });

  return (
    <group>
      <mesh ref={tube}>
        <tubeGeometry args={[curve, 64, 0.01, 6, false]} />
        <meshBasicMaterial
          ref={tubeMat}
          color={color}
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {offsets.map((_, i) => (
        <sprite key={i} ref={(el) => (pulses.current[i] = el)}>
          <spriteMaterial
            map={glow}
            color={color}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ))}

      <group position={node.position}>
        <mesh ref={marker}>
          <sphereGeometry args={[0.12, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={active ? 1.4 : 0.7}
            roughness={0.2}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>
        <sprite ref={halo} scale={[1, 1, 1]}>
          <spriteMaterial
            map={glow}
            color={color}
            transparent
            opacity={0.6}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------- points */

function OrbitRing({ count, radius, tilt, speed, color, motion, size }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const rand = seeded(Math.round(radius * 1000));
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.15;
      const r = radius + (rand() - 0.5) * 0.18;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (rand() - 0.5) * 0.06;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [count, radius]);

  useFrame((_, delta) => {
    ref.current.rotation.y += Math.min(delta, 0.1) * speed * motion;
  });

  return (
    <group rotation={tilt}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.0035, 6, 160]} />
        <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} toneMapped={false} />
      </mesh>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={color}
          size={size}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

function ParticleField({ count, glow, motion }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const rand = seeded(42);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = 3 + rand() * 4.5;
      const s = Math.sqrt(1 - u * u);
      arr[i * 3] = r * s * Math.cos(theta);
      arr[i * 3 + 1] = r * u * 0.7;
      arr[i * 3 + 2] = r * s * Math.sin(theta) - 2;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    ref.current.rotation.y -= Math.min(delta, 0.1) * 0.015 * motion;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glow}
        color="#93b4ff"
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ----------------------------------------------------------------- rig */

const tmp = new THREE.Vector3();

function Engine({ activeId, labelRefs, pointerRef, quality, reducedMotion }) {
  const rig = useRef();
  const introRef = useRef(reducedMotion ? 1 : 0);
  const startRef = useRef(null);
  const glow = useGlowTexture();
  const motion = reducedMotion ? 0 : 1;

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    if (startRef.current === null) startRef.current = t;
    if (!reducedMotion) {
      introRef.current = Math.min(1, (t - startRef.current) / INTRO_SECONDS);
    }
    const intro = easeOut(introRef.current);

    const pointer = pointerRef.current;
    const pointerAmount = reducedMotion ? 0.1 : 0.28;
    const autoY = reducedMotion ? 0 : Math.sin(t * 0.12) * 0.3;
    const targetY = REST_ROTATION.y + autoY + pointer.x * pointerAmount;
    const targetX = REST_ROTATION.x - pointer.y * pointerAmount * 0.55;

    const g = rig.current;
    g.rotation.y = damp(g.rotation.y, targetY, 2.4, d);
    g.rotation.x = damp(g.rotation.x, targetX, 2.4, d);
    const s = 0.8 + 0.2 * intro;
    g.scale.setScalar(s);
    g.position.y = (1 - intro) * -0.25;
    g.updateMatrixWorld();

    // Pin the accessible DOM node buttons to their 3D positions.
    const { width, height } = state.size;
    state.camera.updateMatrixWorld();
    INTEL_NODES.forEach((node, i) => {
      const el = labelRefs.current[i];
      if (!el) return;
      tmp.set(...node.position).applyMatrix4(g.matrixWorld).project(state.camera);
      el.style.left = `${((tmp.x * 0.5 + 0.5) * width).toFixed(1)}px`;
      el.style.top = `${((-tmp.y * 0.5 + 0.5) * height).toFixed(1)}px`;
    });
  });

  const lowQuality = quality === "low";

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 0, 0]} color="#3fe3ee" intensity={6} distance={4} decay={1.6} />
      <directionalLight position={[-3, 4, 4]} color="#c6bcff" intensity={1.4} />
      <directionalLight position={[3, -2, 2]} color="#5b8cff" intensity={0.8} />

      <ParticleField count={lowQuality ? 180 : 520} glow={glow} motion={motion} />

      <group ref={rig} rotation={[REST_ROTATION.x, REST_ROTATION.y, 0]}>
        <Core glow={glow} motion={motion} />
        <Molecule motion={motion} />
        <OrbitRing
          count={lowQuality ? 50 : 110}
          radius={1.62}
          tilt={[0.35, 0, 0.25]}
          speed={0.16}
          color="#3fe3ee"
          size={0.035}
          motion={motion}
        />
        {!lowQuality && (
          <OrbitRing
            count={70}
            radius={2.25}
            tilt={[-0.2, 0, -0.4]}
            speed={-0.09}
            color="#a291ff"
            size={0.03}
            motion={motion}
          />
        )}
        {INTEL_NODES.map((node) => (
          <NodeLink
            key={node.id}
            node={node}
            active={activeId === node.id}
            dimmed={Boolean(activeId) && activeId !== node.id}
            glow={glow}
            motion={motion}
            introRef={introRef}
          />
        ))}
      </group>
    </>
  );
}

export default function IntelligenceScene({
  activeId,
  labelRefs,
  pointerRef,
  quality = "high",
  reducedMotion = false,
  running = true,
  onReady,
  onContextLost,
}) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={running ? "always" : "never"}
      dpr={quality === "low" ? [1, 1.4] : [1, 1.8]}
      camera={{ position: [0, 0, CAMERA.z], fov: CAMERA.fov, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost?.();
        });
        onReady?.();
      }}
    >
      <Engine
        activeId={activeId}
        labelRefs={labelRefs}
        pointerRef={pointerRef}
        quality={quality}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
