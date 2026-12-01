
"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";

type ModelProps = {
  modelUrl: string;
  isPointerInside: boolean;
  isExperienceActive: boolean;
};

// VIDEO PATH
const VIDEO_URL = "/videos/test-video.MP4";

// YOUR UPDATED SCREEN SETTINGS
const SCREEN = {
  x: 0,
  y: 0.54,
  z: 0.45,
  width: 0.692,
  height: 0.63,
  rotationY: 0,
};

// CRT SCREEN SHAPE SETTINGS
const CRT = {
  cornerRadius: 0.02,
  bulge: 0.12,
  segments: 64,
};

/*
 * CREATE ROUNDED, CURVED CRT SCREEN
 *
 * - Actual rounded corners
 * - Subtle outward bulge
 * - Smooth video texture
 * - No changes to the GLB
 */
function createCurvedScreen(
  width: number,
  height: number,
  cornerRadius: number,
  bulge: number,
  segments: number
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfW = width / 2;
  const halfH = height / 2;

  const radius = Math.min(
    cornerRadius,
    halfW,
    halfH
  );

  const innerW = halfW - radius;
  const innerH = halfH - radius;

  for (let iy = 0; iy <= segments; iy++) {
    for (let ix = 0; ix <= segments; ix++) {
      const u = ix / segments;
      const v = iy / segments;

      let x = (u - 0.5) * width;
      let y = (v - 0.5) * height;

      // Rounded rectangle boundary.
      const closestX = THREE.MathUtils.clamp(
        x,
        -innerW,
        innerW
      );

      const closestY = THREE.MathUtils.clamp(
        y,
        -innerH,
        innerH
      );

      const dx = x - closestX;
      const dy = y - closestY;

      const distance = Math.sqrt(
        dx * dx + dy * dy
      );

      if (distance > radius) {
        const factor = radius / distance;

        x = closestX + dx * factor;
        y = closestY + dy * factor;
      }

      // Smooth convex CRT curvature.
      const nx = x / halfW;
      const ny = y / halfH;

      const normalizedRadius =
        nx * nx + ny * ny;

      // Center comes toward the viewer.
      const z =
        bulge *
        Math.max(
          0,
          1 - normalizedRadius * 0.5
        );

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segments; iy++) {
    for (let ix = 0; ix < segments; ix++) {
      const a = iy * (segments + 1) + ix;
      const b = a + 1;
      const c = a + segments + 1;
      const d = c + 1;

      // Front-facing winding order.
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      positions,
      3
    )
  );

  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      uvs,
      2
    )
  );

  geometry.setIndex(indices);

  geometry.computeVertexNormals();

  return geometry;
}

/*
 * VIDEO SCREEN
 *
 * Plays automatically, loops, and
 * stays attached to the robot.
 */
function VideoScreen() {
  const [texture, setTexture] =
    useState<THREE.VideoTexture | null>(null);

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const curvedGeometry = useMemo(() => {
    return createCurvedScreen(
      SCREEN.width,
      SCREEN.height,
      CRT.cornerRadius,
      CRT.bulge,
      CRT.segments
    );
  }, []);

  useEffect(() => {
    return () => {
      curvedGeometry.dispose();
    };
  }, [curvedGeometry]);

  useEffect(() => {
    const video = document.createElement("video");

    videoRef.current = video;

    video.src = VIDEO_URL;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = "auto";

    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("autoplay", "");

    const videoTexture =
      new THREE.VideoTexture(video);

    videoTexture.colorSpace =
      THREE.SRGBColorSpace;

    videoTexture.minFilter =
      THREE.LinearFilter;

    videoTexture.magFilter =
      THREE.LinearFilter;

    videoTexture.generateMipmaps = false;
    videoTexture.flipY = true;

    const startPlayback = async () => {
      try {
        await video.play();

        console.log("Butler CRT video playing");
      } catch (error) {
        console.warn(
          "Butler video playback failed:",
          error
        );
      }
    };

    const onLoaded = () => {
      console.log(
        "Butler video loaded:",
        video.videoWidth,
        video.videoHeight
      );

      setTexture(videoTexture);
      void startPlayback();
    };

    const onError = () => {
      console.error(
        "Butler video loading error:",
        video.error,
        video.currentSrc
      );
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
      } else {
        void startPlayback();
      }
    };

    video.addEventListener(
      "loadeddata",
      onLoaded
    );

    video.addEventListener(
      "error",
      onError
    );

    window.addEventListener(
      "pointerdown",
      startPlayback
    );

    window.addEventListener(
      "keydown",
      startPlayback
    );

    document.addEventListener(
      "visibilitychange",
      onVisibilityChange
    );

    video.load();
    void startPlayback();

    return () => {
      window.removeEventListener(
        "pointerdown",
        startPlayback
      );

      window.removeEventListener(
        "keydown",
        startPlayback
      );

      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );

      video.removeEventListener(
        "loadeddata",
        onLoaded
      );

      video.removeEventListener(
        "error",
        onError
      );

      video.pause();
      video.removeAttribute("src");
      video.load();

      videoTexture.dispose();
      videoRef.current = null;
    };
  }, []);

  // Keep video texture refreshing.
  useFrame(() => {
    if (
      texture &&
      videoRef.current &&
      videoRef.current.readyState >=
        HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      texture.needsUpdate = true;
    }
  });

  if (!texture) return null;

  return (
    <mesh
      name="ButlerCRTScreen"
      position={[
        SCREEN.x,
        SCREEN.y,
        SCREEN.z,
      ]}
      rotation={[
        0,
        SCREEN.rotationY,
        0,
      ]}
      renderOrder={10}
      frustumCulled={false}
    >
      <primitive
        object={curvedGeometry}
        attach="geometry"
      />

      <meshBasicMaterial
        map={texture}
        side={THREE.DoubleSide}
        toneMapped={false}
        depthTest={false}
        depthWrite={false}
        transparent={false}
      />
    </mesh>
  );
}

/*
 * ORIGINAL ROBOT
 *
 * All animations affect both the
 * robot and CRT video screen.
 */
function Model({
  modelUrl,
  isPointerInside,
  isExperienceActive,
}: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { scene } = useGLTF(modelUrl);

  // Do not modify original geometry.
  const clonedScene = useMemo(
    () => scene.clone(true),
    [scene]
  );

  const modelCenter = useMemo(() => {
    const box =
      new THREE.Box3().setFromObject(clonedScene);

    return box.getCenter(
      new THREE.Vector3()
    );
  }, [clonedScene]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const smoothing =
      1 - Math.exp(
        -4 * Math.min(delta, 0.05)
      );

    // ORIGINAL EXPERIENCE TRANSITION
    const targetX =
      isExperienceActive ? 0.72 : 0;

    const targetScale =
      isExperienceActive ? 0.86 : 1;

    group.position.x = THREE.MathUtils.lerp(
      group.position.x,
      targetX,
      smoothing
    );

    group.scale.x = THREE.MathUtils.lerp(
      group.scale.x,
      targetScale,
      smoothing
    );

    group.scale.y = THREE.MathUtils.lerp(
      group.scale.y,
      targetScale,
      smoothing
    );

    group.scale.z = THREE.MathUtils.lerp(
      group.scale.z,
      targetScale,
      smoothing
    );

    // ORIGINAL MOUSE FOLLOW
    if (isPointerInside) {
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        state.pointer.x * 0.6,
        smoothing
      );

      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        -state.pointer.y * 0.35,
        smoothing
      );
    }

    // ORIGINAL FLOATING
    const targetY =
      -0.22 +
      Math.sin(
        state.clock.elapsedTime * 0.8
      ) * 0.07;

    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      targetY,
      smoothing
    );
  });

  return (
    <group ref={groupRef}>
      <group
        position={[
          -modelCenter.x,
          -modelCenter.y,
          -modelCenter.z,
        ]}
      >
        {/* Original GLB */}
        <primitive object={clonedScene} />

        {/* Rounded curved CRT screen */}
        <VideoScreen />
      </group>
    </group>
  );
}

type Butler3DProps = {
  modelUrl?: string;
  className?: string;
  isExperienceActive?: boolean;
};

export default function Butler3D({
  modelUrl = "/models/butler.glb",
  className = "",
  isExperienceActive = false,
}: Butler3DProps) {
  const [
    isPointerInside,
    setIsPointerInside,
  ] = useState(false);

  return (
    <div
      className={`butler3d-scene ${className}`}
      onPointerEnter={() =>
        setIsPointerInside(true)
      }
      onPointerLeave={() =>
        setIsPointerInside(false)
      }
    >
      {/* Original background */}
      <div
        className="butler3d-background"
        aria-hidden="true"
      >
        <div className="butler3d-glow" />
        <div className="butler3d-grid" />
      </div>

      {/* Full-screen canvas */}
      <Canvas
        camera={{
          position: [0, 0, 2.828],
          fov: 32,
        }}
        dpr={[1, 1.75]}
        shadows
        gl={{
          alpha: true,
          antialias: true,
        }}
        style={{
          background: "transparent",
        }}
      >
        <ambientLight intensity={0.65} />

        <spotLight
          position={[0, 6, 3]}
          angle={0.48}
          penumbra={0.45}
          intensity={100}
          distance={12}
          decay={2}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <directionalLight
          position={[0, 5, 2]}
          intensity={2.2}
          color="#ffffff"
        />

        <directionalLight
          position={[-4, 2, -2]}
          intensity={2}
          color="#ffc69d"
        />

        <directionalLight
          position={[4, 1, -3]}
          intensity={1.5}
          color="#d9e2ff"
        />

        <directionalLight
          position={[0, 0, 5]}
          intensity={0.7}
          color="#ffffff"
        />

        <Suspense fallback={null}>
          <Model
            modelUrl={modelUrl}
            isPointerInside={isPointerInside}
            isExperienceActive={isExperienceActive}
          />

          <Environment
            preset="warehouse"
            environmentIntensity={0.45}
          />
        </Suspense>
      </Canvas>

      <style jsx>{`
        .butler3d-scene {
          position: relative;
          isolation: isolate;
          width: 100%;
          height: 100%;
          min-height: 400px;
          overflow: hidden;
          background: #b8b8b3;
        }

        .butler3d-background {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;

          background: radial-gradient(
            ellipse at 50% 38%,
            #f1f1ef 0%,
            #d5d5d1 32%,
            #b8b8b3 68%,
            #92928d 100%
          );
        }

        .butler3d-glow {
          position: absolute;
          width: 95%;
          height: 95%;
          left: 2.5%;
          top: -5%;
          border-radius: 50%;

          background: radial-gradient(
            ellipse at center,
            rgba(255, 255, 255, 0.8) 0%,
            rgba(240, 240, 237, 0.35) 40%,
            rgba(180, 180, 175, 0.12) 68%,
            transparent 78%
          );

          filter: blur(35px);
          pointer-events: none;
        }

        .butler3d-grid {
          position: absolute;
          inset: 0;
          opacity: 0.12;

          background-image:
            linear-gradient(
              rgba(55, 55, 50, 0.16) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(55, 55, 50, 0.16) 1px,
              transparent 1px
            );

          background-size: 64px 64px;

          mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            black 22%,
            black 76%,
            transparent 100%
          );

          pointer-events: none;
        }

        .butler3d-scene :global(canvas) {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: block;
          width: 100% !important;
          height: 100% !important;
        }

        @media (max-width: 700px) {
          .butler3d-scene {
            min-height: 360px;
          }

          .butler3d-glow {
            width: 120%;
            left: -10%;
            filter: blur(22px);
          }
        }
      `}</style>
    </div>
  );
}

useGLTF.preload("/models/butler.glb");
