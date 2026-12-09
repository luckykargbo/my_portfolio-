"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStudioStore } from "@/store/studio-store";

/**
 * Bounded camera controller that smoothly interpolates toward predefined
 * discipline poses (or snaps immediately when reduced motion is preferred).
 */
export function BoundedCameraRig() {
  const { camera } = useThree();
  const cameraPosition = useStudioStore((s) => s.cameraPosition);
  const cameraTarget = useStudioStore((s) => s.cameraTarget);
  const reducedMotion = useStudioStore((s) => s.reducedMotion);
  const isTransitioning = useStudioStore((s) => s.isTransitioning);
  const setTransitioning = useStudioStore((s) => s.setTransitioning);

  const desiredPosition = useRef(new THREE.Vector3(...cameraPosition));
  const desiredTarget = useRef(new THREE.Vector3(...cameraTarget));
  const currentLookAt = useRef(new THREE.Vector3(...cameraTarget));

  useFrame((_, delta) => {
    desiredPosition.current.set(...cameraPosition);
    desiredTarget.current.set(...cameraTarget);

    if (reducedMotion) {
      camera.position.copy(desiredPosition.current);
      currentLookAt.current.copy(desiredTarget.current);
      camera.lookAt(currentLookAt.current);
      if (isTransitioning) {
        setTransitioning(false);
      }
      return;
    }

    const alpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPosition.current, alpha);
    currentLookAt.current.lerp(desiredTarget.current, alpha);
    camera.lookAt(currentLookAt.current);

    if (
      isTransitioning &&
      camera.position.distanceTo(desiredPosition.current) < 0.03
    ) {
      setTransitioning(false);
    }
  });

  return null;
}
