"use client";

import { Canvas } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useStudioStore } from "@/store/studio-store";
import { BoundedCameraRig } from "@/three/camera/bounded-camera-rig";
import {
  OVERVIEW_CAMERA_POSITION,
  STUDIO_NODE_LIST,
} from "@/three/nodes/discipline-layout";
import {
  CenterStudioEmblem,
  DisciplineNode,
} from "@/three/nodes/discipline-node";

interface DigitalStudioCanvasProps {
  isActive: boolean;
}

/**
 * Single WebGL React Three Fiber canvas for the 3D Digital Studio.
 * Pauses rendering when offscreen/hidden and scales DPR for mobile devices.
 */
export default function DigitalStudioCanvas({
  isActive,
}: DigitalStudioCanvasProps) {
  const qualityMode = useStudioStore((s) => s.qualityMode);
  const reducedMotion = useStudioStore((s) => s.reducedMotion);
  const resetOverview = useStudioStore((s) => s.resetOverview);

  const dpr: [number, number] = qualityMode === "mobile" ? [1, 1.35] : [1, 2];

  return (
    <Canvas
      dpr={dpr}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      }}
      frameloop={isActive ? "always" : "never"}
      camera={{
        position: OVERVIEW_CAMERA_POSITION,
        fov: 42,
        near: 0.1,
        far: 50,
      }}
      onPointerMissed={() => resetOverview()}
      style={{ touchAction: "pan-y" }}
      className="h-full w-full"
    >
      <color attach="background" args={["#F6F8FB"]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.15} color="#ffffff" />
      <directionalLight position={[-5, -2, 4]} intensity={0.45} color="#EAF1FF" />

      <BoundedCameraRig />

      <CenterStudioEmblem />

      {STUDIO_NODE_LIST.map((pose) => (
        <DisciplineNode key={pose.slug} pose={pose} />
      ))}

      {!reducedMotion && qualityMode === "high" ? (
        <Sparkles
          count={24}
          scale={[8, 4.5, 4]}
          size={1.6}
          speed={0.2}
          opacity={0.35}
          color="#3478F6"
        />
      ) : null}
    </Canvas>
  );
}
