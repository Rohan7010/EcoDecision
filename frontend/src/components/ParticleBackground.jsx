import React, { useEffect, useRef } from 'react';

export default function ParticleBackground() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });

        let animationFrameId;
        let particles = [];

        // Mouse tracking for 3D camera rotation
        let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
        let targetRotation = { x: 0, y: 0 };
        let currentRotation = { x: 0, y: 0 };

        const colors = ['#2563eb', '#3b82f6', '#10b981', '#facc15', '#f97316', '#ec4899', '#8b5cf6'];
        const PARTICLE_COUNT = Math.min(window.innerWidth < 768 ? 200 : 500, 600);

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            mouse.x = canvas.width / 2;
            mouse.y = canvas.height / 2;
        };

        const onMouseMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
        };

        const onMouseLeave = () => {
            mouse.active = false;
            // Return camera to center when mouse leaves
            mouse.x = canvas.width / 2;
            mouse.y = canvas.height / 2;
        };

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseleave', onMouseLeave);
        resize();

        class Particle {
            constructor() {
                // High density in center, expanding outward
                this.orbitRadius = Math.random() * Math.random() * 500 + 40;
                this.orbitAngle = Math.random() * Math.PI * 2;

                // Offset Y slightly to give the disc realistic thickness
                this.y = (Math.random() - 0.5) * (150 * (this.orbitRadius / 500 + 0.2));

                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.size = Math.random() * 1.5 + 1;
                this.baseAlpha = Math.random() * 0.5 + 0.3;

                // Inner particles orbit much faster than outer ones
                this.orbitSpeed = 0.005 + (100 / (this.orbitRadius + 50)) * 0.01;

                // Creates the "dash" effect by drawing a line from a previous point in orbit
                this.dashLength = Math.random() * 8 + 4; // Length in pure orbit angle

                // Initial 3D Cartesian position
                this.x = Math.cos(this.orbitAngle) * this.orbitRadius;
                this.z = Math.sin(this.orbitAngle) * this.orbitRadius;
            }

            update() {
                this.orbitAngle -= this.orbitSpeed;

                // Update 3D Cartesian position
                this.x = Math.cos(this.orbitAngle) * this.orbitRadius;
                this.z = Math.sin(this.orbitAngle) * this.orbitRadius;
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        const animate = () => {
            // Clear background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const cx = canvas.width / 2;
            const cy = canvas.height / 2;

            // Calculate target 3D camera rotation based on mouse position
            // Maps mouse X (-cx to cx) into a rotation angle
            const mouseXNorm = (mouse.x - cx) / cx;
            const mouseYNorm = (mouse.y - cy) / cy;

            // Target camera tilts based on mouse
            targetRotation.x = mouseYNorm * 0.4; // Nod up/down
            targetRotation.y = -mouseXNorm * 0.6; // Pan left/right

            // Smoothly interpolate current rotation towards target (gives weight and lag to the camera)
            currentRotation.x += (targetRotation.x - currentRotation.x) * 0.05;
            currentRotation.y += (targetRotation.y - currentRotation.y) * 0.05;

            // Base rotation so we look at the vortex edge-on slightly tilted downwards
            const rx = currentRotation.x - 0.3;
            const ry = currentRotation.y;

            const cosX = Math.cos(rx);
            const sinX = Math.sin(rx);
            const cosY = Math.cos(ry);
            const sinY = Math.sin(ry);

            const renderList = [];

            // Process 3D transformations for every particle
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.update();

                // --- Current Point 3D Rotation ---
                // 1. Rotate around Y axis
                let x1 = p.x * cosY - p.z * sinY;
                let z1 = p.z * cosY + p.x * sinY;
                let y1 = p.y;

                // 2. Rotate around X axis
                let y2 = y1 * cosX - z1 * sinX;
                let z2 = z1 * cosX + y1 * sinX;
                let x2 = x1;

                // 3. Perspective Center Projection
                const fov = 1000;
                const cameraZ = 600; // Distance of camera from center
                const scale = fov / (fov + z2 + cameraZ);

                // Skip if behind camera
                if (scale > 0) {
                    const screenX = cx + x2 * scale;
                    const screenY = cy + y2 * scale;

                    // --- Tail Point (Previous Orbit Position) ---
                    // To draw the dashes, we calculate where the particle was a few frames ago
                    const prevOrbitAngle = p.orbitAngle + (p.orbitSpeed * p.dashLength);
                    let px = Math.cos(prevOrbitAngle) * p.orbitRadius;
                    let pz = Math.sin(prevOrbitAngle) * p.orbitRadius;

                    // Apply identical 3D rotations to the tail point
                    let px1 = px * cosY - pz * sinY;
                    let pz1 = pz * cosY + px * sinY;
                    let py1 = p.y;

                    let py2 = py1 * cosX - pz1 * sinX;
                    let pz2 = pz1 * cosX + py1 * sinX;
                    let px2 = px1;

                    const pScale = fov / (fov + pz2 + cameraZ);
                    const pScreenX = cx + px2 * pScale;
                    const pScreenY = cy + py2 * pScale;

                    // Fade out particles that are far away (depth cueing)
                    const depthAlpha = Math.max(0.05, Math.min(1, scale * 1.5 - 0.2));

                    renderList.push({
                        x: screenX, y: screenY,
                        px: pScreenX, py: pScreenY,
                        size: Math.max(0.1, p.size * scale),
                        color: p.color,
                        z: z2,
                        alpha: p.baseAlpha * depthAlpha
                    });
                }
            }

            // Sort particles by Z-depth (painters algorithm) so closer particles render on top
            renderList.sort((a, b) => b.z - a.z);

            ctx.lineCap = 'round';

            // Draw all dashes
            renderList.forEach(item => {
                ctx.globalAlpha = item.alpha;
                ctx.strokeStyle = item.color;
                ctx.lineWidth = item.size;

                ctx.beginPath();
                ctx.moveTo(item.px, item.py);
                ctx.lineTo(item.x, item.y);
                ctx.stroke();
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseleave', onMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: -1,
                // MUST capture pointer events to track mouse across the whole background
                pointerEvents: 'auto',
            }}
        />
    );
}
