import React, { useEffect, useRef } from 'react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';

export type LivingNatureTheme = 'forest' | 'alpine' | 'sakura' | 'aurora' | 'fire' | 'ocean' | 'desert';

interface LivingNatureCanvasProps {
  theme?: LivingNatureTheme;
  density?: 'subtle' | 'normal' | 'rich';
  showButterfly?: boolean;
  className?: string;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  phase: number;
  flipSpeed: number;
  color: string;
  alpha: number;
  kind: 'leaf' | 'petal';
}

interface FireflyParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  radius: number;
  speedX: number;
  speedY: number;
  phase: number;
  pulseSpeed: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface DustMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  phase: number;
  alpha: number;
}

const THEME_PALETTES: Record<
  LivingNatureTheme,
  {
    leaves: string[];
    petals: string[];
    fireflies: string[];
    butterfly: [string, string];
  }
> = {
  forest: {
    leaves: ['#2CC295', '#4ADE80', '#84CC16', '#149B76'],
    petals: ['#A7F3D0', '#FDE68A', '#86EFAC'],
    fireflies: ['#FDE047', '#BEF264', '#6EE7B7'],
    butterfly: ['#FDE047', '#2CC295'],
  },
  ocean: {
    leaves: ['#38BDF8', '#2DD4BF', '#0EA5E9', '#0369A1'],
    petals: ['#BAE6FD', '#99F6E4', '#E0F2FE'],
    fireflies: ['#7DD3FC', '#5EEAD4', '#A5F3FC'],
    butterfly: ['#7DD3FC', '#2DD4BF'],
  },
  desert: {
    leaves: ['#FB923C', '#F59E0B', '#D97706', '#84CC16'],
    petals: ['#FED7AA', '#FDE68A', '#FECACA'],
    fireflies: ['#FBBF24', '#FB923C', '#FDE68A'],
    butterfly: ['#FDE68A', '#FB923C'],
  },
  alpine: {
    leaves: ['#38BDF8', '#2CC295', '#7DD3FC'],
    petals: ['#FBCFE8', '#FDE68A', '#C4B5FD'],
    fireflies: ['#FDE68A', '#7DD3FC', '#A5F3FC'],
    butterfly: ['#FDE68A', '#38BDF8'],
  },
  sakura: {
    leaves: ['#4ADE80', '#86EFAC', '#F472B6'],
    petals: ['#F9A8D4', '#FBCFE8', '#F472B6', '#FFF1F2'],
    fireflies: ['#FDE047', '#FDBA74', '#F9A8D4'],
    butterfly: ['#FBCFE8', '#F472B6'],
  },
  aurora: {
    leaves: ['#34D399', '#38BDF8', '#A78BFA'],
    petals: ['#C4B5FD', '#6EE7B7', '#93C5FD'],
    fireflies: ['#6EE7B7', '#A78BFA', '#38BDF8'],
    butterfly: ['#6EE7B7', '#A78BFA'],
  },
  fire: {
    leaves: ['#FBBF24', '#FB923C', '#4ADE80'],
    petals: ['#FDE047', '#FDBA74', '#FCA5A5'],
    fireflies: ['#FDE047', '#F97316', '#FBBF24'],
    butterfly: ['#FDE047', '#FB923C'],
  },
};

export const LivingNatureCanvas: React.FC<LivingNatureCanvasProps> = ({
  theme = 'forest',
  density = 'normal',
  showButterfly = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { accessibility } = useAppPreferences();

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = THEME_PALETTES[theme];
    const counts =
      density === 'subtle'
        ? { leaves: 6, fireflies: 8, dust: 10 }
        : density === 'rich'
          ? { leaves: 16, fireflies: 18, dust: 22 }
          : { leaves: 11, fireflies: 12, dust: 15 };

    let width = Math.max(canvas.clientWidth, 160);
    let height = Math.max(canvas.clientHeight, 90);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = Math.max(canvas.clientWidth, 160);
      height = Math.max(canvas.clientHeight, 90);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
    }

    const leaves: LeafParticle[] = Array.from({ length: counts.leaves }, (_, idx) => {
      const isPetal = theme === 'sakura' ? idx % 4 !== 0 : idx % 3 === 0;
      const pool = isPetal ? palette.petals : palette.leaves;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 8 + Math.random() * 14,
        vy: 10 + Math.random() * 18,
        size: isPetal ? 3.4 + Math.random() * 2.8 : 4.6 + Math.random() * 3.8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.9,
        phase: Math.random() * Math.PI * 2,
        flipSpeed: 1.5 + Math.random() * 2.2,
        color: pool[idx % pool.length] ?? '#4ADE80',
        alpha: density === 'subtle' ? 0.36 + Math.random() * 0.22 : 0.45 + Math.random() * 0.35,
        kind: isPetal ? 'petal' : 'leaf',
      };
    });

    const fireflies: FireflyParticle[] = Array.from({ length: counts.fireflies }, (_, idx) => {
      const bx = (0.08 + Math.random() * 0.84) * width;
      const by = (0.12 + Math.random() * 0.76) * height;
      return {
        x: bx,
        y: by,
        baseX: bx,
        baseY: by,
        radius: 1.6 + Math.random() * 2.1,
        speedX: 0.45 + Math.random() * 0.85,
        speedY: 0.55 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.6 + Math.random() * 2.1,
        color: palette.fireflies[idx % palette.fireflies.length] ?? '#FDE047',
        trail: [],
      };
    });

    const dust: DustMote[] = Array.from({ length: counts.dust }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(4 + Math.random() * 9),
      vx: (Math.random() - 0.3) * 5,
      r: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.26,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawLeafOrPetal = (p: LeafParticle, t: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle + Math.sin(t * 1.4 + p.phase) * 0.32);
      const flip = 0.45 + 0.55 * Math.abs(Math.cos(t * p.flipSpeed + p.phase));
      ctx.scale(1, flip);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      const s = p.size;
      ctx.beginPath();
      if (p.kind === 'petal') {
        ctx.moveTo(0, -s * 0.45);
        ctx.bezierCurveTo(s * 0.85, -s * 0.95, s * 1.1, s * 0.35, 0, s * 0.72);
        ctx.bezierCurveTo(-s * 1.1, s * 0.35, -s * 0.85, -s * 0.95, 0, -s * 0.45);
      } else {
        ctx.moveTo(-s, 0);
        ctx.quadraticCurveTo(0, -s * 0.78, s, 0);
        ctx.quadraticCurveTo(0, s * 0.78, -s, 0);
      }
      ctx.fill();

      if (p.kind === 'leaf') {
        ctx.globalAlpha = p.alpha * 0.55;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(-s * 0.65, 0);
        ctx.lineTo(s * 0.65, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawButterfly = (t: number) => {
      const cx = width * 0.5 + Math.sin(t * 0.58) * (width * 0.32);
      const cy = height * 0.36 + Math.sin(t * 1.16) * (height * 0.16);
      const dx = Math.cos(t * 0.58) * width * 0.32 * 0.58;
      const dy = Math.cos(t * 1.16) * height * 0.16 * 1.16;
      const heading = Math.atan2(dy, dx);
      const flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 12));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(heading + Math.PI / 2);

      // Soft fairy trail glow
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = palette.butterfly[0];
      ctx.beginPath();
      ctx.arc(0, 4, 8, 0, Math.PI * 2);
      ctx.fill();

      // Left & right wings
      const drawWing = (dir: -1 | 1) => {
        ctx.save();
        ctx.scale(dir * flap, 1);
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = palette.butterfly[1];
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.bezierCurveTo(9, -8, 11, -1, 4, 2);
        ctx.bezierCurveTo(9, 4, 7, 9, 0, 4);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 0.72;
        ctx.fillStyle = palette.butterfly[0];
        ctx.beginPath();
        ctx.arc(4.5, -2.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawWing(-1);
      drawWing(1);

      // Body
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -3.5);
      ctx.lineTo(0, 4);
      ctx.stroke();

      ctx.restore();
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle drifting pollen/light dust
      for (const m of dust) {
        m.y += m.vy * dt;
        m.x += (m.vx + Math.sin(elapsed * 0.9 + m.phase) * 4) * dt;
        if (m.y < -6) m.y = height + 6;
        if (m.x > width + 6) m.x = -6;
        if (m.x < -6) m.x = width + 6;

        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 1.8 + m.phase);
        ctx.globalAlpha = m.alpha * twinkle;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Wind-swept leaves & cherry petals
      const windGust = Math.sin(elapsed * 0.55) * 9;
      for (const p of leaves) {
        p.x += (p.vx + windGust + Math.sin(elapsed * 1.3 + p.phase) * 11) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        if (p.y > height + 14) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 14) {
          p.x = -12;
        } else if (p.x < -14) {
          p.x = width + 12;
        }

        drawLeafOrPetal(p, elapsed);
      }

      // 3. Glowing fireflies with smooth organic trails
      for (const f of fireflies) {
        const orbitR = density === 'rich' ? 28 : 20;
        const targetX =
          f.baseX +
          Math.sin(elapsed * f.speedX + f.phase) * orbitR +
          Math.cos(elapsed * 0.35 + f.phase) * 10;
        const targetY =
          f.baseY +
          Math.cos(elapsed * f.speedY + f.phase * 1.3) * (orbitR * 0.72);

        f.x += (targetX - f.x) * Math.min(1, dt * 6);
        f.y += (targetY - f.y) * Math.min(1, dt * 6);

        f.trail.push({ x: f.x, y: f.y });
        if (f.trail.length > 7) f.trail.shift();

        const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * f.pulseSpeed + f.phase));

        // Draw trail
        for (let i = 0; i < f.trail.length - 1; i++) {
          const pt = f.trail[i];
          if (!pt) continue;
          const frac = (i + 1) / f.trail.length;
          ctx.globalAlpha = glow * frac * 0.26;
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, f.radius * frac * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }

        // Outer radial halo
        const haloRadius = f.radius * (3.2 + glow * 2.2);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, haloRadius);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = glow * 0.78;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.globalAlpha = Math.min(1, 0.35 + glow * 0.65);
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Live fluttering butterfly
      if (showButterfly && density !== 'subtle') {
        drawButterfly(elapsed);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [theme, density, showButterfly, reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
