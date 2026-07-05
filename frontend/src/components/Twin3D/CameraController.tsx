import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { RobotAlertState } from './RobotState';

interface CameraControllerProps {
  alertState: RobotAlertState;
  affectedJointId: number;
  resetTrigger: boolean;
  controlsRef: React.RefObject<any>;
}

export const CameraController: React.FC<CameraControllerProps> = ({
  alertState,
  affectedJointId,
  resetTrigger,
  controlsRef
}) => {
  const { camera } = useThree();
  const isMoving = useRef<boolean>(true);

  // Home camera vectors
  const homePos = new THREE.Vector3(3.5, 3.5, 4.5);
  const homeTarget = new THREE.Vector3(0, 0.5, 0);

  // Joint 3 (Elbow) focus vectors
  const jointPos = new THREE.Vector3(1.2, 1.7, 1.8);
  const jointTarget = new THREE.Vector3(0, 1.5, 0);

  // End Effector focus vectors
  const effectorPos = new THREE.Vector3(1.0, 0.6, 1.4);
  const effectorTarget = new THREE.Vector3(0, 0.1, 0);

  // Active targets
  const targetCameraPos = useRef<THREE.Vector3>(homePos.clone());
  const targetLookAt = useRef<THREE.Vector3>(homeTarget.clone());

  // Listen to alert state transitions to fly to target coordinates
  useEffect(() => {
    if (alertState !== 'healthy' && affectedJointId === 3) {
      // Focus close on the elbow joint (faulty joint)
      targetCameraPos.current.copy(jointPos);
      targetLookAt.current.copy(jointTarget);
    } else {
      // Focus on overall robot
      targetCameraPos.current.copy(homePos);
      targetLookAt.current.copy(homeTarget);
    }
    isMoving.current = true;
  }, [alertState, affectedJointId]);

  // Reset trigger callback
  useEffect(() => {
    if (resetTrigger) {
      camera.position.copy(homePos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(homeTarget);
        controlsRef.current.update();
      }
      targetCameraPos.current.copy(homePos);
      targetLookAt.current.copy(homeTarget);
      isMoving.current = false;
    }
  }, [resetTrigger]);

  // Register window triggers for focus options
  useEffect(() => {
    const focusOnEndEffector = () => {
      console.log('CameraController: Focusing camera on End Effector.');
      targetCameraPos.current.copy(effectorPos);
      targetLookAt.current.copy(effectorTarget);
      isMoving.current = true;
    };

    const focusOnFaultyJoint = () => {
      console.log('CameraController: Focusing camera on Faulty Joint (J3).');
      targetCameraPos.current.copy(jointPos);
      targetLookAt.current.copy(jointTarget);
      isMoving.current = true;
    };

    const resetCamera = () => {
      console.log('CameraController: Resetting camera viewpoint.');
      targetCameraPos.current.copy(homePos);
      targetLookAt.current.copy(homeTarget);
      isMoving.current = true;
    };

    // Attach controllers to global scope
    (window as any).cameraController = {
      focusOnEndEffector,
      focusOnFaultyJoint,
      resetCamera
    };

    return () => {
      delete (window as any).cameraController;
    };
  }, []);

  useFrame(() => {
    if (!isMoving.current) return;

    // Smoothly interpolate (lerp) camera position
    camera.position.lerp(targetCameraPos.current, 0.05);

    // Smoothly interpolate (lerp) OrbitControls lookAt target
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookAt.current, 0.05);
      controlsRef.current.update();
    }

    // Stop animating when we get very close to target coordinates
    if (camera.position.distanceTo(targetCameraPos.current) < 0.01) {
      isMoving.current = false;
    }
  });

  return null;
};
export default CameraController;
