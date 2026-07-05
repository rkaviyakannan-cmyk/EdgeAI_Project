import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RobotArmProps {
  angles: number[];
  temperatures: number[];
  alertState: 'healthy' | 'warning' | 'critical';
  affectedJointId: number;
}

// Pre-load the GLB model
useGLTF.preload('/assets/models/robot_arm.glb');

export const GLBRobotArm: React.FC<RobotArmProps> = ({
  angles,
  temperatures,
  alertState,
  affectedJointId
}) => {
  const { scene } = useGLTF('/assets/models/robot_arm.glb');

  // References to specific robot joints found in the model
  const baseNode = useRef<THREE.Object3D | null>(null);
  const shoulderNode = useRef<THREE.Object3D | null>(null);
  const elbowNode = useRef<THREE.Object3D | null>(null);
  const wristNode = useRef<THREE.Object3D | null>(null);
  const rollNode = useRef<THREE.Object3D | null>(null);
  const tooltipNode = useRef<THREE.Object3D | null>(null);

  // References for additional effects
  const beaconRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Points>(null);

  // Traverse the scene on load to identify joints and clean materials
  useEffect(() => {
    // Print nodes to help with debug and verification
    console.log('Loaded Robot GLB Structure:');
    
    // Clear references
    baseNode.current = null;
    shoulderNode.current = null;
    elbowNode.current = null;
    wristNode.current = null;
    rollNode.current = null;
    tooltipNode.current = null;

    scene.traverse((node) => {
      const name = node.name.toLowerCase();
      console.log(' - Node found:', node.name, 'type:', node.type);
      
      // Match nodes based on common robot arm skeleton joint names
      if (name.includes('base') || name.includes('turntable') || name.includes('joint1') || name.includes('j1')) {
        if (!baseNode.current) baseNode.current = node;
      } else if (name.includes('shoulder') || name.includes('arm1') || name.includes('joint2') || name.includes('j2')) {
        if (!shoulderNode.current) shoulderNode.current = node;
      } else if (name.includes('elbow') || name.includes('forearm') || name.includes('joint3') || name.includes('j3')) {
        if (!elbowNode.current) elbowNode.current = node;
      } else if (name.includes('wrist_pitch') || name.includes('wrist') || name.includes('joint4') || name.includes('j4')) {
        if (!wristNode.current) wristNode.current = node;
      } else if (name.includes('roll') || name.includes('hand') || name.includes('joint5') || name.includes('j5') || name.includes('gripper')) {
        if (!rollNode.current) rollNode.current = node;
      }

      // Configure shadows
      if (node.type === 'Mesh' || node.type === 'SkinnedMesh') {
        node.castShadow = true;
        node.receiveShadow = true;
        
        // Optimize standard material properties
        const mesh = node as THREE.Mesh;
        if (mesh.material) {
          const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
          if (mat) {
            mat.metalness = 0.85;
            mat.roughness = 0.2;
            mat.needsUpdate = true;
          }
        }
      }
    });

    // Fallbacks if node names don't match heuristics:
    // We bind to the top-level children of the scene
    const children = scene.children;
    if (!baseNode.current && children.length > 0) baseNode.current = children[0];
    if (baseNode.current && !shoulderNode.current && baseNode.current.children.length > 0) {
      shoulderNode.current = baseNode.current.children[0];
    }
    if (shoulderNode.current && !elbowNode.current && shoulderNode.current.children.length > 0) {
      elbowNode.current = shoulderNode.current.children[0];
    }
    if (elbowNode.current && !wristNode.current && elbowNode.current.children.length > 0) {
      wristNode.current = elbowNode.current.children[0];
    }
    if (wristNode.current && !rollNode.current && wristNode.current.children.length > 0) {
      rollNode.current = wristNode.current.children[0];
    }
  }, [scene]);

  // Handle R3F animation loops
  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    // Rotations in Radians
    const r1 = (angles[0] * Math.PI) / 180;
    const r2 = (angles[1] * Math.PI) / 180;
    const r3 = (angles[2] * Math.PI) / 180;
    const r4 = (angles[3] * Math.PI) / 180;
    const r5 = (angles[4] * Math.PI) / 180;

    // Apply joint rotations smoothly (Lerping to prevent jerky moves)
    if (baseNode.current) baseNode.current.rotation.y = THREE.MathUtils.lerp(baseNode.current.rotation.y, r1, 0.08);
    if (shoulderNode.current) shoulderNode.current.rotation.z = THREE.MathUtils.lerp(shoulderNode.current.rotation.z, r2, 0.08);
    if (elbowNode.current) elbowNode.current.rotation.z = THREE.MathUtils.lerp(elbowNode.current.rotation.z, r3, 0.08);
    if (wristNode.current) wristNode.current.rotation.y = THREE.MathUtils.lerp(wristNode.current.rotation.y, r4, 0.08);
    if (rollNode.current) rollNode.current.rotation.x = THREE.MathUtils.lerp(rollNode.current.rotation.x, r5, 0.08);

    // Emergency beacon rotation
    if (beaconRef.current && alertState === 'critical') {
      beaconRef.current.rotation.y = elapsed * 12;
    }

    // Thermal Heatmap logic & Propagation Wave
    scene.traverse((node) => {
      if (node.type === 'Mesh' || node.type === 'SkinnedMesh') {
        const mesh = node as THREE.Mesh;
        const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
        
        if (mat) {
          const name = mesh.name.toLowerCase();
          const isJoint3 = name.includes('elbow') || name.includes('joint3') || name.includes('j3');
          
          if (alertState === 'critical' && isJoint3) {
            // Flash bright red on Critical state
            const flash = Math.sin(Date.now() / 150) > 0;
            mat.color.set(flash ? '#ef4444' : '#660000');
            mat.emissive.set(flash ? '#550000' : '#110000');
          } else if (alertState === 'warning' && isJoint3) {
            // Glow Orange on Warning
            mat.color.set('#f59e0b');
            mat.emissive.set('#442200');
          } else {
            // Normal Thermal Heatmap mapping: Blue (cold) -> Green (warm)
            // Interpolate color based on joint temperature
            let temp = temperatures[0];
            if (name.includes('base')) temp = temperatures[0];
            else if (name.includes('shoulder')) temp = temperatures[1];
            else if (isJoint3) temp = temperatures[2];
            else if (name.includes('wrist')) temp = temperatures[3];
            else if (name.includes('tool') || name.includes('gripper')) temp = temperatures[4];

            const t = Math.max(0, Math.min(1, (temp - 25) / 40));
            const c = new THREE.Color('#2563eb').lerp(new THREE.Color('#22c55e'), t); // blue to green

            // Heat wave propagation: ripple heat wave along height
            const wave = Math.sin(elapsed * 4 + mesh.position.y * 5) * 0.06 + 0.94;
            c.multiplyScalar(wave);

            mat.color.copy(c);
            mat.emissive.set(0, 0, 0); // No emissive
          }
        }
      }
    });

    // Particle system motion inside Elbow joint coordinates
    if (smokeRef.current && alertState === 'critical') {
      const positions = smokeRef.current.geometry.attributes.position.array as Float32Array;
      const count = positions.length / 3;
      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += 0.02 + Math.random() * 0.01; // rise up
        positions[i * 3] += (Math.random() - 0.5) * 0.005;   // drift
        positions[i * 3 + 2] += (Math.random() - 0.5) * 0.005;

        if (positions[i * 3 + 1] > 1.2) {
          positions[i * 3] = (Math.random() - 0.5) * 0.1;
          positions[i * 3 + 1] = 0;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
        }
      }
      smokeRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // Smoke positions setup
  const particleCount = 30;
  const smokePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    smokePositions[i * 3] = (Math.random() - 0.5) * 0.1;
    smokePositions[i * 3 + 1] = Math.random() * 1.0;
    smokePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }

  return (
    <group position={[0, -0.6, 0]} scale={[1.2, 1.2, 1.2]}>
      {/* Platform ground */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[2.0, 2.2, 0.1, 32]} />
        <meshStandardMaterial color="#0c1122" roughness={0.6} metalness={0.7} />
      </mesh>

      {/* Render loaded 3D GLB model */}
      <primitive object={scene} />

      {/* Attach critical alert particles to affected joint coordinates */}
      {alertState === 'critical' && affectedJointId === 3 && (
        <group position={[0, 1.6, 0]}>
          {/* Particle smoke points */}
          <points ref={smokeRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[smokePositions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              color="#94a3b8"
              size={0.16}
              transparent
              opacity={0.35}
              depthWrite={false}
            />
          </points>
        </group>
      )}

      {/* Attach rotating emergency beacon on top of the base of the robot */}
      {alertState === 'critical' && (
        <group position={[0, 0.7, 0.3]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.1, 16]} />
            <meshStandardMaterial color="#111827" metalness={0.9} />
          </mesh>
          <mesh ref={beaconRef} position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.08, 16]} />
            <meshBasicMaterial color="#ef4444" />
            <pointLight color="#ef4444" intensity={2.5} distance={4} castShadow />
          </mesh>
        </group>
      )}
    </group>
  );
};
