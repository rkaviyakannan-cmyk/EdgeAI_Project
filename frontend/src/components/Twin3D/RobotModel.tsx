import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotAlertState, JointAngleConfig } from './RobotState';
import { JointController } from './JointController';

interface RobotModelProps {
  angles: JointAngleConfig;
  temperatures: number[];
  alertState: RobotAlertState;
  affectedJointId: number;
  onJointsBound?: (joints: Record<string, THREE.Object3D>) => void;
}

export const RobotModel: React.FC<RobotModelProps> = ({
  angles,
  temperatures,
  alertState,
  affectedJointId,
  onJointsBound
}) => {
  // Try to load the GLB model
  const { scene } = useGLTF('/assets/models/robot_arm.glb');
  
  // Joint node references
  const j1Ref = useRef<THREE.Object3D | null>(null);
  const j2Ref = useRef<THREE.Object3D | null>(null);
  const j3Ref = useRef<THREE.Object3D | null>(null);
  const j4Ref = useRef<THREE.Object3D | null>(null);
  const j5Ref = useRef<THREE.Object3D | null>(null);
  const gripperLeftRef = useRef<THREE.Object3D | null>(null);
  const gripperRightRef = useRef<THREE.Object3D | null>(null);
  
  // Effects refs
  const beaconRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Points>(null);

  useEffect(() => {
    if (!scene) return;

    // Clear previous binds
    j1Ref.current = null;
    j2Ref.current = null;
    j3Ref.current = null;
    j4Ref.current = null;
    j5Ref.current = null;
    gripperLeftRef.current = null;
    gripperRightRef.current = null;

    // Traverse and bind joint refs dynamically
    scene.traverse((node) => {
      const name = node.name.toLowerCase();
      
      if (name.includes('base') || name.includes('turntable') || name.includes('joint1')) {
        if (!j1Ref.current) j1Ref.current = node;
      } else if (name.includes('shoulder') || name.includes('arm1') || name.includes('joint2')) {
        if (!j2Ref.current) j2Ref.current = node;
      } else if (name.includes('elbow') || name.includes('forearm') || name.includes('joint3')) {
        if (!j3Ref.current) j3Ref.current = node;
      } else if (name.includes('wrist_pitch') || name.includes('wrist') || name.includes('joint4')) {
        if (!j4Ref.current) j4Ref.current = node;
      } else if (name.includes('roll') || name.includes('hand') || name.includes('joint5')) {
        if (!j5Ref.current) j5Ref.current = node;
      } else if (name.includes('gripper_l') || name.includes('finger_l')) {
        if (!gripperLeftRef.current) gripperLeftRef.current = node;
      } else if (name.includes('gripper_r') || name.includes('finger_r')) {
        if (!gripperRightRef.current) gripperRightRef.current = node;
      }

      // Configure shadows and metallic PBR properties
      if (node.type === 'Mesh' || node.type === 'SkinnedMesh') {
        node.castShadow = true;
        node.receiveShadow = true;
        
        const mesh = node as THREE.Mesh;
        if (mesh.material) {
          const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as any;
          if (mat) {
            mat.metalness = 0.92;
            mat.roughness = 0.18;
            mat.clearcoat = 0.7;
            mat.clearcoatRoughness = 0.08;
          }
        }
      }
    });

    // Skeleton hierarchy fallbacks if heuristic fails
    const children = scene.children;
    if (!j1Ref.current && children.length > 0) j1Ref.current = children[0];
    if (j1Ref.current && !j2Ref.current && j1Ref.current.children.length > 0) {
      j2Ref.current = j1Ref.current.children[0];
    }
    if (j2Ref.current && !j3Ref.current && j2Ref.current.children.length > 0) {
      j3Ref.current = j2Ref.current.children[0];
    }
    if (j3Ref.current && !j4Ref.current && j3Ref.current.children.length > 0) {
      j4Ref.current = j3Ref.current.children[0];
    }
    if (j4Ref.current && !j5Ref.current && j4Ref.current.children.length > 0) {
      j5Ref.current = j4Ref.current.children[0];
    }

    // Report bound joints to animator
    if (onJointsBound) {
      const bound: Record<string, THREE.Object3D> = {};
      if (j1Ref.current) bound.j1 = j1Ref.current;
      if (j2Ref.current) bound.j2 = j2Ref.current;
      if (j3Ref.current) bound.j3 = j3Ref.current;
      if (j4Ref.current) bound.j4 = j4Ref.current;
      if (j5Ref.current) bound.j5 = j5Ref.current;
      if (gripperLeftRef.current) bound.gripperLeft = gripperLeftRef.current;
      if (gripperRightRef.current) bound.gripperRight = gripperRightRef.current;
      onJointsBound(bound);
    }
  }, [scene, onJointsBound]);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    // 1. Rotate Emergency Beacon Light (Rotating Beacon)
    if (beaconRef.current && alertState === 'critical') {
      beaconRef.current.rotation.y = elapsed * 12;
    }

    // 2. Animate Smoke Emitter coordinates (Active in Critical mode)
    if (smokeRef.current && alertState === 'critical') {
      const positions = smokeRef.current.geometry.attributes.position.array as Float32Array;
      const count = positions.length / 3;
      for (let i = 0; i < count; i++) {
        // Smoke rise
        positions[i * 3 + 1] += 0.02 + Math.random() * 0.01;
        positions[i * 3] += (Math.random() - 0.5) * 0.005;
        positions[i * 3 + 2] += (Math.random() - 0.5) * 0.005;

        // Loop back to joint pivot
        if (positions[i * 3 + 1] > 1.2) {
          positions[i * 3] = (Math.random() - 0.5) * 0.1;
          positions[i * 3 + 1] = 0;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
        }
      }
      smokeRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // Prepare smoke positions
  const smokePositions = React.useMemo(() => {
    const count = 35;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.1;
      arr[i * 3 + 1] = Math.random() * 1.0;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
    }
    return arr;
  }, []);

  return (
    <group position={[0, -0.6, 0]} scale={[1.2, 1.2, 1.2]}>
      {/* FACTORY PLATFORM BASE MESH */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[2.0, 2.2, 0.1, 32]} />
        <meshStandardMaterial color="#0c1122" roughness={0.5} metalness={0.8} />
      </mesh>

      {/* NESTED JOINT HIERARCHY FOR ROTATION RENDERS */}
      <JointController 
        name="Base (J1)" 
        axis="y" 
        angle={angles.j1} 
        temperature={temperatures[0]} 
        isAffected={affectedJointId === 1}
        alertState={alertState}
      >
        <JointController 
          name="Shoulder (J2)" 
          axis="z" 
          angle={angles.j2} 
          temperature={temperatures[1]} 
          isAffected={affectedJointId === 2}
          alertState={alertState}
        >
          <JointController 
            name="Elbow (J3)" 
            axis="z" 
            angle={angles.j3} 
            temperature={temperatures[2]} 
            isAffected={affectedJointId === 3}
            alertState={alertState}
          >
            <JointController 
              name="Wrist Pitch (J4)" 
              axis="y" 
              angle={angles.j4} 
              temperature={temperatures[3]} 
              isAffected={affectedJointId === 4}
              alertState={alertState}
            >
              <JointController 
                name="Wrist Roll (J5)" 
                axis="x" 
                angle={angles.j5} 
                temperature={temperatures[4]} 
                isAffected={affectedJointId === 5}
                alertState={alertState}
              >
                {/* Renders the loaded GLB skeletal mesh */}
                <primitive object={scene} />

                {/* Gripper open-close translations will be applied to bone joints inside scene directly */}
              </JointController>
            </JointController>
          </JointController>
        </JointController>
      </JointController>

      {/* AUXILIARY CRITICAL ALERTS: EMERGENCY BEACON & SMOKE OUTLETS */}
      {alertState === 'critical' && (
        <group position={[0, 0.7, 0.35]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.07, 0.08, 0.1, 16]} />
            <meshStandardMaterial color="#1f2937" metalness={0.9} />
          </mesh>
          <mesh ref={beaconRef} position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 16]} />
            <meshBasicMaterial color="#ef4444" />
            <pointLight color="#ef4444" intensity={2.8} distance={4} castShadow />
          </mesh>
        </group>
      )}

      {alertState === 'critical' && affectedJointId === 3 && (
        <group position={[0, 1.7, 0]}>
          <points ref={smokeRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[smokePositions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              color="#94a3b8"
              size={0.15}
              transparent
              opacity={0.35}
              depthWrite={false}
            />
          </points>
        </group>
      )}
    </group>
  );
};
export default RobotModel;
