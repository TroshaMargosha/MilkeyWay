import { useEffect, useRef } from 'react';
import Hello from './Hello';
import './StarryIntro.css';

export default function StarryIntro({ onComplete }) {
  // Refs for canvas element, animation frame, and sparkle data
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const sparklesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Handle canvas resizing for high DPI displays
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Regenerate sparkle positions when window resizes
      sparklesRef.current.forEach(s => {
        s.x = Math.random() * window.innerWidth;
        s.y = Math.random() * window.innerHeight;
      });
    };

    // Create sparkles with random properties
    const createSparkles = (count = 300) => {
      const arr = [];
      // Adjust sparkle size based on screen width
      const isMobile = window.innerWidth <= 768;
      const isSmall = window.innerWidth <= 480;
      const minSize = isSmall ? 0.2 : (isMobile ? 0.25 : 0.6);
      const maxSize = isSmall ? 1.0 : (isMobile ? 1.2 : 2.5);
      
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * window.innerWidth, // random x position
          y: Math.random() * window.innerHeight, // random y position
          r: Math.random() * maxSize + minSize, // radius (size) - smaller on mobile
          alpha: Math.random() * 0.9 + 0.1, // opacity
          twinkleSpeed: (Math.random() * 0.01 + 0.009) * (Math.random() < 0.5 ? 1 : -1), // fade speed
        });
      }
      return arr;
    };

    sparklesRef.current = createSparkles();

    // Animation loop
    let lastDraw = performance.now();
    const draw = (now) => {
      const dt = now - lastDraw;
      lastDraw = now;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw vignette effect (darker edges, brighter center)
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const gradient = ctx.createRadialGradient(vw/2, vh/2, Math.max(vw, vh)*0.15, vw/2, vh/2, Math.max(vw, vh)*0.9);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0,0,vw,vh);

      // Draw each sparkle
      for (const s of sparklesRef.current) {
        // Update sparkle opacity (twinkling effect)
        s.alpha += s.twinkleSpeed * (dt / 16);
        
        // Reverse direction when reaching min/max opacity
        if (s.alpha <= 0.05) {
          s.alpha = 0.05;
          s.twinkleSpeed *= -1;
        } else if (s.alpha >= 1) {
          s.alpha = 1;
          s.twinkleSpeed *= -1;
        }

        // Draw sparkle with glow effect
        ctx.beginPath();
        ctx.shadowBlur = s.r * 10; // glow intensity
        ctx.shadowColor = `rgba(255,255,255,${s.alpha})`;
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Continue animation loop
      animationRef.current = requestAnimationFrame(draw);
    };

    // Initialize canvas and start animation
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animationRef.current = requestAnimationFrame(draw);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="starry-intro">
      <canvas ref={canvasRef} className="starry-canvas" />
      <div className="intro-content">
        <Hello />
      </div>
    </div>
  );
}
