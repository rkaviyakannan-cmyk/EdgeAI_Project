import React, { useEffect, useState } from 'react';
import { useTwinState } from '../../hooks/useTwinState';
import type { RobotAlertState } from './RobotState';
import { RobotAnimator } from './RobotAnimator';

interface RobotControllerProps {
  // Can be controlled by parent or global context
  overrideState?: RobotAlertState;
}

export const RobotController: React.FC<RobotControllerProps> = ({ overrideState }) => {
  const { telemetry, setSystemState } = useTwinState();
  const [activeState, setActiveState] = useState<RobotAlertState>('healthy');
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Sync state with global context or manual overrides
  useEffect(() => {
    if (overrideState) {
      setActiveState(overrideState);
    } else if (telemetry) {
      setActiveState(telemetry.alertLevel);
    }
  }, [telemetry, overrideState]);

  // Expose play/pause animations actions on the window object for future API/hardware triggers
  useEffect(() => {
    const playHealthyAnimation = () => {
      console.log('TwinController: Playing HEALTHY animation.');
      setIsPaused(false);
      setSystemState('healthy');
      setActiveState('healthy');
    };

    const playWarningAnimation = () => {
      console.log('TwinController: Playing WARNING animation.');
      setIsPaused(false);
      setSystemState('warning');
      setActiveState('warning');
    };

    const playCriticalAnimation = () => {
      console.log('TwinController: Playing CRITICAL animation (Freeze & Halt).');
      setIsPaused(false);
      setSystemState('critical');
      setActiveState('critical');
    };

    const pauseAnimation = () => {
      console.log('TwinController: Pausing animation cycle.');
      setIsPaused(true);
    };

    const resumeAnimation = () => {
      console.log('TwinController: Resuming animation cycle.');
      setIsPaused(false);
    };

    // Attach to global window object
    (window as any).robotController = {
      playHealthyAnimation,
      playWarningAnimation,
      playCriticalAnimation,
      pauseAnimation,
      resumeAnimation,
      currentState: activeState,
      isPaused: isPaused
    };

    return () => {
      delete (window as any).robotController;
    };
  }, [activeState, isPaused, setSystemState]);

  if (!telemetry) return null;

  return (
    <RobotAnimator 
      alertState={isPaused ? 'critical' : activeState} // Freeze if paused
      temperatures={telemetry.joints.map(j => j.temperature)}
      affectedJointId={telemetry.affectedComponent.includes('Joint 3') ? 3 : 0}
    />
  );
};
export default RobotController;
