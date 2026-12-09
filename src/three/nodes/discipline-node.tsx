"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { StudioNodePose } from "@/three/nodes/discipline-layout";
import { useStudioStore } from "@/store/studio-store";

interface DisciplineNodeProps {
  pose: StudioNodePose;
}

function NodeGeometry({ type }: { type: StudioNodePose["geometryType"] }) {
  switch (type) {
    case "octahedron":
      return <octahedronGeometry args={[0.52, 0]} />;
    case "slab":
      return <boxGeometry args={[0.48, 0.78, 0.16]} />;
    case "shield":
      return <icosahedronGeometry args={[0.5, 0]} />;
    case "bars":
      return <cylinderGeometry args={[0.38, 0.48, 0.72, 6]} />;
    case "torus":
      return <torusGeometry args={[0.38, 0.15, 16, 36]} />;
    case "lens":
      return <dodecahedronGeometry args={[0.48, 0]} />;
  }
}

/**
 * Interactive 3D node representing one professional discipline.
 * Highlights with technological accent color & wireframe ring on hover/selection.
 */
export function DisciplineNode({ pose }: DisciplineNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const selectedDiscipline = useStudioStore((s) => s.selectedDiscipline);
  const hoveredTarget = useStudioStore((s) => s.hoveredTarget);
  const reducedMotion = useStudioStore((s) => s.reducedMotion);
  const selectDiscipline = useStudioStore((s) => s.selectDiscipline);
  const hoverTarget = useStudioStore((s) => s.hoverTarget);

  const isSelected = selectedDiscipline === pose.slug;
  const isHovered = hoveredTarget === pose.slug;
  const active = isSelected || isHovered;

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;

    const bob =
      Math.sin(state.clock.elapsedTime * 1.1 + pose.position[0]) * 0.05;
    groupRef.current.position.y = pose.position[1] + bob;
    groupRef.current.rotation.y += delta * (active ? 0.65 : 0.2);

    const targetScale = isSelected ? 1.18 : isHovered ? 1.1 : 1;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (active ? 0.9 : 0.25);
    }
  });

  return (
    <group
      ref={groupRef}
      position={pose.position}
      onClick={(event) => {
        event.stopPropagation();
        selectDiscipline(pose.slug);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        hoverTarget(pose.slug);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hoverTarget(null);
        document.body.style.cursor = "auto";
      }}
    >
      <mesh castShadow receiveShadow>
        <NodeGeometry type={pose.geometryType} />
        <meshStandardMaterial
          color={active ? pose.accentHex : "#f6f8fb"}
          roughness={0.28}
          metalness={0.18}
          emissive={active ? pose.accentHex : "#000000"}
          emissiveIntensity={active ? 0.2 : 0}
        />
      </mesh>

      {/* Subtle wireframe tech halo when hovered or selected */}
      <mesh ref={ringRef} scale={active ? 1.26 : 1.15}>
        <torusGeometry args={[0.58, 0.015, 8, 48]} />
        <meshBasicMaterial
          color={active ? pose.accentHex : "#cbd5e1"}
          transparent
          opacity={active ? 0.85 : 0.45}
        />
      </mesh>
    </group>
  );
}

/**
 * Central Digital Studio emblem. Hovering over the centerpiece shifts its
 * geometric wireframe and orbital code ring into technological accent colors.
 */
export function CenterStudioEmblem() {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const hoveredTarget = useStudioStore((s) => s.hoveredTarget);
  const reducedMotion = useStudioStore((s) => s.reducedMotion);
  const hoverTarget = useStudioStore((s) => s.hoverTarget);
  const resetOverview = useStudioStore((s) => s.resetOverview);

  const isHovered = hoveredTarget === "center";

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * (isHovered ? 0.75 : 0.18);
      outerRef.current.rotation.x += delta * 0.08;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * (isHovered ? 0.9 : 0.25);
    }
  });

  return (
    <group
      position={[0, 0, 0]}
      onClick={(event) => {
        event.stopPropagation();
        resetOverview();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        hoverTarget("center");
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hoverTarget(null);
        document.body.style.cursor = "auto";
      }}
    >
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial
          color={isHovered ? "#3478F6" : "#ffffff"}
          roughness={0.22}
          metalness={0.25}
          emissive={isHovered ? "#0EA5E9" : "#000000"}
          emissiveIntensity={isHovered ? 0.25 : 0}
        />
      </mesh>

      <mesh ref={outerRef} scale={isHovered ? 1.24 : 1.15}>
        <icosahedronGeometry args={[0.72, 0]} />
        <meshBasicMaterial
          color={isHovered ? "#0EA5E9" : "#94a3b8"}
          wireframe
          transparent
          opacity={isHovered ? 0.85 : 0.35}
        />
      </mesh>
    </group>
  );
}
