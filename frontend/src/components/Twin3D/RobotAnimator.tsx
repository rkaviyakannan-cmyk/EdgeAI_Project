import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotAlertState, JointAngleConfig } from './RobotState';
import { KEYFRAME_POSES } from './RobotState';
import { RobotModel } from './RobotModel';

interface RobotAnimatorProps {
  alertState: RobotAlertState;
  temperatures: number[];
  affectedJointId: number;
}

// Cubic easing function
const easeInOutCubic = (t: number): number => {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const RobotAnimator: React.FC<RobotAnimatorProps> = ({
  alertState,
  temperatures,
  affectedJointId
}) => {
  // Store the active joints rotation angles
  const [currentAngles, setCurrentAngles] = useState<JointAngleConfig>(KEYFRAME_POSES[0]);

  // Animation timeline states
  const activeStep = useRef<number>(0);
  const progress = useRef<number>(0.0);
  const isPaused = useRef<boolean>(false);
  
  // Hesitation timer for Warning state
  const hesitationTimer = useRef<number>(0.0);
  const HESITATION_DURATION = 0.5; // 500ms hesitation delay

  // Store references to the actual 3D bone nodes in the GLB scene
  const boundJoints = useRef<Record<string, THREE.Object3D>>({});

  const handleJointsBound = (joints: Record<string, THREE.Object3D>) => {
    boundJoints.current = joints;
  };

  // Trajectory loop running at 60 FPS
  useFrame((state, delta) => {
    if (alertState === 'critical') {
      // 1. Critical State: Robot immediately stops. Pose freezes.
      return;
    }

    if (isPaused.current) {
      return;
    }

    const speedFactor = alertState === 'warning' ? 0.4 : 1.0;
    // Step duration: 1.2s normal, 3.0s warning
    const stepDuration = alertState === 'warning' ? 3.0 : 1.2;

    // 2. Hesitation Logic in Warning State
    if (alertState === 'warning' && progress.current === 0.0) {
      hesitationTimer.current += delta;
      
      // Perform hesitation micro-vibrations on elbow joint
      if (boundJoints.current.j3) {
        // High frequency shake on Joint 3 (Elbow)
        const jitter = Math.sin(state.clock.getElapsedTime() * 60) * 0.015;
        boundJoints.current.j3.rotation.z = (KEYFRAME_POSES[activeStep.current].j3 * Math.PI) / 180 + jitter;
      }

      if (hesitationTimer.current < HESITATION_DURATION) {
        // Hold progress at 0 during hesitation
        return;
      }
    }

    // Accumulate timeline progress
    progress.current += (delta / stepDuration) * speedFactor;

    // Boundary check for step completion
    if (progress.current >= 1.0) {
      progress.current = 0.0;
      hesitationTimer.current = 0.0;
      activeStep.current = (activeStep.current + 1) % KEYFRAME_POSES.length;
    }

    // Get active poses to interpolate
    const currentPose = KEYFRAME_POSES[activeStep.current];
    const nextPose = KEYFRAME_POSES[(activeStep.current + 1) % KEYFRAME_POSES.length];

    // Apply cubic easing to progression
    const t = easeInOutCubic(progress.current);

    // 3. Inverse Kinematics style synchronized interpolation
    const interpolated: JointAngleConfig = {
      j1: currentPose.j1 + (nextPose.j1 - currentPose.j1) * t,
      j2: currentPose.j2 + (nextPose.j2 - currentPose.j2) * t,
      j3: currentPose.j3 + (nextPose.j3 - currentPose.j3) * t,
      j4: currentPose.j4 + (nextPose.j4 - currentPose.j4) * t,
      j5: currentPose.j5 + (nextPose.j5 - currentPose.j5) * t,
      j6: currentPose.j6 + (nextPose.j6 - currentPose.j6) * t,
      gripper: currentPose.gripper + (nextPose.gripper - currentPose.gripper) * t
    };

    // Update state to trigger component renders (needed for fallback/UI panels)
    setCurrentAngles(interpolated);

    // 4. Directly rotate GLB bones to bypass React render loop (Direct Node Manipulation for 60 FPS)
    const joints = boundJoints.current;
    if (joints.j1) joints.j1.rotation.y = (interpolated.j1 * Math.PI) / 180;
    if (joints.j2) joints.j2.rotation.z = (interpolated.j2 * Math.PI) / 180;
    if (joints.j3) joints.j3.rotation.z = (interpolated.j3 * Math.PI) / 180;
    if (joints.j4) joints.j4.rotation.y = (interpolated.j4 * Math.PI) / 180;
    if (joints.j5) joints.j5.rotation.x = (interpolated.j5 * Math.PI) / 180;
    
    // Gripper finger synchronization (moves left/right depending on gripper variable)
    const gripOffset = interpolated.gripper * 0.12; // Gripper width
    if (joints.gripperLeft) joints.gripperLeft.position.x = -gripOffset;
    if (joints.gripperRight) joints.gripperRight.position.x = gripOffset;
  });

  return (
    <RobotModel 
      angles={currentAngles}
      temperatures={temperatures}
      alertState={alertState}
      affectedJointId={affectedJointId}
      onJointsBound={handleJointsBound}
    />
  );
};
export default RobotAnimator;
