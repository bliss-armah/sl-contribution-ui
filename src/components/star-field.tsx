"use client";

import { useEffect, useRef } from "react";

interface Star {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  spin: number;
}

interface Ripple {
  x: number;
  y: number;
  startedAt: number;
  strength: number;
}

const REPEL_RADIUS = 140;
const RIPPLE_SPEED = 360;
const RIPPLE_WIDTH = 90;
const RIPPLE_LIFETIME = 2600;
const SPRING = 0.055;
const DAMPING = 0.84;

function mulberry32(seed: number) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildStars(width: number, height: number): Star[] {
  const spacing = width < 640 ? 34 : 46;
  const random = mulberry32(7);
  const stars: Star[] = [];
  const rows = Math.ceil(height / (spacing * 0.86)) + 1;
  const cols = Math.ceil(width / spacing) + 1;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const offset = row % 2 === 0 ? 0 : spacing / 2;
      const homeX = col * spacing + offset + (random() - 0.5) * spacing * 0.35;
      const homeY = row * spacing * 0.86 + (random() - 0.5) * spacing * 0.35;
      stars.push({
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        vx: 0,
        vy: 0,
        size: 1.7 + random() * 1.9,
        alpha: 0.13 + random() * 0.17,
        spin: random() * Math.PI,
      });
    }
  }
  return stars;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
) {
  const inner = radius * 0.45;
  ctx.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const r = point % 2 === 0 ? radius : inner;
    const angle = rotation - Math.PI / 2 + (point * Math.PI) / 5;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (point === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function StarField({
  className = "",
  intensity = 1,
}: {
  className?: string;
  intensity?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let ripples: Ripple[] = [];
    let pointer: { x: number; y: number } | null = null;
    let lastRippleAt = { x: -9999, y: -9999, time: 0 };
    let nextAutoRipple = performance.now() + 1400;
    let frame = 0;
    let running = false;
    let inView = true;
    let color = "20, 20, 20";

    function readColor() {
      const computed = getComputedStyle(canvas as HTMLCanvasElement).color;
      const match = computed.match(/[\d.]+/g);
      if (match && match.length >= 3) color = `${match[0]}, ${match[1]}, ${match[2]}`;
    }

    function resize() {
      const rect = (host as HTMLElement).getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const element = canvas as HTMLCanvasElement;
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      element.style.width = `${width}px`;
      element.style.height = `${height}px`;
      (ctx as CanvasRenderingContext2D).setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = buildStars(width, height);
      readColor();
      render(performance.now());
    }

    function addRipple(x: number, y: number, strength: number, now: number) {
      ripples.push({ x, y, startedAt: now, strength });
      if (ripples.length > 6) ripples.shift();
    }

    function step(now: number) {
      ripples = ripples.filter((ripple) => now - ripple.startedAt < RIPPLE_LIFETIME);

      if (now > nextAutoRipple && !pointer) {
        addRipple(
          width * (0.15 + Math.random() * 0.7),
          height * (0.2 + Math.random() * 0.6),
          0.55,
          now,
        );
        nextAutoRipple = now + 4200 + Math.random() * 2600;
      }

      for (const star of stars) {
        star.vx += (star.homeX - star.x) * SPRING;
        star.vy += (star.homeY - star.y) * SPRING;

        if (pointer) {
          const dx = star.x - pointer.x;
          const dy = star.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < REPEL_RADIUS && distance > 0.01) {
            const falloff = 1 - distance / REPEL_RADIUS;
            const push = falloff * falloff * 5.2;
            star.vx += (dx / distance) * push;
            star.vy += (dy / distance) * push;
          }
        }

        for (const ripple of ripples) {
          const age = now - ripple.startedAt;
          const radius = (age / 1000) * RIPPLE_SPEED;
          const dx = star.homeX - ripple.x;
          const dy = star.homeY - ripple.y;
          const distance = Math.hypot(dx, dy);
          const delta = distance - radius;
          if (Math.abs(delta) < RIPPLE_WIDTH && distance > 0.01) {
            const profile = Math.cos((delta / RIPPLE_WIDTH) * (Math.PI / 2));
            const decay = 1 - age / RIPPLE_LIFETIME;
            const push = profile * profile * decay * ripple.strength * 3.4;
            star.vx += (dx / distance) * push;
            star.vy += (dy / distance) * push;
          }
        }

        star.vx *= DAMPING;
        star.vy *= DAMPING;
        star.x += star.vx;
        star.y += star.vy;
      }
    }

    function render(now: number) {
      const context = ctx as CanvasRenderingContext2D;
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        const displacement = Math.hypot(star.x - star.homeX, star.y - star.homeY);
        let boost = Math.min(displacement / 26, 1) * 0.5;
        if (pointer) {
          const distance = Math.hypot(star.x - pointer.x, star.y - pointer.y);
          if (distance < REPEL_RADIUS * 1.4) {
            boost += (1 - distance / (REPEL_RADIUS * 1.4)) * 0.35;
          }
        }
        const twinkle = reducedMotion ? 0 : Math.sin(now / 1300 + star.spin * 6) * 0.04;
        const alpha = Math.min(star.alpha + boost + twinkle, 0.85) * intensityRef.current;
        const radius = star.size * (1 + Math.min(displacement / 60, 0.45));
        context.fillStyle = `rgba(${color}, ${Math.max(alpha, 0.04)})`;
        drawStar(context, star.x, star.y, radius, star.spin + displacement * 0.03);
      }
    }

    function loop(now: number) {
      if (!running) return;
      step(now);
      render(now);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (running || reducedMotion || !inView || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function localPoint(event: PointerEvent) {
      const rect = (host as HTMLElement).getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
      return { x, y };
    }

    function onPointerMove(event: PointerEvent) {
      const point = localPoint(event);
      if (!point) {
        pointer = null;
        return;
      }
      pointer = point;
      const now = performance.now();
      const travelled = Math.hypot(
        pointer.x - lastRippleAt.x,
        pointer.y - lastRippleAt.y,
      );
      if (travelled > 130 && now - lastRippleAt.time > 260) {
        addRipple(pointer.x, pointer.y, 0.7, now);
        lastRippleAt = { x: pointer.x, y: pointer.y, time: now };
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const point = localPoint(event);
      if (!point) return;
      pointer = event.pointerType === "mouse" ? point : null;
      addRipple(point.x, point.y, 1.5, performance.now());
    }

    function onPointerLeave() {
      pointer = null;
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    intersectionObserver.observe(host);

    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointercancel", onPointerLeave);
      document.addEventListener("mouseleave", onPointerLeave);
      document.addEventListener("visibilitychange", onVisibility);
    }

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      readColor();
      render(performance.now());
    };
    colorScheme.addEventListener("change", onSchemeChange);

    resize();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      colorScheme.removeEventListener("change", onSchemeChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 text-ink ${className}`}
    />
  );
}
