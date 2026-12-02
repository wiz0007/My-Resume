import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent } from "framer-motion";
import styles from "./Loader.module.scss";

const GRID_SIZE = 46;
const CELL = 8;
const CANVAS_PX = GRID_SIZE * CELL; // 368px crisp pixel canvas

const blockHash = (col, row) => {
  const n = Math.sin((col + 1) * 19.31 + (row + 1) * 73.17) * 43758.5453;
  return n - Math.floor(n);
};

/**
 * Generates a finely defined 46x46 monochrome studio bust (head to chest)
 * by rasterizing sculpted anatomical silhouettes onto an offscreen 46x46 grid.
 * Produces crisp, smaller pixel blocks without using any external/real photo.
 */
const buildPixelBust = () => {
  if (typeof document === "undefined") return [];

  const off = document.createElement("canvas");
  off.width = GRID_SIZE;
  off.height = GRID_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);

  // 1. Broad forward-facing shoulders & chest (symmetrical studio silhouette with gentle depth)
  const teeGrad = ctx.createRadialGradient(23, 29, 2, 23, 35, 22);
  teeGrad.addColorStop(0, "#465063");
  teeGrad.addColorStop(0.52, "#29303d");
  teeGrad.addColorStop(1, "#181d26");

  ctx.fillStyle = teeGrad;
  ctx.beginPath();
  ctx.moveTo(3, 46);
  ctx.bezierCurveTo(4, 36, 7, 30, 14, 27);
  ctx.quadraticCurveTo(18, 25.5, 19.2, 23.8);
  ctx.lineTo(26.8, 23.8);
  ctx.quadraticCurveTo(28, 25.5, 32, 27);
  ctx.bezierCurveTo(39, 30, 42, 36, 43, 46);
  ctx.closePath();
  ctx.fill();

  // Subtle chest & crossed-arm depth shadow
  ctx.fillStyle = "rgba(12, 15, 21, 0.52)";
  ctx.beginPath();
  ctx.moveTo(9, 46);
  ctx.quadraticCurveTo(23, 38, 37, 46);
  ctx.closePath();
  ctx.fill();

  // Symmetrical subtle shoulder rim highlights so both sides read evenly
  ctx.strokeStyle = "rgba(203, 213, 225, 0.32)";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(6.5, 34);
  ctx.quadraticCurveTo(10, 28, 16.5, 26);
  ctx.stroke();

  ctx.strokeStyle = "rgba(203, 213, 225, 0.24)";
  ctx.beginPath();
  ctx.moveTo(39.5, 34);
  ctx.quadraticCurveTo(36, 28, 29.5, 26);
  ctx.stroke();

  // 2. Neck & crewneck collar
  const neckGrad = ctx.createLinearGradient(23, 19, 23, 27);
  neckGrad.addColorStop(0, "#5c687d");
  neckGrad.addColorStop(0.5, "#7c899e");
  neckGrad.addColorStop(1, "#444e60");

  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(19.3, 19.5);
  ctx.lineTo(26.7, 19.5);
  ctx.lineTo(27.4, 25.4);
  ctx.quadraticCurveTo(23, 29, 18.6, 25.4);
  ctx.closePath();
  ctx.fill();

  // Chin cast shadow onto neck
  ctx.fillStyle = "rgba(12, 14, 18, 0.65)";
  ctx.beginPath();
  ctx.ellipse(23, 21.3, 3.6, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Collar rim highlight
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(18.2, 25.2);
  ctx.quadraticCurveTo(23, 29.4, 27.8, 25.2);
  ctx.stroke();

  // 3. Symmetrical ears
  ctx.fillStyle = "#68748a";
  ctx.beginPath();
  ctx.ellipse(15.6, 14.4, 1.1, 2.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#566276";
  ctx.beginPath();
  ctx.ellipse(30.4, 14.4, 1.1, 2.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4. Head & jawline (centered studio key light with balanced edge definition)
  const faceGrad = ctx.createRadialGradient(22.2, 13.0, 1.5, 23, 14, 9.5);
  faceGrad.addColorStop(0, "#e2e8f0");
  faceGrad.addColorStop(0.48, "#9aa6b8");
  faceGrad.addColorStop(0.8, "#586478");
  faceGrad.addColorStop(1, "#323a48");

  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(15.8, 12.5);
  ctx.bezierCurveTo(15.8, 7.8, 18.8, 6.2, 23, 6.2);
  ctx.bezierCurveTo(27.2, 6.2, 30.2, 7.8, 30.2, 12.5);
  ctx.bezierCurveTo(30.2, 16.4, 28.8, 19.2, 26.2, 20.8);
  ctx.quadraticCurveTo(23, 22.3, 19.8, 20.8);
  ctx.bezierCurveTo(17.2, 19.2, 15.8, 16.4, 15.8, 12.5);
  ctx.closePath();
  ctx.fill();

  // Sculpted orbital/brow shadow & nose/jaw definition (editorial, non-cartoon)
  ctx.fillStyle = "rgba(22, 26, 34, 0.56)";
  ctx.beginPath();
  ctx.ellipse(20.1, 12.8, 1.9, 1.0, 0, 0, Math.PI * 2);
  ctx.ellipse(25.9, 12.8, 1.9, 1.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // Centered nose bridge highlight
  ctx.strokeStyle = "rgba(248, 250, 252, 0.52)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(23, 12.1);
  ctx.lineTo(23, 16.0);
  ctx.stroke();

  // Subtle lip & chin shade
  ctx.fillStyle = "rgba(20, 24, 32, 0.48)";
  ctx.fillRect(21.2, 17.6, 3.6, 1.0);

  // 5. Symmetrical textured hair crown
  const hairGrad = ctx.createRadialGradient(23, 6.2, 1, 23, 8, 9);
  hairGrad.addColorStop(0, "#465063");
  hairGrad.addColorStop(0.55, "#2b3240");
  hairGrad.addColorStop(1, "#1b202a");

  ctx.fillStyle = hairGrad;
  const curls = [
    [18.0, 7.2, 2.3],
    [20.5, 5.8, 2.6],
    [23.0, 5.4, 2.8],
    [25.5, 5.8, 2.6],
    [28.0, 7.2, 2.3],
    [16.6, 9.4, 2.0],
    [29.4, 9.4, 2.0],
    [19.5, 8.2, 2.2],
    [23.0, 7.8, 2.3],
    [26.5, 8.2, 2.2],
  ];
  for (let i = 0; i < curls.length; i += 1) {
    const [cx, cy, r] = curls[i];
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Centered subtle crown highlight pixels
  ctx.fillStyle = "rgba(226, 232, 240, 0.5)";
  ctx.fillRect(21, 4, 4, 1.1);

  const { data } = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE);
  const blocks = [];

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const idx = (row * GRID_SIZE + col) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (a < 55) continue;

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const bottomFade = row > 41 ? Math.max(0.2, 1 - (row - 41) * 0.18) : 1;
      const bottomBias = (GRID_SIZE - 1 - row) / (GRID_SIZE - 1);
      const centerDist = Math.abs(col - (GRID_SIZE - 1) / 2) / (GRID_SIZE / 2);
      const threshold = Math.min(
        0.78,
        bottomBias * 0.48 + centerDist * 0.14 + blockHash(col, row) * 0.16
      );

      blocks.push({
        col,
        row,
        color: `rgb(${r}, ${g}, ${b})`,
        isBright: lum > 0.45,
        baseAlpha: (a / 255) * bottomFade,
        threshold,
      });
    }
  }

  return blocks;
};

const Loader = ({ wordmark = "DEVELOPER", duration = 1.9 }) => {
  const progress = useMotionValue(0);
  const countRef = useRef(null);
  const canvasRef = useRef(null);
  const blocksRef = useRef(null);

  const drawPixelBust = useCallback((pct) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!blocksRef.current) {
      blocksRef.current = buildPixelBust();
    }
    const blocks = blocksRef.current;
    const t = Math.min(1, Math.max(0, pct / 100));
    ctx.clearRect(0, 0, CANVAS_PX, CANVAS_PX);

    const gap = 1;
    const size = CELL - gap;

    for (let i = 0; i < blocks.length; i += 1) {
      const { col, row, color, isBright, baseAlpha, threshold } = blocks[i];
      if (t < threshold) continue;

      const local = Math.min(1, (t - threshold) / 0.14);
      const easeScale = local < 1 ? 0.45 + 0.55 * (1 - (1 - local) ** 3) : 1;
      const drawSize = size * easeScale;
      const cx = col * CELL + CELL * 0.5;
      const cy = row * CELL + CELL * 0.5;
      const x = cx - drawSize * 0.5;
      const y = cy - drawSize * 0.5;

      ctx.globalAlpha = baseAlpha * Math.min(1, local * 1.15);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, drawSize, drawSize);

      if (isBright && drawSize > 4) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.fillRect(x, y, drawSize, 1);
      }
    }

    ctx.globalAlpha = 1;
  }, []);

  useMotionValueEvent(progress, "change", (latest) => {
    const rounded = Math.min(100, Math.max(0, Math.round(latest)));
    if (countRef.current) {
      countRef.current.textContent = String(rounded);
    }
    drawPixelBust(latest);
  });

  useLayoutEffect(() => {
    drawPixelBust(progress.get());
  }, [drawPixelBust, progress]);

  useEffect(() => {
    const controls = animate(progress, 100, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => {
      controls.stop();
      blocksRef.current = null;
    };
  }, [duration, progress]);

  return (
    <motion.div
      className={styles.loader}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: "easeInOut" }}
    >
      <div className={styles.grid} aria-hidden="true" />

      {/* High, wide, bold monolithic DEVELOPER header */}
      <header className={styles.topZone}>
        <motion.div
          className={styles.wordmarkWrap}
          initial={{ opacity: 0, y: -14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className={styles.wordmark} aria-hidden="true">
            {wordmark}
          </span>
        </motion.div>
      </header>

      {/* Bottom stage: high-definition 46x46 pixel-block bust sculpture + 0-100 readout */}
      <div className={styles.bottomStage}>
        <div className={styles.statusLabel} aria-hidden="true">
          <span className={styles.eyebrow}>System Sequence</span>
          <strong>Assembling blocks</strong>
        </div>

        <div className={styles.portraitStage} aria-hidden="true">
          <canvas
            ref={canvasRef}
            width={CANVAS_PX}
            height={CANVAS_PX}
            className={styles.pixelCanvas}
          />
        </div>

        <div className={styles.counterBlock} aria-hidden="true">
          <span className={styles.eyebrow}>Loading</span>
          <div className={styles.counterValue}>
            <span ref={countRef} className={styles.digits}>0</span>
            <span className={styles.percent}>%</span>
          </div>
        </div>
      </div>

      {/* Bottom hairline progress bar */}
      <div className={styles.progressTrack} aria-hidden="true">
        <motion.div
          className={styles.progressBar}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
};

export default Loader;
