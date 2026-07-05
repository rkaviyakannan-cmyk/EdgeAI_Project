import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid } from '@react-three/drei';
import type { RobotAlertState } from './RobotState';
import { RobotController } from './RobotController';
import { CameraController } from './CameraController';

interface DigitalTwinSceneProps {
  alertState: RobotAlertState;
  affectedJointId: number;
  resetTrigger: boolean;
}

export const DigitalTwinScene: React.FC<DigitalTwinSceneProps> = ({
  alertState,
  affectedJointId,
  resetTrigger
}) => {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full z-0 cursor-grab active:cursor-grabbing">
      <Canvas 
        shadows 
        camera={{ position: [3.5, 3.5, 4.5], fov: 45 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        {/* Physically Based Industrial Lighting */}
        <ambientLight intensity={0.55} />
        <directionalLight 
          castShadow 
          position={[5, 10, 5]} 
          intensity={1.3} 
          shadow-mapSize-width={1024} 
          shadow-mapSize-height={1024} 
          shadow-bias={-0.0001}
        />
        <spotLight 
          position={[-5, 8, -2]} 
          angle={0.3} 
          penumbra={1} 
          intensity={0.7} 
        />
        <pointLight position={[0, 4.5, 0]} intensity={0.9} />

        {/* Factory Floor Grid under platform */}
        <Grid 
          position={[0, -0.62, 0]}
          args={[10.5, 10.5]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={2.0}
          sectionThickness={1.0}
          sectionColor="#00e5ff"
          fadeDistance={30}
        />

        {/* State-controlled Robotic Arm Twin */}
        <RobotController overrideState={alertState} />

        {/* Orbit Controls with Damping */}
        <OrbitControls 
          ref={controlsRef} 
          enableDamping 
          dampingFactor={0.05}
          minDistance={1.8}
          maxDistance={8.5}
        />
        
        {/* Premium HDR Ambient Reflections */}
        <Environment preset="night" />

        {/* Cinematic Camera Lerper */}
        <CameraController 
          alertState={alertState}
          affectedJointId={affectedJointId}
          resetTrigger={resetTrigger}
          controlsRef={controlsRef}
        />
      </Canvas>
    </div>
  );
};
export default DigitalTwinScene;
