export type RobotAlertState = 'healthy' | 'warning' | 'critical';

export interface JointAngleConfig {
  j1: number; // Base Rotation
  j2: number; // Shoulder
  j3: number; // Elbow
  j4: number; // Wrist Pitch
  j5: number; // Wrist Roll
  j6: number; // Wrist Yaw / Gripper Rot
  gripper: number; // 0.0 (Closed) to 1.0 (Fully Open)
}

// 12 keyframes mapping the detailed pick-and-place sequence
export const KEYFRAME_POSES: JointAngleConfig[] = [
  // 0. Home Pose (Neutral)
  { j1: 0, j2: 15, j3: -15, j4: 0, j5: 0, j6: 0, gripper: 0.5 },
  
  // 1. Base Rotates to target bin (60 degrees)
  { j1: 60, j2: 15, j3: -15, j4: 0, j5: 0, j6: 0, gripper: 0.5 },
  
  // 2. Shoulder Lowers toward item
  { j1: 60, j2: 45, j3: -30, j4: 10, j5: 0, j6: 0, gripper: 0.5 },
  
  // 3. Elbow Extends to contact point
  { j1: 60, j2: 50, j3: -65, j4: 25, j5: 0, j6: 0, gripper: 0.5 },
  
  // 4. Wrist Aligns vertically with the payload
  { j1: 60, j2: 50, j3: -65, j4: 40, j5: 0, j6: 0, gripper: 0.5 },
  
  // 5. Gripper Opens to prepare for grasp
  { j1: 60, j2: 50, j3: -65, j4: 40, j5: 0, j6: 0, gripper: 1.0 },
  
  // 6. Gripper Closes (securing the component)
  { j1: 60, j2: 50, j3: -65, j4: 40, j5: 0, j6: 0, gripper: 0.0 },
  
  // 7. Arm Lifts up vertically with payload
  { j1: 60, j2: 15, j3: -15, j4: 0, j5: 0, j6: 0, gripper: 0.0 },
  
  // 8. Base Returns / Rotates to deposit location (-60 degrees)
  { j1: -60, j2: 15, j3: -15, j4: 0, j5: 0, j6: 0, gripper: 0.0 },
  
  // 9. Arm lowers and reaches target deposit coordinate
  { j1: -60, j2: 48, j3: -60, j4: 35, j5: 0, j6: 0, gripper: 0.0 },
  
  // 10. Gripper Opens (depositing the component)
  { j1: -60, j2: 48, j3: -60, j4: 35, j5: 0, j6: 0, gripper: 1.0 },
  
  // 11. Arm Lifts and Base prepares to return home
  { j1: -60, j2: 15, j3: -15, j4: 0, j5: 0, j6: 0, gripper: 0.8 }
];

export interface RobotState {
  alertState: RobotAlertState;
  speedMultiplier: number;
  isPaused: boolean;
  activeStep: number;
  stepProgress: number; // 0.0 to 1.0 within active step
  currentAngles: JointAngleConfig;
  targetAngles: JointAngleConfig;
  temperatures: number[];
  affectedJointId: number;
}
export default KEYFRAME_POSES;
