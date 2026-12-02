import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import myPic from "../../assets/MyPic.jpeg";
import styles from "./PortraitTraveler.module.scss";

/**
 * Scroll-scrubbed shared-portrait traveler that picks up the Hero portrait,
 * keeps it peeking cleanly inside the viewport across the transition zone,
 * and drops it into HomeProfile's card slot using GPU-composited transforms.
 */
const PortraitTraveler = ({
  heroSlotRef,
  profileFrameRef,
  profileImgRef,
  landedClassName = "",
}) => {
  const stageRef = useRef(null);
  const travelerRef = useRef(null);
  const overlayRef = useRef(null);
  const rimRef = useRef(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const traveler = travelerRef.current;
    const overlay = overlayRef.current;
    const rim = rimRef.current;
    const heroSlot = heroSlotRef?.current;
    const profileFrame = profileFrameRef?.current;
    const profileImg = profileImgRef?.current;

    if (
      !stage ||
      !traveler ||
      !overlay ||
      !rim ||
      !heroSlot ||
      !profileFrame ||
      !profileImg
    ) {
      return undefined;
    }

    gsap.registerPlugin(ScrollTrigger);

    const computeMetrics = () => {
      const heroRect = heroSlot.getBoundingClientRect();
      const imgRect = profileImg.getBoundingClientRect();
      const frameRect = profileFrame.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const viewportWidth = window.innerWidth || 1280;
      const viewportHeight = window.innerHeight || 800;
      const isMobile = viewportWidth <= 900;

      const heroDocTop = heroRect.top + scrollY;
      const heroWidth = Math.max(1, heroRect.width);
      const heroHeight = Math.max(1, heroRect.height);

      const profileDocTop = imgRect.top + scrollY;
      const frameDocTop = frameRect.top + scrollY;
      const targetWidth = Math.max(1, imgRect.width);
      const targetHeight = Math.max(1, imgRect.height);

      const startScroll = Math.max(0, heroDocTop);
      const targetAnchorRatio = isMobile ? 0.16 : 0.24;
      const endScroll = Math.max(
        startScroll + 140,
        frameDocTop - viewportHeight * targetAnchorRatio
      );

      // Uniform scale + symmetric/subject-aware inset crop prevents any facial stretching
      const endScale = Math.max(targetWidth / heroWidth, targetHeight / heroHeight);
      const scaledW = heroWidth * endScale;
      const scaledH = heroHeight * endScale;

      const excessW = Math.max(0, (scaledW - targetWidth) / endScale);
      const excessH = Math.max(0, (scaledH - targetHeight) / endScale);

      const cropLeft = excessW * 0.5;
      const cropRight = excessW - cropLeft;
      const cropTop = excessH * (isMobile ? 0.14 : 0.22);
      const cropBottom = excessH - cropTop;
      const endRadius = 8 / endScale;

      const endViewportTop = profileDocTop - endScroll;
      const endViewportLeft = imgRect.left;

      const endX = endViewportLeft - cropLeft * endScale;
      const endY = endViewportTop - cropTop * endScale;

      // Phase 1 "peek / stick" pose inside safe viewport bounds
      const peekScale = isMobile
        ? Math.min(0.88, Math.max(endScale * 1.04, 0.72))
        : Math.min(0.6, Math.max(endScale * 1.16, 0.45));

      const peekExcessW = excessW * (isMobile ? 0.24 : 0.35);
      const peekExcessH = excessH * (isMobile ? 0.34 : 0.35);
      const peekCropLeft = peekExcessW * 0.5;
      const peekCropRight = peekExcessW - peekCropLeft;
      const peekCropTop = peekExcessH * (isMobile ? 0.12 : 0.2);
      const peekCropBottom = peekExcessH - peekCropTop;
      const peekRadius = (isMobile ? 14 : 18) / peekScale;

      const peekVisibleW = (heroWidth - peekExcessW) * peekScale;
      const peekVisibleH = (heroHeight - peekExcessH) * peekScale;

      const peekDesiredLeft = isMobile
        ? (viewportWidth - peekVisibleW) * 0.5
        : Math.min(
            viewportWidth - peekVisibleW - 36,
            heroRect.left + (heroWidth - peekVisibleW) * 0.45
          );
      const peekDesiredTop = Math.max(
        isMobile ? 84 : 96,
        (viewportHeight - peekVisibleH) * (isMobile ? 0.44 : 0.48)
      );

      const peekX = peekDesiredLeft - peekCropLeft * peekScale;
      const peekY = peekDesiredTop - peekCropTop * peekScale;
      const dropOffset = isMobile ? 12 : 18;

      return {
        isMobile,
        startScroll,
        endScroll,
        heroWidth,
        heroHeight,
        startX: heroRect.left,
        startY: heroDocTop - startScroll,
        peekX,
        peekY,
        peekScale,
        peekClip: `inset(${peekCropTop.toFixed(1)}px ${peekCropRight.toFixed(1)}px ${peekCropBottom.toFixed(1)}px ${peekCropLeft.toFixed(1)}px round ${peekRadius.toFixed(1)}px)`,
        endX,
        endY,
        hoverY: endY - dropOffset,
        endScale,
        endClip: `inset(${cropTop.toFixed(1)}px ${cropRight.toFixed(1)}px ${cropBottom.toFixed(1)}px ${cropLeft.toFixed(1)}px round ${endRadius.toFixed(1)}px)`,
        startClip: "inset(0px 0px 0px 0px round 0px)",
      };
    };

    let lastLanded = null;
    let lastFrameOpacity = -1;

    const syncHandoff = (progress) => {
      const landed = progress >= 0.995;
      if (landed !== lastLanded) {
        lastLanded = landed;
        gsap.set(stage, { autoAlpha: landed ? 0 : 1 });
        gsap.set(profileImg, { opacity: landed ? 1 : 0 });
        if (landedClassName) {
          profileFrame.classList.toggle(landedClassName, landed);
        }
      }

      const frameReveal = landed ? 1 : Math.max(0, Math.min(1, (progress - 0.84) / 0.15));
      if (Math.abs(frameReveal - lastFrameOpacity) > 0.005 || frameReveal === 0 || frameReveal === 1) {
        lastFrameOpacity = frameReveal;
        profileFrame.style.opacity = String(frameReveal);
      }
    };

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        let metrics = computeMetrics();
        let lastWidth = metrics.heroWidth;
        let lastHeight = metrics.heroHeight;
        heroSlot.style.opacity = "0";
        gsap.set(traveler, {
          width: metrics.heroWidth,
          height: metrics.heroHeight,
        });

        const handleRefreshInit = () => {
          metrics = computeMetrics();
          if (metrics.heroWidth !== lastWidth || metrics.heroHeight !== lastHeight) {
            lastWidth = metrics.heroWidth;
            lastHeight = metrics.heroHeight;
            gsap.set(traveler, {
              width: metrics.heroWidth,
              height: metrics.heroHeight,
            });
          }
        };

        ScrollTrigger.addEventListener("refreshInit", handleRefreshInit);

        const timeline = gsap.timeline({
          scrollTrigger: {
            start: () => metrics.startScroll,
            end: () => metrics.endScroll,
            scrub: metrics.isMobile ? 0.25 : 0.45,
            invalidateOnRefresh: true,
            onUpdate: (self) => syncHandoff(self.progress),
            onRefresh: (self) => syncHandoff(self.progress),
          },
        });

        // 1. Pick-up & stick/peek in viewport while Hero scrolls up
        timeline.fromTo(
          traveler,
          {
            x: () => metrics.startX,
            y: () => metrics.startY,
            scale: 1,
            clipPath: () => metrics.startClip,
          },
          {
            x: () => metrics.peekX,
            y: () => metrics.peekY,
            scale: () => metrics.peekScale,
            clipPath: () => metrics.peekClip,
            duration: 0.34,
            ease: "power1.out",
          },
          0
        );

        timeline.fromTo(
          overlay,
          { opacity: 1 },
          { opacity: 0.4, duration: 0.34, ease: "none" },
          0
        );

        timeline.fromTo(
          rim,
          { opacity: 0 },
          { opacity: 0.55, duration: 0.34, ease: "none" },
          0
        );

        // 2. Glide across/down to hover just above the landing slot
        timeline.to(
          traveler,
          {
            x: () => metrics.endX,
            y: () => metrics.hoverY,
            scale: () => metrics.endScale,
            clipPath: () => metrics.endClip,
            duration: 0.5,
            ease: "power2.inOut",
          },
          0.34
        );

        timeline.to(
          overlay,
          { opacity: 0, duration: 0.38, ease: "power1.out" },
          0.34
        );

        timeline.to(
          rim,
          { opacity: 1, duration: 0.38, ease: "power1.out" },
          0.34
        );

        // 3. Drop & lock into HomeProfile's slot
        timeline.to(
          traveler,
          {
            y: () => metrics.endY,
            duration: 0.16,
            ease: "power2.out",
          },
          0.84
        );

        syncHandoff(timeline.scrollTrigger ? timeline.scrollTrigger.progress : 0);

        let detachLenis = null;
        const bindLenis = (lenisInstance) => {
          if (!lenisInstance || detachLenis) return;
          lenisInstance.on("scroll", ScrollTrigger.update);
          detachLenis = () => lenisInstance.off("scroll", ScrollTrigger.update);
        };

        if (typeof window !== "undefined") {
          bindLenis(window.lenis);
        }

        const handleLenisReady = (event) => bindLenis(event.detail || window.lenis);
        window.addEventListener("lenis:ready", handleLenisReady, { once: true });

        let resizeFrame = 0;
        const scheduleRefresh = () => {
          if (resizeFrame) return;
          resizeFrame = window.requestAnimationFrame(() => {
            resizeFrame = 0;
            ScrollTrigger.refresh();
          });
        };

        let resizeObserver = null;
        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(scheduleRefresh);
          resizeObserver.observe(heroSlot);
          resizeObserver.observe(profileFrame);
        }

        if (document.fonts?.ready) {
          document.fonts.ready.then(scheduleRefresh).catch(() => {});
        }

        const initialFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());

        return () => {
          window.cancelAnimationFrame(initialFrame);
          if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
          if (resizeObserver) resizeObserver.disconnect();
          window.removeEventListener("lenis:ready", handleLenisReady);
          if (detachLenis) detachLenis();
          ScrollTrigger.removeEventListener("refreshInit", handleRefreshInit);
          timeline.kill();
          heroSlot.style.opacity = "";
          profileImg.style.opacity = "";
          profileFrame.style.opacity = "";
          if (landedClassName) {
            profileFrame.classList.remove(landedClassName);
          }
        };
      });

      return () => media.revert();
    }, stageRef);

    return () => context.revert();
  }, [heroSlotRef, profileFrameRef, profileImgRef, landedClassName]);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <div ref={travelerRef} className={styles.traveler}>
        <img
          src={myPic}
          alt=""
          className={styles.image}
          loading="eager"
          decoding="async"
        />
        <div ref={overlayRef} className={styles.heroOverlay} />
        <div ref={rimRef} className={styles.cardRim} />
      </div>
    </div>
  );
};

export default PortraitTraveler;
