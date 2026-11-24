import React, { useEffect, useRef } from "react";

/**
 * ButterflyCanvas
 * Renders small, delicate butterflies in the footer with smooth steering physics,
 * natural flap-glide wing rhythm, HiDPI rendering, and gentle pointer following.
 */
export default function ButterflyCanvas({ containerRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const parentEl = containerRef?.current || canvas.parentElement;
    if (!parentEl) return;

    let animId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parentEl.offsetWidth;
      height = parentEl.offsetHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = {
      x: width * 0.5,
      y: height * 0.45,
      targetX: width * 0.5,
      targetY: height * 0.45,
      isHovering: false,
      lastMoveTime: 0
    };

    const handleMouseMove = (e) => {
      const rect = parentEl.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
      mouse.isHovering = true;
      mouse.lastMoveTime = performance.now();
    };

    const handleMouseLeave = () => {
      mouse.isHovering = false;
    };

    parentEl.addEventListener("mousemove", handleMouseMove);
    parentEl.addEventListener("mouseleave", handleMouseLeave);

    const palettes = [
      { fore: "#6EE7B7", hind: "#34D399", accent: "#FDE68A", glow: "rgba(110, 231, 183, 0.35)" },
      { fore: "#7DD3FC", hind: "#38BDF8", accent: "#E0F2FE", glow: "rgba(125, 211, 252, 0.32)" },
      { fore: "#FCD34D", hind: "#F59E0B", accent: "#FEF3C7", glow: "rgba(252, 211, 77, 0.32)" }
    ];

    class Butterfly {
      constructor(index, palette) {
        this.index = index;
        this.palette = palette;
        this.x = width * (0.25 + index * 0.25);
        this.y = height * (0.35 + (index % 2) * 0.3);
        this.heading = Math.random() * Math.PI * 2;
        this.speed = 1.1;
        this.size = 6.5 + index * 0.8;

        // Smooth organic oscillators (no random frame jitter)
        this.flapPhase = Math.random() * Math.PI * 2;
        this.flapRate = 0.2 + index * 0.025;
        this.wanderPhase = index * 2.1;
        this.wanderSpeed = 0.014 + index * 0.003;
        this.orbitAngle = index * ((Math.PI * 2) / 3);
        this.orbitRadius = 26 + index * 14;
      }

      update(dt, now) {
        const dtScale = Math.min(dt / 16.667, 2.5);
        this.wanderPhase += this.wanderSpeed * dtScale;
        this.orbitAngle += (0.018 + this.index * 0.004) * dtScale;

        let goalX;
        let goalY;

        if (mouse.isHovering) {
          // Gentle figure-8 / offset around the pointer so they don't stack on one pixel
          const swayX = Math.cos(this.orbitAngle) * this.orbitRadius;
          const swayY = Math.sin(this.orbitAngle * 1.5) * (this.orbitRadius * 0.55);
          goalX = mouse.x + swayX;
          goalY = mouse.y + swayY;
        } else {
          // Graceful, wide sweeping path across the footer
          goalX = width * 0.5 + Math.sin(this.wanderPhase) * (width * 0.36) + Math.cos(this.wanderPhase * 0.5) * 40;
          goalY = height * 0.5 + Math.cos(this.wanderPhase * 1.3) * (height * 0.28);
        }

        const dx = goalX - this.x;
        const dy = goalY - this.y;
        const dist = Math.hypot(dx, dy);

        // Smooth angular steering toward goal + gentle sinusoidal weave
        const desiredHeading = Math.atan2(dy, dx) + Math.sin(this.wanderPhase * 2.2) * 0.28;
        let angleDiff = desiredHeading - this.heading;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        const turnRate = mouse.isHovering ? 0.075 : 0.04;
        this.heading += angleDiff * turnRate * dtScale;

        // Speed eases smoothly based on distance to target
        const targetSpeed = mouse.isHovering
          ? Math.min(2.6, Math.max(0.55, dist * 0.032))
          : 1.05 + Math.sin(this.wanderPhase * 1.7) * 0.25;
        this.speed += (targetSpeed - this.speed) * 0.06 * dtScale;

        // Wingbeat: slightly faster when accelerating/chasing, slower & relaxed when hovering close
        const recentMove = now - mouse.lastMoveTime < 400;
        const activeFlap = this.flapRate + (mouse.isHovering && (dist > 45 || recentMove) ? 0.09 : 0);
        this.flapPhase += activeFlap * dtScale;

        // Subtle forward surge on each downstroke for realistic butterfly flight
        const wingCos = Math.cos(this.flapPhase);
        const surge = 1 + Math.max(0, -wingCos) * 0.22;

        this.x += Math.cos(this.heading) * this.speed * surge * dtScale;
        this.y += Math.sin(this.heading) * this.speed * surge * dtScale;

        // Soft margin turn-back
        const pad = 16;
        if (this.x < pad) this.x = pad;
        if (this.x > width - pad) this.x = width - pad;
        if (this.y < pad) this.y = pad;
        if (this.y > height - pad) this.y = height - pad;
      }

      draw(ctx) {
        // Wing openness smoothly cycles between 0.18 (almost folded) and 1.0 (fully open)
        // Using a slightly asymmetric curve gives a natural snap-and-glide feel
        const raw = Math.sin(this.flapPhase);
        const wingOpen = 0.22 + 0.78 * ((raw + 1) * 0.5);
        const s = this.size;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.heading + Math.PI / 2);

        // Subtle bobbing perpendicular to wingbeat
        const bob = (1 - wingOpen) * 0.9;
        ctx.translate(0, bob);

        ctx.shadowColor = this.palette.glow;
        ctx.shadowBlur = 7;

        // Draw symmetric left & right wings using clean horizontal scaling (never negative)
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side * wingOpen, 1);

          // Upper Forewing
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.15);
          ctx.bezierCurveTo(s * 0.55, -s * 0.95, s * 1.45, -s * 0.85, s * 1.25, -s * 0.1);
          ctx.bezierCurveTo(s * 1.05, s * 0.25, s * 0.35, s * 0.18, 0, s * 0.05);
          ctx.closePath();
          ctx.fillStyle = this.palette.fore;
          ctx.fill();

          // Lower Hindwing
          ctx.beginPath();
          ctx.moveTo(0, s * 0.02);
          ctx.bezierCurveTo(s * 0.85, s * 0.05, s * 0.95, s * 0.78, s * 0.38, s * 0.85);
          ctx.bezierCurveTo(s * 0.12, s * 0.88, s * 0.04, s * 0.42, 0, s * 0.2);
          ctx.closePath();
          ctx.fillStyle = this.palette.hind;
          ctx.fill();

          // Delicate wing highlight spot
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.ellipse(s * 0.72, -s * 0.38, s * 0.16, s * 0.1, -0.4, 0, Math.PI * 2);
          ctx.fillStyle = this.palette.accent;
          ctx.globalAlpha = 0.65;
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.restore();
        }

        // Slender body & head
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#10281B";
        ctx.beginPath();
        ctx.ellipse(0, s * 0.08, s * 0.11, s * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Delicate antennae
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-s * 0.04, -s * 0.32);
        ctx.quadraticCurveTo(-s * 0.2, -s * 0.62, -s * 0.28, -s * 0.68);
        ctx.moveTo(s * 0.04, -s * 0.32);
        ctx.quadraticCurveTo(s * 0.2, -s * 0.62, s * 0.28, -s * 0.68);
        ctx.stroke();

        ctx.restore();
      }
    }

    const butterflies = palettes.map((pal, i) => new Butterfly(i, pal));
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      mouse.x += (mouse.targetX - mouse.x) * 0.12;
      mouse.y += (mouse.targetY - mouse.y) * 0.12;

      ctx.clearRect(0, 0, width, height);

      for (const b of butterflies) {
        b.update(dt, now);
        b.draw(ctx);
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      parentEl.removeEventListener("mousemove", handleMouseMove);
      parentEl.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5
      }}
    />
  );
}
