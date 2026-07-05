import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotAlertState } from './RobotState';

interface JointControllerProps {
  name: string;
  axis: 'x' | 'y' | 'z';
  angle: number; // Angle in degrees
  temperature: number;
  isAffected: boolean;
  alertState: RobotAlertState;
  children: React.ReactNode;
}

export const JointController: React.FC<JointControllerProps> = ({
  name,
  axis,
  angle,
  temperature,
  isAffected,
  alertState,
  children
}) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Convert angle to radians
  const targetRotation = (angle * Math.PI) / 180;

  // Thermal Heatmap coloring helper
  const getThermalColor = (temp: number, activeAlert: RobotAlertState, affected: boolean) => {
    if (activeAlert === 'critical' && affected) {
      // Flashing alarm red
      const flash = Math.sin(Date.now() / 150) > 0;
      return new THREE.Color(flash ? '#ef4444' : '#551111');
    }
    if (activeAlert === 'warning' && affected) {
      return new THREE.Color('#f59e0b'); // Warning orange
    }

    // Normal Heat Gradient: Blue (25°C) to Green (65°C)
    const t = Math.max(0, Math.min(1, (temp - 25) / 40));
    const color = new THREE.Color('#2563eb'); // Blue
    color.lerp(new THREE.Color('#22c55e'), t); // Interpolate to green
    return color;
  };

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    // 1. Smoothly interpolate (lerp) the rotation to target coordinate to prevent joint teleports
    let currentRot = 0;
    if (axis === 'x') currentRot = groupRef.current.rotation.x;
    else if (axis === 'y') currentRot = groupRef.current.rotation.y;
    else currentRot = groupRef.current.rotation.z;

    const lerpedRot = THREE.MathUtils.lerp(currentRot, targetRotation, 0.1);

    if (axis === 'x') groupRef.current.rotation.x = lerpedRot;
    else if (axis === 'y') groupRef.current.rotation.y = lerpedRot;
    else groupRef.current.rotation.z = lerpedRot;

    // 2. Inject micro-vibrations (shaking) to simulate physical bearing wear
    let shakeOffset = 0;
    if (isAffected) {
      if (alertState === 'warning') {
        // Subtle motor friction shake
        shakeOffset = Math.sin(elapsed * 45) * 0.003;
      } else if (alertState === 'critical') {
        // Frozen, no shake after trip, but can shake slightly on shutdown halt
        shakeOffset = 0;
      }
    }

    if (shakeOffset !== 0) {
      if (axis === 'z') groupRef.current.rotation.x = shakeOffset;
      else groupRef.current.rotation.z = shakeOffset;
    } else {
      // Reset non-primary axis
      if (axis === 'z') groupRef.current.rotation.x = 0;
      else groupRef.current.rotation.z = 0;
    }

    // 3. Traverses child meshes and injects thermal colors dynamically
    groupRef.current.traverse((child) => {
      if (child.type === 'Mesh' || child.type === 'SkinnedMesh') {
        const mesh = child as THREE.Mesh;
        const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as any;
        
        if (mat) {
          // Standardize physically-based materials (PBR)
          mat.metalness = 0.9;
          mat.roughness = 0.22;
          mat.clearcoat = 0.6;
          mat.clearcoatRoughness = 0.1;
          
          // Map thermal color
          const baseColor = getThermalColor(temperature, alertState, isAffected);
          
          if (alertState === 'critical' && isAffected) {
            // Emissive flashing
            const flash = Math.sin(Date.now() / 150) > 0;
            mat.color.copy(baseColor);
            mat.emissive.set(flash ? '#330000' : '#000000');
          } else if (alertState === 'warning' && isAffected) {
            // Static orange glow
            mat.color.copy(baseColor);
            mat.emissive.set('#331a00');
          } else {
            // Thermal wave propagation pulse
            const pulse = Math.sin(elapsed * 3.5 + mesh.position.y * 4) * 0.05 + 0.95;
            const finalColor = baseColor.clone().multiplyScalar(pulse);
            mat.color.copy(finalColor);
            mat.emissive.set('#000000');
          }
        }
      }
    });
  });

  return (
    <group ref={groupRef} name={`joint-${name}`}>
      {children}
    </group>
  );
};
export default JointController;
