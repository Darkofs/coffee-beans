import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function GrinderHopper3D({ impactTrigger = 0 }) {
  const mountRef = useRef(null);
  const bounceVelocityRef = useRef(0);

  useEffect(() => {
    if (impactTrigger > 0) {
      bounceVelocityRef.current = Math.min(0.18, bounceVelocityRef.current + 0.06);
    }
  }, [impactTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 1.55, 5.1);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Studio Lighting for brushed brass + matte black + smoked glass
    const ambient = new THREE.AmbientLight('#4A2B18', 1.1);
    scene.add(ambient);

    const warmKey = new THREE.DirectionalLight('#FFEED6', 2.6);
    warmKey.position.set(-3.2, 4.4, 3.8);
    scene.add(warmKey);

    const goldRim1 = new THREE.SpotLight('#F4C44E', 24, 18, Math.PI / 4, 0.55);
    goldRim1.position.set(3.5, 3.4, -1.8);
    scene.add(goldRim1);

    const goldRim2 = new THREE.PointLight('#F4C44E', 7.5, 9);
    goldRim2.position.set(-2.4, 1.6, -2.0);
    scene.add(goldRim2);

    const interiorGlow = new THREE.PointLight('#E69C32', 2.4, 4.2);
    interiorGlow.position.set(0, 0.9, 0.4);
    scene.add(interiorGlow);

    const hopperGroup = new THREE.Group();
    hopperGroup.position.set(0, -0.15, 0);
    scene.add(hopperGroup);

    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: '#17110E',
      roughness: 0.42,
      metalness: 0.52,
    });

    const brushedBrassMat = new THREE.MeshStandardMaterial({
      color: '#DFAD42',
      roughness: 0.24,
      metalness: 0.92,
    });

    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#2B1B11',
      roughness: 0.14,
      metalness: 0.08,
      transmission: 0.42,
      transparent: true,
      opacity: 0.84,
      ior: 1.5,
      thickness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
    });

    // 1. Matte-black precision grinder collar base
    const baseProfile = [
      new THREE.Vector2(0.01, -1.35),
      new THREE.Vector2(1.02, -1.35),
      new THREE.Vector2(1.06, -1.22),
      new THREE.Vector2(0.95, -1.16),
      new THREE.Vector2(0.92, -0.82),
      new THREE.Vector2(0.76, -0.62),
      new THREE.Vector2(0.56, -0.45),
      new THREE.Vector2(0.54, -0.25),
    ];
    const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 64), matteBlackMat);
    hopperGroup.add(baseMesh);

    // 2. Brushed brass dosing ring & neck collar
    const brassCollarGeo = new THREE.CylinderGeometry(0.62, 0.66, 0.22, 64, 1, false);
    const brassCollar = new THREE.Mesh(brassCollarGeo, brushedBrassMat);
    brassCollar.position.y = -0.22;
    hopperGroup.add(brassCollar);

    const brassNeckRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.036, 20, 64),
      brushedBrassMat
    );
    brassNeckRing.rotation.x = Math.PI / 2;
    brassNeckRing.position.y = -0.11;
    hopperGroup.add(brassNeckRing);

    const brassLowerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.032, 20, 64),
      brushedBrassMat
    );
    brassLowerRing.rotation.x = Math.PI / 2;
    brassLowerRing.position.y = -1.16;
    hopperGroup.add(brassLowerRing);

    // Brass bean-gate pull lever
    const leverStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.45, 16),
      brushedBrassMat
    );
    leverStem.rotation.z = Math.PI / 2;
    leverStem.position.set(0.76, -0.22, 0.1);
    hopperGroup.add(leverStem);

    const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 16), brushedBrassMat);
    leverKnob.position.set(1.0, -0.22, 0.1);
    hopperGroup.add(leverKnob);

    // 3. Flared smoked-glass bean funnel bowl
    const funnelProfile = [
      new THREE.Vector2(0.49, -0.14),
      new THREE.Vector2(0.56, 0.14),
      new THREE.Vector2(0.84, 0.56),
      new THREE.Vector2(1.22, 1.06),
      new THREE.Vector2(1.36, 1.24),
      new THREE.Vector2(1.38, 1.31),
    ];
    const funnelMesh = new THREE.Mesh(new THREE.LatheGeometry(funnelProfile, 72), smokedGlassMat);
    hopperGroup.add(funnelMesh);

    const topRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.375, 0.038, 22, 72),
      brushedBrassMat
    );
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 1.31;
    hopperGroup.add(topRim);

    const throatCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.18, 0.45, 48),
      new THREE.MeshStandardMaterial({ color: '#0A0503', roughness: 0.75 })
    );
    throatCone.position.y = -0.1;
    hopperGroup.add(throatCone);

    // Pre-settled dark roasted beans inside hopper base
    const innerBeanMat = new THREE.MeshPhysicalMaterial({
      color: '#34170B',
      roughness: 0.28,
      clearcoat: 0.65,
    });
    const beanBedGeo = new THREE.SphereGeometry(0.085, 14, 12);
    beanBedGeo.scale(0.8, 1.15, 0.6);
    for (let i = 0; i < 36; i += 1) {
      const r = 0.08 + Math.random() * 0.42;
      const a = Math.random() * Math.PI * 2;
      const b = new THREE.Mesh(beanBedGeo, innerBeanMat);
      b.position.set(Math.cos(a) * r, 0.02 + Math.random() * 0.14, Math.sin(a) * r);
      b.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      hopperGroup.add(b);
    }

    let targetRotY = 0;
    let targetRotX = 0;
    const onMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetRotY = nx * 0.16;
      targetRotX = ny * 0.07;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let animId = 0;
    let yDisp = 0;
    let t = 0;
    const renderLoop = () => {
      t += 0.016;
      bounceVelocityRef.current -= yDisp * 0.22;
      bounceVelocityRef.current *= 0.84;
      yDisp += bounceVelocityRef.current;

      hopperGroup.position.y = -0.15 - Math.abs(yDisp) * 0.45 + Math.sin(t * 1.4) * 0.018;
      hopperGroup.rotation.y = THREE.MathUtils.lerp(
        hopperGroup.rotation.y,
        targetRotY + Math.sin(t * 0.7) * 0.04,
        0.06
      );
      hopperGroup.rotation.x = THREE.MathUtils.lerp(hopperGroup.rotation.x, targetRotX, 0.06);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderLoop);
    };
    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[440px] aspect-[10/11] select-none">
      <div
        className="pointer-events-none absolute inset-6 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(244, 196, 78, 0.24), rgba(50, 24, 10, 0.1) 55%, transparent 78%)',
        }}
      />
      <div ref={mountRef} className="relative h-full w-full" />
    </div>
  );
}
