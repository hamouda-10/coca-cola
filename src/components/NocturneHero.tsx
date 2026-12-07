import React, { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES, HeroSlideSpec } from '../data/products';

interface NocturneHeroProps {
  onAddHeroProduct: (productId: string) => void;
  onLearnMore: (productId: string) => void;
  onNavInkChange: (color: string) => void;
  isOverlayOpen: boolean;
}

// Measured slide-switch constants from specification
const K = 2302;
const P = 2.4;
const OLD_COPY = 1.13;
const A = 214;
const T0 = 0.533;
const TAU = 0.197;
const CAP = 900;
const IN_ART = 0.47;
const F0 = 0.18;
const F1 = 0.82;
const END = 1.7;
const V0 = 750;
const KS = 0.07;

function smoothstep(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const NocturneHero: React.FC<NocturneHeroProps> = ({
  onAddHeroProduct,
  onLearnMore,
  onNavInkChange,
  isOverlayOpen,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const artRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mvRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const vidBoxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const plateImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);

  // Mutable engine refs (zero React re-renders during 60fps switch loops)
  const curRef = useRef(0);
  const uRef = useRef(1);
  const isOverlayRef = useRef(isOverlayOpen);
  isOverlayRef.current = isOverlayOpen;

  const reducedMotionRef = useRef(false);
  const switchRafRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const warmedRef = useRef(false);

  // Active switch state
  const switchStateRef = useRef<{
    active: boolean;
    from: number;
    to: number;
    dir: number;
    startTime: number;
    carry: number;
    lastInX: number;
    navSwapped: boolean;
    ghosts: HTMLElement[];
    oldMvGhosts: HTMLElement[];
    oldCopyGhosts: HTMLElement[];
    newMvGhosts: HTMLElement[];
    newCopyGhosts: HTMLElement[];
  } | null>(null);

  // Wheel / step queue refs
  const lastStepAtRef = useRef(0);
  const queuedStepRef = useRef<{ dir: number; at: number } | null>(null);
  const queueTimerRef = useRef<number | null>(null);
  const wheelStateRef = useRef({
    lastEventAt: 0,
    lastDir: 0,
    armed: true,
    deltas: [] as number[],
  });

  // Touch swipe refs
  const touchRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const onNavInkChangeRef = useRef(onNavInkChange);
  onNavInkChangeRef.current = onNavInkChange;

  const onAddRef = useRef(onAddHeroProduct);
  onAddRef.current = onAddHeroProduct;

  // --- Entrance Clip Control ---
  const stopClip = (idx: number) => {
    const vidBox = vidBoxRefs.current[idx];
    const video = videoRefs.current[idx];
    if (video) {
      video.pause();
      video.classList.remove('on');
    }
    if (vidBox) {
      vidBox.classList.remove('on');
    }
  };

  const playClip = (idx: number) => {
    if (reducedMotionRef.current) return;
    const vidBox = vidBoxRefs.current[idx];
    const video = videoRefs.current[idx];
    if (!vidBox || !video) return;

    vidBox.classList.add('on');
    video.classList.remove('on');

    try {
      video.currentTime = 0;
    } catch {
      // Ignore if metadata not loaded yet
    }
    video.defaultPlaybackRate = 1.5;
    video.playbackRate = 1.5;

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      if (vidBox.classList.contains('on')) {
        video.classList.add('on');
      }
    };

    const anyVideo = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };

    if (typeof anyVideo.requestVideoFrameCallback === 'function') {
      anyVideo.requestVideoFrameCallback(() => reveal());
    }
    video.addEventListener('playing', reveal, { once: true });

    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay blocked fallback: before still remains cleanly visible, then fades to plate
        window.setTimeout(() => {
          if (!revealed && vidBox.classList.contains('on')) {
            vidBox.classList.remove('on');
          }
        }, 600);
      });
    }
  };

  const warmOtherDecoders = () => {
    if (warmedRef.current || reducedMotionRef.current) return;
    warmedRef.current = true;
    const indices = [1, 2];
    const warmOne = (pos: number) => {
      if (pos >= indices.length) return;
      const idx = indices[pos];
      if (idx === curRef.current) {
        warmOne(pos + 1);
        return;
      }
      const video = videoRefs.current[idx];
      if (!video) {
        warmOne(pos + 1);
        return;
      }
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          window.setTimeout(() => {
            if (idx !== curRef.current) {
              video.pause();
              try {
                video.currentTime = 0;
              } catch {
                // ignore
              }
            }
            warmOne(pos + 1);
          }, 120);
        }).catch(() => {
          warmOne(pos + 1);
        });
      }
    };
    warmOne(0);
  };

  // --- Ghost Clones for Motion Smear ---
  const createPlateGhosts = (idx: number): HTMLElement[] => {
    const art = artRefs.current[idx];
    const mv = mvRefs.current[idx];
    const vidBox = vidBoxRefs.current[idx];
    const video = videoRefs.current[idx];
    const preImg = vidBox?.querySelector('img.pre') as HTMLImageElement | null;
    if (!art || !mv) return [];

    // Prepare snapshot canvas if video clip is currently visible
    let snapshotCanvas: HTMLCanvasElement | null = null;
    if (vidBox && vidBox.classList.contains('on')) {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 540;
      const ctx = c.getContext('2d');
      if (ctx) {
        try {
          if (video && video.classList.contains('on') && video.readyState >= 2) {
            ctx.drawImage(video, 0, 0, 960, 540);
            snapshotCanvas = c;
          } else if (preImg && preImg.complete && preImg.naturalWidth > 0) {
            const cropH = (preImg.naturalWidth * 9) / 16;
            ctx.drawImage(preImg, 0, 0, preImg.naturalWidth, cropH, 0, 0, 960, 540);
            snapshotCanvas = c;
          }
        } catch {
          snapshotCanvas = null;
        }
      }
    }

    const plateEl = mv.querySelector('img.plate');
    const mirL = mv.querySelector('i.mir.l');
    const mirR = mv.querySelector('i.mir.r');
    const seamEl = mv.querySelector('i.seam');

    const ghosts: HTMLElement[] = [];
    for (let i = 0; i < 3; i++) {
      const g = document.createElement('div');
      g.className = 'nocturne-mv ghost';
      g.style.opacity = '0.001';
      g.setAttribute('aria-hidden', 'true');

      if (plateEl) {
        const imgClone = plateEl.cloneNode(false) as HTMLImageElement;
        imgClone.alt = '';
        g.appendChild(imgClone);
      }
      if (mirL) g.appendChild(mirL.cloneNode(false));
      if (mirR) g.appendChild(mirR.cloneNode(false));

      if (snapshotCanvas) {
        const vWrap = document.createElement('div');
        vWrap.className = 'nocturne-vid on';
        const cCopy = document.createElement('canvas');
        cCopy.width = 960;
        cCopy.height = 540;
        const copyCtx = cCopy.getContext('2d');
        if (copyCtx) copyCtx.drawImage(snapshotCanvas, 0, 0);
        vWrap.appendChild(cCopy);
        g.appendChild(vWrap);
      }

      if (seamEl) g.appendChild(seamEl.cloneNode(false));
      art.appendChild(g);
      ghosts.push(g);
    }
    return ghosts;
  };

  const createCopyGhosts = (idx: number): HTMLElement[] => {
    const slide = slideRefs.current[idx];
    const copy = copyRefs.current[idx];
    if (!slide || !copy) return [];

    const ghosts: HTMLElement[] = [];
    for (let i = 0; i < 9; i++) {
      const g = copy.cloneNode(true) as HTMLElement;
      g.classList.add('ghost');
      g.setAttribute('aria-hidden', 'true');
      g.setAttribute('inert', '');
      g.style.opacity = '0.001';
      g.querySelectorAll('img').forEach((im) => {
        im.alt = '';
      });
      g.querySelectorAll('a, button').forEach((el) => {
        el.setAttribute('tabindex', '-1');
      });
      slide.appendChild(g);
      ghosts.push(g);
    }
    return ghosts;
  };

  // --- Finish / Cleanup Switch ---
  const finishSwitch = (keepRunningVideoForTo = true) => {
    if (switchRafRef.current !== null) {
      cancelAnimationFrame(switchRafRef.current);
      switchRafRef.current = null;
    }
    const st = switchStateRef.current;
    if (!st) return;

    st.ghosts.forEach((g) => g.remove());

    const fromSlide = slideRefs.current[st.from];
    const toSlide = slideRefs.current[st.to];
    const fromMv = mvRefs.current[st.from];
    const fromCopy = copyRefs.current[st.from];
    const toMv = mvRefs.current[st.to];
    const toCopy = copyRefs.current[st.to];

    if (fromMv) {
      fromMv.style.transform = '';
      fromMv.style.opacity = '';
    }
    if (fromCopy) {
      fromCopy.style.transform = '';
      fromCopy.style.opacity = '';
    }
    if (toMv) {
      toMv.style.transform = '';
      toMv.style.opacity = '';
    }
    if (toCopy) {
      toCopy.style.transform = '';
      toCopy.style.opacity = '';
    }

    if (fromSlide) {
      fromSlide.classList.remove('is-on');
      fromSlide.style.visibility = 'hidden';
      fromSlide.style.opacity = '0';
      fromSlide.style.zIndex = '0';
    }
    if (toSlide) {
      toSlide.classList.add('is-on');
      toSlide.style.visibility = 'visible';
      toSlide.style.opacity = '1';
      toSlide.style.zIndex = '2';
    }

    stopClip(st.from);
    if (!keepRunningVideoForTo) {
      stopClip(st.to);
    }

    if (!st.navSwapped) {
      const ink = HERO_SLIDES[st.to].navInk;
      if (heroRef.current) heroRef.current.style.setProperty('--navInk', ink);
      onNavInkChangeRef.current(ink);
      setActiveIndex(st.to);
    }

    switchStateRef.current = null;
  };

  // --- Autoplay Timer ---
  const resetAutoplay = () => {
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
    if (reducedMotionRef.current) return;
    autoplayTimerRef.current = window.setTimeout(() => {
      if (
        !document.hidden &&
        !isOverlayRef.current &&
        window.scrollY < window.innerHeight * 0.45
      ) {
        goToSlide((curRef.current + 1) % HERO_SLIDES.length, 1);
      } else {
        resetAutoplay();
      }
    }, 4500);
  };

  // --- Core Slide Switch Engine ---
  const goToSlide = (targetIdx: number, explicitDir?: number) => {
    const n = HERO_SLIDES.length;
    const nextIdx = ((targetIdx % n) + n) % n;
    const current = curRef.current;
    if (nextIdx === current) return;

    const dir = explicitDir ?? (nextIdx > current ? 1 : -1);
    resetAutoplay();

    // Reduced motion: instant swap
    if (reducedMotionRef.current) {
      if (switchStateRef.current) finishSwitch(false);
      slideRefs.current.forEach((s, i) => {
        if (!s) return;
        const on = i === nextIdx;
        s.classList.toggle('is-on', on);
        s.style.visibility = on ? 'visible' : 'hidden';
        s.style.opacity = on ? '1' : '0';
        s.style.zIndex = on ? '2' : '0';
        stopClip(i);
      });
      curRef.current = nextIdx;
      const ink = HERO_SLIDES[nextIdx].navInk;
      if (heroRef.current) heroRef.current.style.setProperty('--navInk', ink);
      onNavInkChangeRef.current(ink);
      setActiveIndex(nextIdx);
      return;
    }

    // Handle interrupting a running switch seamlessly using carry
    let carry = 0;
    if (switchStateRef.current && switchStateRef.current.active) {
      carry = switchStateRef.current.lastInX;
      finishSwitch(true);
    }

    const from = curRef.current;
    curRef.current = nextIdx;

    // Hide every slide except from and nextIdx
    slideRefs.current.forEach((s, i) => {
      if (!s) return;
      if (i !== from && i !== nextIdx) {
        s.classList.remove('is-on');
        s.style.visibility = 'hidden';
        s.style.opacity = '0';
        s.style.zIndex = '0';
        stopClip(i);
      }
    });

    const fromSlide = slideRefs.current[from];
    const toSlide = slideRefs.current[nextIdx];
    const fromMv = mvRefs.current[from];
    const fromCopy = copyRefs.current[from];
    const toMv = mvRefs.current[nextIdx];
    const toCopy = copyRefs.current[nextIdx];

    if (!fromSlide || !toSlide || !fromMv || !fromCopy || !toMv || !toCopy) return;

    fromSlide.style.visibility = 'visible';
    fromSlide.style.opacity = '1';
    fromSlide.style.zIndex = '1';

    toSlide.classList.add('is-on');
    toSlide.style.visibility = 'visible';
    toSlide.style.opacity = '0.001';
    toSlide.style.zIndex = '2';

    // Start incoming entrance clip immediately
    playClip(nextIdx);

    // Pre-create GPU ghost copies at opacity 0.001 before motion begins
    const oldMvGhosts = createPlateGhosts(from);
    const oldCopyGhosts = createCopyGhosts(from);
    const newMvGhosts = createPlateGhosts(nextIdx);
    const newCopyGhosts = createCopyGhosts(nextIdx);

    const state = {
      active: true,
      from,
      to: nextIdx,
      dir,
      startTime: performance.now(),
      carry,
      lastInX: dir * CAP,
      navSwapped: false,
      ghosts: [...oldMvGhosts, ...oldCopyGhosts, ...newMvGhosts, ...newCopyGhosts],
      oldMvGhosts,
      oldCopyGhosts,
      newMvGhosts,
      newCopyGhosts,
    };
    switchStateRef.current = state;

    const spreadPlate = (
      mainEl: HTMLElement,
      ghosts: HTMLElement[],
      baseXDesign: number,
      speedDesign: number,
      u: number,
    ) => {
      const L = Math.min(220, Math.max(0, speedDesign - V0) * KS);
      const total = ghosts.length + 1; // 4 layers
      if (L < 1.5) {
        const px = baseXDesign * u;
        mainEl.style.transform = `translate3d(${px}px,0,0)`;
        mainEl.style.opacity = '1';
        for (let i = 0; i < ghosts.length; i++) {
          ghosts[i].style.transform = `translate3d(${px}px,0,0)`;
          ghosts[i].style.opacity = '0.001';
        }
        return;
      }

      const mainOff = (0 / (total - 1) - 0.5) * L;
      mainEl.style.transform = `translate3d(${(baseXDesign + mainOff) * u}px,0,0)`;
      mainEl.style.opacity = '1';

      for (let i = 0; i < ghosts.length; i++) {
        const j = i + 1;
        const off = (j / (total - 1) - 0.5) * L;
        ghosts[i].style.transform = `translate3d(${(baseXDesign + off) * u}px,0,0)`;
        ghosts[i].style.opacity = String(1 / (j + 1));
      }
    };

    const spreadCopy = (
      mainEl: HTMLElement,
      ghosts: HTMLElement[],
      baseXDesign: number,
      speedDesign: number,
      u: number,
    ) => {
      const L = Math.min(220, Math.max(0, speedDesign - V0) * KS);
      const total = ghosts.length + 1; // 10 layers
      if (L < 1.5) {
        const px = baseXDesign * u;
        mainEl.style.transform = `translate3d(${px}px,0,0)`;
        mainEl.style.opacity = '1';
        for (let i = 0; i < ghosts.length; i++) {
          ghosts[i].style.transform = `translate3d(${px}px,0,0)`;
          ghosts[i].style.opacity = '0.001';
        }
        return;
      }

      const w = 1 - 0.75 * Math.min(1, L / 20);
      const mainOff = (0 / (total - 1) - 0.5) * L;
      mainEl.style.transform = `translate3d(${(baseXDesign + mainOff) * u}px,0,0)`;
      mainEl.style.opacity = String(w);

      for (let i = 0; i < ghosts.length; i++) {
        const j = i + 1;
        const off = (j / (total - 1) - 0.5) * L;
        ghosts[i].style.transform = `translate3d(${(baseXDesign + off) * u}px,0,0)`;
        ghosts[i].style.opacity = String(w);
      }
    };

    const tick = (now: number) => {
      const t = (now - state.startTime) / 1000;
      const u = uRef.current;

      if (t >= END) {
        finishSwitch(true);
        return;
      }

      const f = smoothstep((t - F0) / (F1 - F0));
      toSlide.style.opacity = String(Math.max(f, 0.001));

      if (f >= 0.5 && !state.navSwapped) {
        state.navSwapped = true;
        const ink = HERO_SLIDES[nextIdx].navInk;
        if (heroRef.current) heroRef.current.style.setProperty('--navInk', ink);
        onNavInkChangeRef.current(ink);
        setActiveIndex(nextIdx);
      }

      if (f >= 1) {
        fromSlide.style.visibility = 'hidden';
      } else {
        const outMag = K * Math.pow(t, P);
        const outVel = K * P * Math.pow(Math.max(t, 0.0001), P - 1);
        const oldPlateX = dir * -outMag + state.carry * IN_ART;
        const oldCopyX = dir * -outMag * OLD_COPY + state.carry;

        spreadPlate(fromMv, state.oldMvGhosts, oldPlateX, outVel, u);
        spreadCopy(fromCopy, state.oldCopyGhosts, oldCopyX, outVel * OLD_COPY, u);
      }

      // Incoming slide exponential settle
      const rawIn = A * Math.exp(-(t - T0) / TAU);
      const capped = rawIn > CAP;
      const ix = capped ? CAP : rawIn;
      const inSpeed = capped ? 0 : ix / TAU;

      const signedCopyX = dir * ix;
      const signedPlateX = dir * ix * IN_ART;
      state.lastInX = signedCopyX;

      spreadCopy(toCopy, state.newCopyGhosts, signedCopyX, inSpeed, u);
      spreadPlate(toMv, state.newMvGhosts, signedPlateX, inSpeed * IN_ART, u);

      switchRafRef.current = requestAnimationFrame(tick);
    };

    switchRafRef.current = requestAnimationFrame(tick);
  };

  // --- Rate-limited Step Helper (for Wheel / Touch / Keyboard, no wrap) ---
  const requestStep = (dir: 1 | -1): boolean => {
    const target = curRef.current + dir;
    if (target < 0 || target >= HERO_SLIDES.length) {
      return false;
    }

    const now = performance.now();
    const elapsed = now - lastStepAtRef.current;

    if (elapsed >= 1100) {
      lastStepAtRef.current = now;
      queuedStepRef.current = null;
      if (queueTimerRef.current !== null) {
        window.clearTimeout(queueTimerRef.current);
        queueTimerRef.current = null;
      }
      goToSlide(target, dir);
      return true;
    }

    // Queue 1 deep if inside 1100ms window
    queuedStepRef.current = { dir, at: now };
    if (queueTimerRef.current === null) {
      const wait = Math.max(10, 1100 - elapsed);
      queueTimerRef.current = window.setTimeout(() => {
        queueTimerRef.current = null;
        const q = queuedStepRef.current;
        queuedStepRef.current = null;
        if (!q) return;
        if (performance.now() - q.at <= 1600) {
          const nextT = curRef.current + q.dir;
          if (nextT >= 0 && nextT < HERO_SLIDES.length) {
            lastStepAtRef.current = performance.now();
            goToSlide(nextT, q.dir);
          }
        }
      }, wait);
    }
    return true;
  };

  // --- Shop Now: Fly the Can along Quadratic Bézier into #cart-pill ---
  const handleShopNow = (e: React.MouseEvent, slide: HeroSlideSpec, idx: number) => {
    e.preventDefault();
    resetAutoplay();

    const triggerCartBump = () => {
      onAddRef.current(slide.productId);
      const cartEl = document.getElementById('cart-pill');
      if (cartEl && !reducedMotionRef.current && typeof cartEl.animate === 'function') {
        cartEl.animate(
          [
            { transform: 'scale(1, 1)' },
            { transform: 'scale(1.14, 0.84)', offset: 0.28 },
            { transform: 'scale(0.95, 1.08)', offset: 0.58 },
            { transform: 'scale(1.02, 0.98)', offset: 0.8 },
            { transform: 'scale(1, 1)' },
          ],
          { duration: 560, easing: 'ease-out' },
        );
      }
    };

    if (reducedMotionRef.current) {
      triggerCartBump();
      return;
    }

    const plateImg = plateImgRefs.current[idx];
    const cartEl = document.getElementById('cart-pill');
    if (!plateImg || !cartEl) {
      triggerCartBump();
      return;
    }

    const imgRect = plateImg.getBoundingClientRect();
    const cartRect = cartEl.getBoundingClientRect();
    if (imgRect.width <= 0 || cartRect.width <= 0) {
      triggerCartBump();
      return;
    }

    const k = imgRect.width / 2048;
    const canW = 224 * k;
    const canH = 564 * k;

    const sx = imgRect.left + (806 + 112) * k;
    const sy = imgRect.top + (134 + 282) * k;
    const ex = cartRect.left + cartRect.width / 2;
    const ey = cartRect.top + 0.55 * cartRect.height;

    const cx = sx + 0.8 * (ex - sx);
    const cy = Math.max(6, ey - 80);

    const endScale = (0.95 * cartRect.height) / canH;
    const rotSign = ex >= sx ? 1 : -1;

    const fly = document.createElement('div');
    fly.className = 'nocturne-fly';
    fly.style.width = `${canW}px`;
    fly.style.height = `${canH}px`;
    fly.style.backgroundImage = `url("${plateImg.currentSrc || slide.plate}")`;
    fly.style.backgroundSize = `${imgRect.width}px auto`;
    fly.style.backgroundPosition = `${-806 * k}px ${-134 * k}px`;
    document.body.appendChild(fly);

    const duration = 1050;
    const t0 = performance.now();

    const stepFly = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const te = easeInOutCubic(p);
      const omt = 1 - te;

      const x = omt * omt * sx + 2 * omt * te * cx + te * te * ex;
      const y = omt * omt * sy + 2 * omt * te * cy + te * te * ey;

      const lift =
        p < 0.14 ? 1 + 0.06 * Math.sin((p / 0.14) * (Math.PI / 2)) : 1.06;
      const scale = lift * (1 + (endScale - 1) * Math.pow(te, 0.6));
      const rot = rotSign * 14 * Math.sin(Math.PI * te);
      const opacity = p > 0.9 ? Math.max(0, (1 - p) / 0.1) : 1;

      fly.style.transform = `translate3d(${x - canW / 2}px, ${y - canH / 2}px, 0) scale(${scale}) rotate(${rot}deg)`;
      fly.style.opacity = String(opacity);

      if (p < 1) {
        requestAnimationFrame(stepFly);
      } else {
        fly.remove();
        triggerCartBump();
      }
    };

    requestAnimationFrame(stepFly);
  };

  // --- Mount: fit(), Preload/Decode Plates, Entrance Clips, Input Listeners ---
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onMqChange = (ev: MediaQueryListEvent) => {
      reducedMotionRef.current = ev.matches;
      if (ev.matches && autoplayTimerRef.current) {
        window.clearTimeout(autoplayTimerRef.current);
      }
    };
    mq.addEventListener('change', onMqChange);

    // Exact 1440x900 fit() math
    const fit = () => {
      const W = hero.clientWidth || window.innerWidth;
      const H = hero.clientHeight || window.innerHeight;
      const isSmall = W <= 820 || H > W;

      let u: number;
      let ox: number;
      let oy: number;
      let nu: number;

      if (!isSmall) {
        const contain = Math.min(W / 1440, H / 900);
        const cover = Math.max(W / 1440, H / 900);
        nu = Math.min(W / 1440, Math.max(H / 900, 0.8));
        u = Math.min(cover, contain * 1.12, (H - 68 * nu) / 790);
        ox = (W - 1440 * u) / 2;
        oy = Math.min((H - 900 * u) / 2, H - 870 * u);
      } else {
        let tallestCopy = 240;
        copyRefs.current.forEach((c) => {
          if (c && c.offsetHeight > tallestCopy) tallestCopy = c.offsetHeight;
        });
        const navH = 64;
        const dashH = 64;
        u = Math.min(W / 600, (H - navH - dashH - tallestCopy - 8) / 425);
        u = Math.max(0.32, u);
        ox = W / 2 - 728 * u;
        oy = navH + Math.max(0, (H - navH - dashH - (425 * u + tallestCopy)) / 2) - 80 * u;
        nu = Math.max(0.62, Math.min(W / 760, 1));
      }

      uRef.current = u;
      hero.style.setProperty('--u', `${u}px`);
      hero.style.setProperty('--ox', `${ox}px`);
      hero.style.setProperty('--oy', `${oy}px`);
      hero.style.setProperty('--nu', `${nu}px`);

      hero.classList.toggle('sm', isSmall);
      hero.classList.toggle('gx', ox > 0.5 || ox + 1440 * u < W - 0.5);
      hero.classList.toggle('gy', oy > 0.5);
    };

    fit();
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fit);
    }

    // Set initial slide 0 visible and nav color
    slideRefs.current.forEach((s, i) => {
      if (!s) return;
      s.classList.toggle('is-on', i === 0);
      s.style.visibility = i === 0 ? 'visible' : 'hidden';
      s.style.opacity = i === 0 ? '1' : '0';
      s.style.zIndex = i === 0 ? '2' : '0';
    });
    hero.style.setProperty('--navInk', HERO_SLIDES[0].navInk);
    onNavInkChangeRef.current(HERO_SLIDES[0].navInk);

    // Wait for all 3 plate images to decode before starting slide 1 clip
    const decodeAll = async () => {
      const promises = plateImgRefs.current.map((img) => {
        if (!img) return Promise.resolve();
        if (typeof img.decode === 'function') {
          return img.decode().catch(() => undefined);
        }
        return Promise.resolve();
      });
      await Promise.all(promises);
      if (!reducedMotionRef.current && curRef.current === 0) {
        const v0 = videoRefs.current[0];
        if (v0) {
          v0.addEventListener('playing', warmOtherDecoders, { once: true });
        }
        playClip(0);
        resetAutoplay();
      }
    };
    decodeAll();

    // Visibility change: pause video & autoplay when hidden, resume on return
    const onVisibility = () => {
      const v = videoRefs.current[curRef.current];
      if (document.hidden) {
        if (v && !v.paused) v.pause();
        if (autoplayTimerRef.current !== null) {
          window.clearTimeout(autoplayTimerRef.current);
          autoplayTimerRef.current = null;
        }
      } else {
        if (v && v.currentTime < (v.duration || 5.2) - 0.08 && !reducedMotionRef.current) {
          v.play().catch(() => undefined);
        }
        resetAutoplay();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Wheel handler with exact impulse + sustained trackpad algorithm.
    // Smoothly steps slides 0 -> 1 -> 2 when at top of page, and lets vertical scroll pass through to the store below once on the final slide!
    const onWheel = (e: WheelEvent) => {
      if (isOverlayRef.current) return;
      if (window.scrollY > 12) return; // User is browsing the store below

      const useX = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      let raw = useX ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) raw *= 40;
      else if (e.deltaMode === 2) raw *= window.innerHeight;

      const a = Math.abs(raw);
      if (a < 1) return;

      const dir: 1 | -1 = raw > 0 ? 1 : -1;

      // On the last slide scrolling down vertically -> let page scroll seamlessly down into the Arabic store!
      if (!useX && dir === 1 && curRef.current === HERO_SLIDES.length - 1) {
        return;
      }
      // On the first slide scrolling up vertically -> nothing above
      if (!useX && dir === -1 && curRef.current === 0) {
        return;
      }

      e.preventDefault();

      const now = performance.now();
      const ws = wheelStateRef.current;
      const inStepWindow = now - lastStepAtRef.current < 1100;
      const gapThreshold = inStepWindow ? 400 : 180;

      if (now - ws.lastEventAt > gapThreshold || (ws.lastDir !== 0 && ws.lastDir !== dir)) {
        ws.deltas = [];
        ws.armed = true;
      }
      ws.lastEventAt = now;
      ws.lastDir = dir;

      const prev = ws.deltas.length > 0 ? ws.deltas[ws.deltas.length - 1] : 0;
      if (prev > 0 && a < prev * 0.97) {
        ws.armed = true;
      }

      const last4 = ws.deltas.slice(-4);
      const avg4 = last4.length ? last4.reduce((s, v) => s + v, 0) / last4.length : 0;

      let shouldStep = false;
      if (
        ws.armed &&
        (ws.deltas.length === 0 || (a > avg4 * 1.35 + 2 && a > prev * 1.1))
      ) {
        shouldStep = true;
        ws.armed = false;
      } else if (
        ws.deltas.length >= 2 &&
        a >= avg4 * 0.98 &&
        a >= 8 &&
        now - lastStepAtRef.current >= 1100
      ) {
        shouldStep = true;
      }

      ws.deltas.push(a);
      if (ws.deltas.length > 8) ws.deltas.shift();

      if (shouldStep) {
        requestStep(dir);
      }
    };
    hero.addEventListener('wheel', onWheel, { passive: false });

    // Touch swipe on hero
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        active: true,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchRef.current.active || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchRef.current.x;
      const dy = e.touches[0].clientY - touchRef.current.y;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchRef.current.active) return;
      touchRef.current.active = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchRef.current.x;
      const dy = t.clientY - touchRef.current.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;

      if (Math.abs(dx) >= Math.abs(dy)) {
        // Horizontal swipe
        requestStep(dx < 0 ? 1 : -1);
      } else if (window.scrollY <= 12) {
        // Vertical swipe only if not passing to store below
        const dir: 1 | -1 = dy < 0 ? 1 : -1;
        if (!(dir === 1 && curRef.current === HERO_SLIDES.length - 1)) {
          requestStep(dir);
        }
      }
    };

    hero.addEventListener('touchstart', onTouchStart, { passive: true });
    hero.addEventListener('touchmove', onTouchMove, { passive: false });
    hero.addEventListener('touchend', onTouchEnd, { passive: true });

    // Keyboard navigation when viewing hero
    const onKeyDown = (e: KeyboardEvent) => {
      if (isOverlayRef.current) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (window.scrollY > window.innerHeight * 0.5) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        requestStep(1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        requestStep(-1);
      } else if (e.key === 'PageDown' || (e.key === ' ' && e.target === document.body)) {
        if (curRef.current < HERO_SLIDES.length - 1) {
          e.preventDefault();
          requestStep(1);
        }
      } else if (e.key === 'PageUp') {
        if (curRef.current > 0) {
          e.preventDefault();
          requestStep(-1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('resize', fit);
      document.removeEventListener('visibilitychange', onVisibility);
      hero.removeEventListener('wheel', onWheel);
      hero.removeEventListener('touchstart', onTouchStart);
      hero.removeEventListener('touchmove', onTouchMove);
      hero.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      if (switchRafRef.current !== null) cancelAnimationFrame(switchRafRef.current);
      if (autoplayTimerRef.current !== null) window.clearTimeout(autoplayTimerRef.current);
      if (queueTimerRef.current !== null) window.clearTimeout(queueTimerRef.current);
    };
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      className="nocturne-hero"
      aria-label="عرض منتجات نوكتورن الرئيسية"
    >
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          ref={(el) => {
            slideRefs.current[idx] = el;
          }}
          className={`nocturne-slide ${idx === 0 ? 'is-on' : ''}`}
          style={
            {
              '--stage': slide.stage,
              '--ink': slide.ink,
              '--muted': slide.muted,
              '--pill': slide.pillColor,
              '--fill': slide.fill,
              '--fillInk': slide.fillInk,
              '--line': slide.line,
              '--lineInk': slide.lineInk,
              '--vy': slide.vy,
              '--vs': slide.vs,
              '--img': `url("${slide.plate}")`,
            } as React.CSSProperties
          }
          aria-hidden={activeIndex !== idx}
        >
          {/* Art (Product Stage) */}
          <div
            className="nocturne-art"
            ref={(el) => {
              artRefs.current[idx] = el;
            }}
          >
            <div
              className="nocturne-mv"
              ref={(el) => {
                mvRefs.current[idx] = el;
              }}
            >
              <img
                ref={(el) => {
                  plateImgRefs.current[idx] = el;
                }}
                className="plate"
                src={slide.plate}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
              />
              <i className="mir l" aria-hidden="true" />
              <i className="mir r" aria-hidden="true" />

              <div
                className="nocturne-vid"
                ref={(el) => {
                  vidBoxRefs.current[idx] = el;
                }}
              >
                <img
                  className="pre"
                  src={slide.before}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                />
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={slide.video}
                  muted
                  playsInline
                  disablePictureInPicture
                  crossOrigin="anonymous"
                  preload={idx === 0 ? 'auto' : 'metadata'}
                />
              </div>

              <i className="seam" aria-hidden="true" />
            </div>
          </div>

          {/* Arabic Calligraphic Copy Block */}
          <div
            className="nocturne-copy"
            ref={(el) => {
              copyRefs.current[idx] = el;
            }}
          >
            <span className="nocturne-pill">
              {slide.pill} · {slide.priceEgp} ج.م
            </span>

            {idx === 0 ? (
              <h1 className="nocturne-headline">
                <span>{slide.headline1}</span>
                <span>{slide.headline2}</span>
              </h1>
            ) : (
              <h2 className="nocturne-headline">
                <span>{slide.headline1}</span>
                <span>{slide.headline2}</span>
              </h2>
            )}

            <p className="nocturne-body">
              <span>{slide.body1}</span>
              <span>{slide.body2}</span>
            </p>

            <div className="nocturne-actions">
              <button
                type="button"
                className="nocturne-btn fill"
                onClick={(e) => handleShopNow(e, slide, idx)}
              >
                أضف للسلة — {slide.priceEgp} ج.م
              </button>
              <button
                type="button"
                className="nocturne-btn line"
                onClick={() => {
                  resetAutoplay();
                  onLearnMore(slide.productId);
                }}
              >
                اعرف المزيد
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Fixed Side Arrows */}
      <button
        id="prev"
        type="button"
        className="nocturne-arrow prev"
        aria-label="النكهة التالية"
        onClick={() => goToSlide(curRef.current + 1, 1)}
      >
        <svg
          width="42%"
          height="42%"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <button
        id="next"
        type="button"
        className="nocturne-arrow next"
        aria-label="النكهة السابقة"
        onClick={() => goToSlide(curRef.current - 1, -1)}
      >
        <svg
          width="42%"
          height="42%"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Bottom Slide Dashes */}
      <div
        id="dashes"
        className="nocturne-dashes"
        role="tablist"
        aria-label="اختيار النكهة"
      >
        {HERO_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            className="nocturne-dash"
            aria-selected={activeIndex === idx}
            aria-label={`${s.headline1} ${s.headline2}`}
            onClick={() =>
              goToSlide(idx, idx < curRef.current ? -1 : 1)
            }
          />
        ))}
      </div>

      {/* Subtle Scroll Down to Store Link */}
      <a
        href="#shop"
        className="absolute bottom-5 left-6 hidden md:inline-flex items-center gap-2 z-10 text-xs font-medium transition-opacity hover:opacity-100 opacity-75"
        style={{ color: 'var(--navInk)' }}
      >
        <span>تصفح المتجر</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 5v14" />
          <path d="m19 12-7 7-7-7" />
        </svg>
      </a>
    </section>
  );
};
