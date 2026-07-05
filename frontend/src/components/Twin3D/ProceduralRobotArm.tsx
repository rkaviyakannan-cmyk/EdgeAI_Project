import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RobotArmProps {
  angles: number[];
  temperatures: number[];
  alertState: 'healthy' | 'warning' | 'critical';
  affectedJointId: number;
}

export const ProceduralRobotArm: React.FC<RobotArmProps> = ({
  angles,
  temperatures,
  alertState,
  affectedJointId
}) => {
  // References for joint rotations
  const baseRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const wristRef = useRef<THREE.Group>(null);
  const rollRef = useRef<THREE.Group>(null);
  
  // References for effects
  const beaconRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Points>(null);

  // Convert angles from degrees to radians
  const r1 = (angles[0] * Math.PI) / 180;
  const r2 = (angles[1] * Math.PI) / 180;
  const r3 = (angles[2] * Math.PI) / 180;
  const r4 = (angles[3] * Math.PI) / 180;
  const r5 = (angles[4] * Math.PI) / 180;

  // Temperature color helper
  const getThermalColor = (temp: number, isAffected: boolean) => {
    if (alertState === 'critical' && isAffected) {
      // Flashing red
      const flash = Math.sin(Date.now() / 150) > 0 ? '#ef4444' : '#551111';
      return new THREE.Color(flash);
    }
    if (alertState === 'warning' && isAffected) {
      return new THREE.Color('#f59e0b'); // Warning orange
    }
    
    // Normal gradient: Blue (cold) to Green (warm)
    // Map temp (25°C to 65°C) to 0-1
    const t = Math.max(0, Math.min(1, (temp - 25) / 40));
    const color = new THREE.Color('#3b82f6'); // Blue
    color.lerp(new THREE.Color('#22c55e'), t); // Interpolate to green
    return color;
  };

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    // Smooth transition of rotations
    if (baseRef.current) baseRef.current.rotation.y = THREE.MathUtils.lerp(baseRef.current.rotation.y, r1, 0.1);
    if (shoulderRef.current) shoulderRef.current.rotation.z = THREE.MathUtils.lerp(shoulderRef.current.rotation.z, r2, 0.1);
    if (elbowRef.current) elbowRef.current.rotation.z = THREE.MathUtils.lerp(elbowRef.current.rotation.z, r3, 0.1);
    if (wristRef.current) wristRef.current.rotation.z = THREE.MathUtils.lerp(wristRef.current.rotation.z, r4, 0.1);
    if (rollRef.current) rollRef.current.rotation.x = THREE.MathUtils.lerp(rollRef.current.rotation.x, r5, 0.1);

    // Rotate emergency beacon light
    if (beaconRef.current && alertState === 'critical') {
      beaconRef.current.rotation.y = elapsed * 10;
    }

    // Animate smoke particles
    if (smokeRef.current && alertState === 'critical') {
      const positions = smokeRef.current.geometry.attributes.position.array as Float32Array;
      const count = positions.length / 3;
      for (let i = 0; i < count; i++) {
        // Y goes up
        positions[i * 3 + 1] += 0.02 + Math.random() * 0.01;
        // Spread X and Z
        positions[i * 3] += (Math.random() - 0.5) * 0.005;
        positions[i * 3 + 2] += (Math.random() - 0.5) * 0.005;

        // Reset particle if too high
        if (positions[i * 3 + 1] > 1.5) {
          positions[i * 3] = 0; // Relative to joint
          positions[i * 3 + 1] = 0;
          positions[i * 3 + 2] = 0;
        }
      }
      smokeRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // Create static smoke geometry
  const particleCount = 25;
  const smokePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    smokePositions[i * 3] = (Math.random() - 0.5) * 0.1;
    smokePositions[i * 3 + 1] = Math.random() * 1.5;
    smokePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }

  // Material settings for industrial metallic texture
  const metallicMaterial = {
    roughness: 0.25,
    metalness: 0.9,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1
  };

  return (
    <group position={[0, -0.5, 0]}>
      {/* FACTORY PLATFORM BASE */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[2.5, 2.7, 0.1, 32]} />
        <meshStandardMaterial color="#0b0f19" roughness={0.6} metalness={0.7} />
      </mesh>

      {/* ROTATING BASE (JOINT 1) */}
      <group ref={baseRef}>
        {/* Base pillar */}
        <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.5, 0.6, 0.5, 32]} />
          <meshPhysicalMaterial 
            {...metallicMaterial} 
            color={getThermalColor(temperatures[0], affectedJointId === 1)} 
          />
        </mesh>

        {/* Joint 1 LED status ring */}
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.51, 0.51, 0.05, 32]} />
          <meshBasicMaterial 
            color={alertState === 'critical' ? '#ef4444' : alertState === 'warning' ? '#f59e0b' : '#22c55e'} 
          />
        </mesh>

        {/* Emergency Beacon (Rotates in Critical State) */}
        {alertState === 'critical' && (
          <group position={[0, 0.55, 0.4]}>
            {/* Beacon Base */}
            <mesh castShadow>
              <cylinderGeometry args={[0.08, 0.1, 0.1, 16]} />
              <meshStandardMaterial color="#1f2937" metalness={0.8} />
            </mesh>
            {/* Rotating Beacon Light */}
            <mesh ref={beaconRef} position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.1, 16]} />
              <meshBasicMaterial color="#ef4444" />
              {/* Emitted light direction indicator */}
              <pointLight color="#ef4444" intensity={2} distance={5} castShadow />
            </mesh>
          </group>
        )}

        {/* SHOULDER (JOINT 2) */}
        <group position={[0, 0.6, 0]} ref={shoulderRef}>
          {/* Hinge capsule */}
          <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.6, 32]} />
            <meshPhysicalMaterial 
              {...metallicMaterial} 
              color={getThermalColor(temperatures[1], affectedJointId === 2)} 
            />
          </mesh>

          {/* Lower Arm Linkage */}
          <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
            <boxGeometry args={[0.2, 1.4, 0.25]} />
            <meshPhysicalMaterial 
              {...metallicMaterial} 
              color={getThermalColor(temperatures[1], affectedJointId === 2)} 
            />
          </mesh>

          {/* Wire duct detail on lower arm */}
          <mesh position={[0.11, 0.8, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.2, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>

          {/* ELBOW (JOINT 3) */}
          <group position={[0, 1.5, 0]} ref={elbowRef}>
            {/* Hinge capsule */}
            <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.25, 0.25, 0.5, 32]} />
              <meshPhysicalMaterial 
                {...metallicMaterial} 
                color={getThermalColor(temperatures[2], affectedJointId === 3)} 
              />
            </mesh>

            {/* Joint 3 LED ring */}
            <mesh position={[0, 0, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.02, 16]} />
              <meshBasicMaterial 
                color={affectedJointId === 3 && alertState === 'critical' 
                  ? (Math.sin(Date.now() / 150) > 0 ? '#ef4444' : '#110000') 
                  : affectedJointId === 3 && alertState === 'warning' 
                  ? '#f59e0b' 
                  : '#22c55e'} 
              />
            </mesh>

            {/* Smoke Emitter Placeholder on Joint 3 (Active in Critical State) */}
            {alertState === 'critical' && affectedJointId === 3 && (
              <points ref={smokeRef} position={[0, 0.2, 0]}>
                <bufferGeometry>
                  <bufferAttribute
                    attach="attributes-position"
                    args={[smokePositions, 3]}
                  />
                </bufferGeometry>
                <pointsMaterial
                  color="#9ca3af"
                  size={0.18}
                  transparent
                  opacity={0.4}
                  blending={THREE.NormalBlending}
                  depthWrite={false}
                />
              </points>
            )}

            {/* Upper Arm Linkage */}
            <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
              <boxGeometry args={[0.16, 1.1, 0.18]} />
              <meshPhysicalMaterial 
                {...metallicMaterial} 
                color={getThermalColor(temperatures[2], affectedJointId === 3)} 
              />
            </mesh>

            {/* WRIST PITCH (JOINT 4) */}
            <group position={[0, 1.15, 0]} ref={wristRef}>
              {/* Pitch hinge */}
              <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 0.35, 16]} />
                <meshPhysicalMaterial 
                  {...metallicMaterial} 
                  color={getThermalColor(temperatures[3], affectedJointId === 4)} 
                />
              </mesh>

              {/* Wrist Extension */}
              <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.1, 0.08, 0.4, 16]} />
                <meshPhysicalMaterial 
                  {...metallicMaterial} 
                  color={getThermalColor(temperatures[3], affectedJointId === 4)} 
                />
              </mesh>

              {/* WRIST ROLL (JOINT 5) */}
              <group position={[0, 0.45, 0]} ref={rollRef}>
                {/* Roll actuator */}
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.11, 0.11, 0.15, 16]} />
                  <meshPhysicalMaterial 
                    {...metallicMaterial} 
                    color={getThermalColor(temperatures[4], affectedJointId === 5)} 
                  />
                </mesh>

                {/* END EFFECTOR (GRIPPER TOOL) */}
                <group position={[0, 0.15, 0]}>
                  {/* Gripper Base Bracket */}
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[0.22, 0.08, 0.08]} />
                    <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.3} />
                  </mesh>

                  {/* Gripper Finger left */}
                  <mesh castShadow receiveShadow position={[-0.08, 0.15, 0]}>
                    <boxGeometry args={[0.03, 0.22, 0.04]} />
                    <meshStandardMaterial color="#4b5563" metalness={0.8} />
                  </mesh>

                  {/* Gripper Finger right */}
                  <mesh castShadow receiveShadow position={[0.08, 0.15, 0]}>
                    <boxGeometry args={[0.03, 0.22, 0.04]} />
                    <meshStandardMaterial color="#4b5563" metalness={0.8} />
                  </mesh>
                  
                  {/* Glowing sensor tip on tool */}
                  <mesh position={[0, 0.05, 0]}>
                    <sphereGeometry args={[0.025, 8, 8]} />
                    <meshBasicMaterial 
                      color={alertState === 'critical' ? '#ef4444' : alertState === 'warning' ? '#f59e0b' : '#00e5ff'} 
                    />
                    <pointLight 
                      color={alertState === 'critical' ? '#ef4444' : alertState === 'warning' ? '#f59e0b' : '#00e5ff'} 
                      intensity={1.0} 
                      distance={1.5} 
                    />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
