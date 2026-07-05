import React, { Component, Suspense } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { GLBRobotArm } from './GLBRobotArm';
import { ProceduralRobotArm } from './ProceduralRobotArm';

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class RobotErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn("3D Robot GLB load failed, falling back to procedural twin. Details:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface RobotArmProps {
  angles: number[];
  temperatures: number[];
  alertState: 'healthy' | 'warning' | 'critical';
  affectedJointId: number;
}

export const RobotArm: React.FC<RobotArmProps> = (props) => {
  return (
    <RobotErrorBoundary fallback={<ProceduralRobotArm {...props} />}>
      <Suspense fallback={<ProceduralRobotArm {...props} />}>
        <GLBRobotArm {...props} />
      </Suspense>
    </RobotErrorBoundary>
  );
};
export default RobotArm;
