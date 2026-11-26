import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeHeroCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Dimensions
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 18;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Group for mouse parallax
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Central 3D Jewel / Polyhedron (Theme: Crimson Red #A4002B)
    const gemGeometry = new THREE.IcosahedronGeometry(3.6, 0);
    const gemMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xA4002B, // Exact Crimson Red
      emissive: 0x450014, // Exact Deep Wine
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      wireframe: false,
      transparent: true,
      opacity: 0.94,
    });
    const gemMesh = new THREE.Mesh(gemGeometry, gemMaterial);
    mainGroup.add(gemMesh);

    // Wireframe overlay for modern tech aesthetic
    const wireframeGeometry = new THREE.IcosahedronGeometry(3.64, 0);
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0xD5B1A0, // Exact Soft Rose
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const wireMesh = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
    mainGroup.add(wireMesh);

    // 2. Orbital Torus Ring 1 (Crimson Red #A4002B)
    const ring1Geom = new THREE.TorusGeometry(5.8, 0.08, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xA4002B,
      roughness: 0.2,
      metalness: 0.9,
    });
    const ring1 = new THREE.Mesh(ring1Geom, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    ring1.rotation.y = Math.PI / 6;
    mainGroup.add(ring1);

    // 3. Orbital Torus Ring 2 (Soft Rose #D5B1A0)
    const ring2Geom = new THREE.TorusGeometry(7.2, 0.06, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xD5B1A0, // Soft Rose
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.8,
    });
    const ring2 = new THREE.Mesh(ring2Geom, ring2Mat);
    ring2.rotation.x = -Math.PI / 4;
    ring2.rotation.y = Math.PI / 4;
    mainGroup.add(ring2);

    // 4. Floating 3D Satellite Nodes (Small diamonds/spheres around the core)
    const satellitesGroup = new THREE.Group();
    mainGroup.add(satellitesGroup);

    const satGeom = new THREE.OctahedronGeometry(0.35, 0);
    const satMaterials = [
      new THREE.MeshStandardMaterial({ color: 0xA4002B, metalness: 0.8, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0xD5B1A0, metalness: 0.6, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0xE9D3C9, metalness: 0.7, roughness: 0.2 }),
    ];

    const satellites = [];
    const numSats = 16;
    for (let i = 0; i < numSats; i++) {
      const mat = satMaterials[i % satMaterials.length];
      const sat = new THREE.Mesh(satGeom, mat);
      const angle = (i / numSats) * Math.PI * 2;
      const radius = 6.2 + (i % 3) * 1.5;
      const yOffset = (Math.sin(i * 1.7) * 2.2);
      sat.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      satellitesGroup.add(sat);
      satellites.push({ mesh: sat, angle, radius, speed: 0.005 + (i % 4) * 0.002, yOffset });
    }

    // 5. 3D Floating Starfield / Particles (Crimson Red & Soft Rose)
    const particleCount = 180;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const softRoseColor = new THREE.Color(0xD5B1A0);
    const crimsonColor = new THREE.Color(0xA4002B);
    const lightRoseColor = new THREE.Color(0xE9D3C9);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      particlePositions[idx] = (Math.random() - 0.5) * 35;
      particlePositions[idx + 1] = (Math.random() - 0.5) * 25;
      particlePositions[idx + 2] = (Math.random() - 0.5) * 20;

      const pickColor = i % 3 === 0 ? softRoseColor : (i % 3 === 1 ? crimsonColor : lightRoseColor);
      particleColors[idx] = pickColor.r;
      particleColors[idx + 1] = pickColor.g;
      particleColors[idx + 2] = pickColor.b;
    }

    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeom.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // 6. Lights
    const ambientLight = new THREE.AmbientLight(0xfff0dc, 0.9);
    scene.add(ambientLight);

    const pointLightCrimson = new THREE.PointLight(0x790B13, 3, 50);
    pointLightCrimson.position.set(10, 10, 10);
    scene.add(pointLightCrimson);

    const pointLightIvory = new THREE.PointLight(0xFFF0DC, 2, 40);
    pointLightIvory.position.set(-10, -10, 10);
    scene.add(pointLightIvory);

    // Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      targetX = (x / rect.width) * 0.75;
      targetY = (y / rect.height) * 0.75;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse easing
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      mainGroup.rotation.y = mouseX + elapsedTime * 0.15;
      mainGroup.rotation.x = mouseY + Math.sin(elapsedTime * 0.4) * 0.1;

      // Rotate internal gem & wireframe
      gemMesh.rotation.y = elapsedTime * 0.35;
      gemMesh.rotation.x = elapsedTime * 0.2;
      wireMesh.rotation.y = -elapsedTime * 0.25;
      wireMesh.rotation.x = -elapsedTime * 0.15;

      // Rotate orbital rings
      ring1.rotation.z = elapsedTime * 0.4;
      ring2.rotation.z = -elapsedTime * 0.3;

      // Orbit satellites
      satellites.forEach((sat) => {
        sat.angle += sat.speed;
        sat.mesh.position.x = Math.cos(sat.angle) * sat.radius;
        sat.mesh.position.z = Math.sin(sat.angle) * sat.radius;
        sat.mesh.position.y = sat.yOffset + Math.sin(elapsedTime * 2 + sat.angle) * 0.5;
        sat.mesh.rotation.x += 0.02;
        sat.mesh.rotation.y += 0.03;
      });

      // Slowly drift background particles
      particles.rotation.y = elapsedTime * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[380px] lg:min-h-[460px] cursor-grab active:cursor-grabbing relative select-none pointer-events-auto"
      style={{ touchAction: 'none' }}
    />
  );
}
