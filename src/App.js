import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

export default function BlochSphere() {
  const mountRef = useRef(null);
  const [theta, setTheta] = useState(Math.PI / 4);
  const [phi, setPhi] = useState(Math.PI / 4);
  const thetaRef = useRef(theta);
  const phiRef = useRef(phi);
  const [autoRotate, setAutoRotate] = useState(false);
  const autoRotateRef = useRef(false);
  const cameraRotationRef = useRef({ x: 0.5, y: 0.8 });
  const autoRotateAngleRef = useRef(0);


  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    thetaRef.current = theta;
  }, [theta]);

  useEffect(() => {
    phiRef.current = phi;
  }, [phi]);

  useEffect(() => {
    if (!mountRef.current) return;

    let isMounted = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e27);

    // Get canvas dimensions first
    const width = mountRef.current?.clientWidth || 800;
    const height = mountRef.current?.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(
      75,
      width / height,
      0.1,
      1000
    );
    camera.position.set(3, 3, 3);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x0a0e27);

    if (mountRef.current && isMounted) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 0.8);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Transparent sphere
    const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
    const sphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x4a90e2,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);

    // Wireframe
    const wireframe = new THREE.LineSegments(
      new THREE.EdgesGeometry(sphereGeometry),
      new THREE.LineBasicMaterial({ color: 0x4a90e2, transparent: true, opacity: 0.3 })
    );
    scene.add(wireframe);

    // Axes

    // X axis (red)
    const xGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(1.5, 0, 0)
    ]);
    const xAxis = new THREE.Line(xGeometry, new THREE.LineBasicMaterial({ color: 0xff4444 }));
    scene.add(xAxis);

    // Y axis (green)
    const yGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -1.5, 0),
      new THREE.Vector3(0, 1.5, 0)
    ]);
    const yAxis = new THREE.Line(yGeometry, new THREE.LineBasicMaterial({ color: 0x44ff44 }));
    scene.add(yAxis);

    // Z axis (blue)
    const zGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -1.5),
      new THREE.Vector3(0, 0, 1.5)
    ]);
    const zAxis = new THREE.Line(zGeometry, new THREE.LineBasicMaterial({ color: 0x4444ff }));
    scene.add(zAxis);

    // State vector arrow (scaled to fit inside sphere)
    const arrowGroup = new THREE.Group();
    const arrowGeometry = new THREE.CylinderGeometry(0, 0.06, 0.15, 16);
    const arrowMaterial = new THREE.MeshPhongMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 0.3 });
    const arrowHead = new THREE.Mesh(arrowGeometry, arrowMaterial);
    arrowHead.position.y = 0.85; // Position at 85% of sphere radius
    arrowGroup.add(arrowHead);

    const shaftGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.7, 16);
    const shaft = new THREE.Mesh(shaftGeometry, arrowMaterial);
    shaft.position.y = 0.35; // Center the shaft
    arrowGroup.add(shaft);

    scene.add(arrowGroup);

    // State sphere
    const stateGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const stateMaterial = new THREE.MeshPhongMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
      emissiveIntensity: 0.5
    });
    const stateSphere = new THREE.Mesh(stateGeometry, stateMaterial);
    scene.add(stateSphere);

    // Labels

    function createLabel(text, color) {
      const labelCanvas = document.createElement('canvas');
      const ctx = labelCanvas.getContext('2d');
      labelCanvas.width = 128;
      labelCanvas.height = 64;
      ctx.fillStyle = color;
      ctx.font = 'Bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(text, 64, 48);

      const texture = new THREE.CanvasTexture(labelCanvas);
      const material = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(material);
      sprite.scale.set(0.5, 0.25, 1);
      return sprite;
    }

    const label0 = createLabel('|0⟩', '#4444ff');
    label0.position.set(0, 0, 1.7);
    scene.add(label0);

    const label1 = createLabel('|1⟩', '#ff4444');
    label1.position.set(0, 0, -1.7);
    scene.add(label1);

    // Mouse controls - completely rewritten
    let isMouseDown = false;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseDown = (event) => {
      isMouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
      event.preventDefault();
    };

    const handleMouseMove = (event) => {
      if (!isMouseDown) return;

      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;

      // Update camera rotation
      cameraRotationRef.current.y += deltaX * 0.01;
      cameraRotationRef.current.x += deltaY * 0.01;

      // Clamp vertical rotation
      cameraRotationRef.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraRotationRef.current.x));

      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handleMouseUp = () => {
      isMouseDown = false;
    };

    // Add mouse event listeners
    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    function updateStateVector(t, p) {
      const x = Math.sin(t) * Math.cos(p);
      const y = Math.sin(t) * Math.sin(p);
      const z = Math.cos(t);

      // Position the state sphere on the Bloch sphere surface
      stateSphere.position.set(x, z, y);

      // Update arrow direction to point to the state
      const direction = new THREE.Vector3(x, z, y);
      const axis = new THREE.Vector3(0, 1, 0);
      const quaternion = new THREE.Quaternion();
      // Ensure the direction vector is normalized before use
      if (direction.lengthSq() > 0) {
        quaternion.setFromUnitVectors(axis, direction.clone().normalize());
      }
      arrowGroup.quaternion.copy(quaternion);
      arrowGroup.position.set(0, 0, 0);
    }

    // Prevent context menu on right click
    renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    // Animation
    let animationId;

    function animate() {
      animationId = requestAnimationFrame(animate);

      // Handle auto-rotation
      if (autoRotateRef.current) {
        autoRotateAngleRef.current += 0.01;
        phiRef.current = autoRotateAngleRef.current % (2 * Math.PI);
      }

      // Update camera position based on mouse rotation
      const radius = 3;
      const cameraRotation = cameraRotationRef.current;

      // Simple spherical coordinates
      camera.position.x = radius * Math.cos(cameraRotation.x) * Math.cos(cameraRotation.y);
      camera.position.y = radius * Math.sin(cameraRotation.x);
      camera.position.z = radius * Math.cos(cameraRotation.x) * Math.sin(cameraRotation.y);
      camera.lookAt(0, 0, 0);

      // Use auto-rotate angle if active, otherwise use phi state
      updateStateVector(thetaRef.current, phiRef.current);
      renderer.render(scene, camera);
    }
    animate();

    const handleResize = () => {
      if (mountRef.current) {
        const newWidth = mountRef.current.clientWidth;
        const newHeight = mountRef.current.clientHeight;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      const currentMount = mountRef.current;

      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('contextmenu', (e) => e.preventDefault());
      }

      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }

      cancelAnimationFrame(animationId);
      renderer.dispose();
    };
  }, []);

  useEffect(() => { thetaRef.current = theta; }, [theta]);
  useEffect(() => { phiRef.current = phi; }, [phi]);

  const a = Math.cos(theta / 2);
  const b = Math.sin(theta / 2);

  return (
    <div className="bloch-container">
      <div ref={mountRef} className="bloch-canvas" />

      <div className="controls-panel">
        <div className="controls-grid">
          <div className="control-group">
            <label className="control-label">
              θ (Theta): {(theta * 180 / Math.PI).toFixed(1)}°
            </label>
            <input
              type="range"
              min="0"
              max={Math.PI}
              step="0.01"
              value={theta}
              onChange={(e) => setTheta(parseFloat(e.target.value))}
              className="control-slider"
            />
          </div>

          <div className="control-group">
            <label className="control-label">
              φ (Phi): {(phi * 180 / Math.PI).toFixed(1)}°
            </label>
            <input
              type="range"
              min="0"
              max={2 * Math.PI}
              step="0.01"
              value={phi}
              onChange={(e) => setPhi(parseFloat(e.target.value))}
              className="control-slider"
            />
          </div>
        </div>

        <div className="button-group">
          <button
            onClick={() => { setTheta(0); setPhi(0); }}
            className="btn btn-blue"
          >
            |0⟩ State
          </button>
          <button
            onClick={() => { setTheta(Math.PI); setPhi(0); }}
            className="btn btn-red"
          >
            |1⟩ State
          </button>
          <button
            onClick={() => { setTheta(Math.PI / 2); setPhi(0); }}
            className="btn btn-green"
          >
            |+⟩ State
          </button>
          <button
            onClick={() => { setTheta(Math.PI / 2); setPhi(Math.PI); }}
            className="btn btn-yellow"
          >
            |-⟩ State
          </button>
          <button
            onClick={() => {
              if (!autoRotate) {
                // Start auto-rotate from current phi position
                autoRotateAngleRef.current = phiRef.current;
              }
              setAutoRotate(!autoRotate);
            }}
            className={`btn ${autoRotate ? 'btn-purple' : 'btn-gray'}`}
          >
            {autoRotate ? 'Stop Rotation' : 'Auto Rotate'}
          </button>
        </div>

        <div className="state-info">
          <div className="state-title">Quantum State:</div>
          <div className="state-equation">
            |ψ⟩ = {a.toFixed(3)}|0⟩ + {b.toFixed(3)}e^(i×{phi.toFixed(2)})|1⟩
          </div>
          <div className="state-help">
            Drag to rotate camera • Yellow arrow shows quantum state vector
          </div>
        </div>
      </div>
    </div>
  );
}
