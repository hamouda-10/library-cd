import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AVATAR_PHOTO_URL,
  formatEgp,
  ILLUSTRATED_RECORDS,
  isLightColor,
  ROOM_PHOTO_URL,
  SHELF_RECORDS,
  VinylRecordItem,
} from '../data/catalog';
import { vinylAudio } from '../utils/audioEngine';
import { VinylSleeve } from './SleeveArtwork';

const DESIGN_W = 1600;
const DESIGN_H = 893;
const WALL_X0 = 240;
const WALL_X1 = 1265;
const WALL_Y0 = 62;
const WALL_Y1 = 640;
const LEDGE_X0 = 420;
const LEDGE_X1 = 1226;
const LEDGE_FOOT_Y = 669;
const SPINE_W = 17.4;
const SPINE_GAP = 0.9;
const SPINE_STEP = SPINE_W + SPINE_GAP; // 18.3px

const COVER_SIZE = 120;
const COVER_GAP = 9;
const COVER_STEP = COVER_SIZE + COVER_GAP; // 129px

interface RecordWallProps {
  onAddToCart: (record: VinylRecordItem) => void;
  externalPullShelfIndex: number | null;
  onExternalPullHandled: () => void;
  onScrollToStore: () => void;
}

interface ClockState {
  time: string;
  dateAr: string;
}

function getArabicClock(): ClockState {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  return {
    time: `${hh}:${mm}`,
    dateAr: `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`,
  };
}

export const RecordWall: React.FC<RecordWallProps> = ({
  onAddToCart,
  externalPullShelfIndex,
  onExternalPullHandled,
  onScrollToStore,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ width: 1440, height: 820 });

  // Focus index in the 12-cover wall row (starts on 6th cover: index 5 "Profile in Grey")
  const [focusedCoverIdx, setFocusedCoverIdx] = useState(5);

  // Shelf view state
  const [pulledShelfIdx, setPulledShelfIdx] = useState<number | null>(null);
  const [phase, setPhase] = useState<'wall' | 'unfolding' | 'open' | 'closing'>('wall');
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredSpineIdx, setHoveredSpineIdx] = useState<number | null>(null);
  const [showNotif, setShowNotif] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState(false);

  // Dragging state for cover row
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startIndex: number;
    moved: boolean;
  }>({ active: false, startX: 0, startIndex: 5, moved: false });
  const [isDragging, setIsDragging] = useState(false);
  const wheelLockRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  // Live clock refreshed every 15s
  const [clock, setClock] = useState<ClockState>(() => getArabicClock());
  useEffect(() => {
    const id = window.setInterval(() => setClock(getArabicClock()), 15000);
    return () => clearInterval(id);
  }, []);

  // Measure container for cover-scaling 1600x893 design canvas
  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setViewport({
        width: Math.max(320, rect.width),
        height: Math.max(520, rect.height),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  // Cleanup audio & timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      vinylAudio.stop(true);
    };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  // Compute scale and visible wall/ledge bounds
  const layout = useMemo(() => {
    const scale = Math.max(viewport.width / DESIGN_W, viewport.height / DESIGN_H);
    const offsetX = (viewport.width - DESIGN_W * scale) / 2;
    const offsetY = (viewport.height - DESIGN_H * scale) / 2;

    const visCanvasLeft = Math.max(0, -offsetX / scale);
    const visCanvasRight = Math.min(DESIGN_W, (viewport.width - offsetX) / scale);

    // Visible wall box with 8px inset
    const wallLeft = Math.max(WALL_X0, visCanvasLeft + 8);
    const wallRight = Math.min(WALL_X1, visCanvasRight - 8);
    const wallWidth = Math.max(280, wallRight - wallLeft);
    const wallHeight = WALL_Y1 - WALL_Y0;
    const compact = wallWidth < 700;

    // Visible ledge width & spine subset
    const ledgeVisLeft = Math.max(LEDGE_X0, visCanvasLeft + 8);
    const ledgeVisRight = Math.min(LEDGE_X1, visCanvasRight - 8);
    const ledgeVisWidth = Math.max(180, ledgeVisRight - ledgeVisLeft);
    const maxSpines = Math.min(
      SHELF_RECORDS.length,
      Math.max(10, Math.floor(ledgeVisWidth / SPINE_STEP))
    );
    const startSpine = Math.floor((SHELF_RECORDS.length - maxSpines) / 2);
    const visibleSpines = SHELF_RECORDS.slice(startSpine, startSpine + maxSpines);
    const rowPixelWidth = visibleSpines.length * SPINE_STEP - SPINE_GAP;
    const ledgeRowLeft = ledgeVisLeft + (ledgeVisWidth - rowPixelWidth) / 2;

    return {
      scale,
      offsetX,
      offsetY,
      wallLeft,
      wallTop: WALL_Y0,
      wallWidth,
      wallHeight,
      compact,
      visibleSpines,
      startSpine,
      ledgeRowLeft,
      rowPixelWidth,
    };
  }, [viewport]);

  const pulledRecord =
    pulledShelfIdx !== null ? SHELF_RECORDS[pulledShelfIdx] : null;

  // Pull a record from the shelf
  const pullRecord = useCallback(
    (shelfIdx: number) => {
      clearTimers();
      vinylAudio.stop();
      setIsPlaying(false);
      setShowNotif(false);

      const rec = SHELF_RECORDS[shelfIdx];
      if (!rec) return;

      if (rec.illustratedIndex !== undefined) {
        setFocusedCoverIdx(rec.illustratedIndex);
      }

      setPulledShelfIdx(shelfIdx);
      setPhase('unfolding');

      const t = window.setTimeout(() => {
        setPhase('open');
      }, 820);
      timersRef.current.push(t);
    },
    [clearTimers]
  );

  // Put current record back into its spine
  const putRecordBack = useCallback(() => {
    if (pulledShelfIdx === null || phase === 'closing' || phase === 'wall') return;
    clearTimers();
    vinylAudio.stop();
    setIsPlaying(false);
    setPhase('closing');

    const t = window.setTimeout(() => {
      setPulledShelfIdx(null);
      setPhase('wall');
    }, 220 + 520);
    timersRef.current.push(t);
  }, [clearTimers, phase, pulledShelfIdx]);

  // Toggle play/pause on the open record
  const togglePlayback = useCallback(() => {
    if (pulledShelfIdx === null || phase === 'closing' || phase === 'wall') return;
    if (isPlaying) {
      vinylAudio.stop();
      setIsPlaying(false);
    } else {
      vinylAudio.start(pulledShelfIdx);
      setIsPlaying(true);
    }
  }, [isPlaying, phase, pulledShelfIdx]);

  // Step previous / next through visible shelf
  const stepShelf = useCallback(
    (delta: number) => {
      if (pulledShelfIdx === null) {
        setFocusedCoverIdx((prev) =>
          Math.max(0, Math.min(ILLUSTRATED_RECORDS.length - 1, prev + delta))
        );
        return;
      }
      const vis = layout.visibleSpines;
      const curPos = vis.findIndex((r) => r.shelfIndex === pulledShelfIdx);
      if (curPos === -1) {
        const nextIdx = (pulledShelfIdx + delta + SHELF_RECORDS.length) % SHELF_RECORDS.length;
        pullRecord(nextIdx);
      } else {
        const nextPos = (curPos + delta + vis.length) % vis.length;
        pullRecord(vis[nextPos].shelfIndex);
      }
    },
    [layout.visibleSpines, pullRecord, pulledShelfIdx]
  );

  // External pull trigger from the Store section
  useEffect(() => {
    if (externalPullShelfIndex !== null) {
      pullRecord(externalPullShelfIndex);
      onExternalPullHandled();
    }
  }, [externalPullShelfIndex, onExternalPullHandled, pullRecord]);

  // Keyboard shortcuts (ArrowLeft / ArrowRight / Escape / Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepShelf(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepShelf(1);
      } else if (e.key === 'Escape' && pulledShelfIdx !== null) {
        e.preventDefault();
        putRecordBack();
      } else if (e.code === 'Space' && pulledShelfIdx !== null && window.scrollY < 400) {
        e.preventDefault();
        togglePlayback();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pulledShelfIdx, putRecordBack, stepShelf, togglePlayback]);

  // Cover row drag handlers
  const handleRowPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pulledShelfIdx !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startIndex: focusedCoverIdx,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleRowPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dxCanvas = (e.clientX - dragRef.current.startX) / layout.scale;
    if (Math.abs(dxCanvas) > 8) {
      dragRef.current.moved = true;
    }
    const deltaCovers = Math.round(-dxCanvas / COVER_STEP);
    const nextIdx = Math.max(
      0,
      Math.min(ILLUSTRATED_RECORDS.length - 1, dragRef.current.startIndex + deltaCovers)
    );
    if (nextIdx !== focusedCoverIdx) {
      setFocusedCoverIdx(nextIdx);
    }
  };

  const handleRowPointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleRowWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (pulledShelfIdx !== null) return;
    // Allow normal vertical page scroll if user scrolls mostly vertically outside horizontal gesture,
    // or step cover on horizontal wheel / shift+wheel
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!isHorizontal) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelLockRef.current < 260) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 10) return;
    wheelLockRef.current = now;
    setFocusedCoverIdx((prev) =>
      Math.max(0, Math.min(ILLUSTRATED_RECORDS.length - 1, prev + (delta > 0 ? 1 : -1)))
    );
  };

  // Compute cover row translation so focused cover sits at exact horizontal center of visible wall
  // Each non-focused cover occupies COVER_SIZE + COVER_GAP.
  // Focused cover gets 22px extra margin on left and right.
  const coverRowTrackOffset = useMemo(() => {
    const centerOfWall = layout.wallWidth / 2;
    const focusedCenterInTrack =
      focusedCoverIdx * COVER_STEP + 22 + COVER_SIZE / 2;
    return centerOfWall - focusedCenterInTrack;
  }, [focusedCoverIdx, layout.wallWidth]);

  // Compute sleeve origin & destination in wall-local coordinates
  const sleeveCoords = useMemo(() => {
    const toX = layout.wallWidth / 2 - 30 - 130; // centered 30px left of wall center
    const toY = 143;

    if (pulledRecord === null) {
      return { fromX: toX, fromY: 480, fromW: SPINE_W, fromH: 106, toX, toY, midX: toX, midY: 260 };
    }

    const visIdx = layout.visibleSpines.findIndex(
      (s) => s.shelfIndex === pulledRecord.shelfIndex
    );
    const spineCanvasX =
      visIdx >= 0
        ? layout.ledgeRowLeft + visIdx * SPINE_STEP
        : layout.ledgeRowLeft + layout.rowPixelWidth / 2;
    const fromX = spineCanvasX - layout.wallLeft;
    const fromH = pulledRecord.spineHeight;
    const fromY = LEDGE_FOOT_Y - fromH - layout.wallTop;
    const midX = fromX + (toX - fromX) * 0.45;
    const midY = fromY + (toY - fromY) * 0.58;

    return { fromX, fromY, fromW: SPINE_W, fromH, toX, toY, midX, midY };
  }, [layout, pulledRecord]);

  const isShelfMode = pulledShelfIdx !== null && phase !== 'wall';
  const showVinylAndChrome = phase === 'open';
  const isClosing = phase === 'closing';

  return (
    <section
      id="record-wall"
      aria-label="جدار الأسطوانات التفاعلي"
      ref={containerRef}
      className="record-wall-stage relative w-full h-[calc(100vh-64px)] min-h-[600px] max-h-[960px] overflow-hidden"
    >
      {/* Fixed 1600x893 design canvas scaled uniformly to cover */}
      <div
        dir="ltr"
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `translate(${layout.offsetX}px, ${layout.offsetY}px) scale(${layout.scale})`,
          transformOrigin: '0 0',
        }}
        className="absolute top-0 left-0 will-change-transform"
      >
        {/* Living-room photograph */}
        <img
          src={ROOM_PHOTO_URL}
          alt="غرفة معيشة بيضاء مع جدار أسطوانات فينيل"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Projected Smart-Home Wall Interface Box (visible wall portion, 8px inset) */}
        <div
          style={{
            left: layout.wallLeft,
            top: layout.wallTop,
            width: layout.wallWidth,
            height: layout.wallHeight,
          }}
          className="absolute overflow-hidden"
        >
          {/* 1. HEADER (28px inset from wall sides, 22px from top) */}
          <div
            style={{ left: 28, right: 28, top: 22 }}
            className="absolute flex items-center justify-between z-30"
          >
            {/* Left: Avatar + Michael + Logout */}
            <div className="flex items-center gap-2.5">
              <img
                src={AVATAR_PHOTO_URL}
                alt="ميخائيل"
                referrerPolicy="no-referrer"
                className="w-[34px] h-[34px] rounded-full object-cover border border-black/10 shrink-0"
              />
              <div className="flex flex-col" dir="rtl">
                <span className="font-ruqaa text-[16px] font-bold text-[#17181c] leading-tight">
                  ميخائيل
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLogoutMessage(true);
                    window.setTimeout(() => setLogoutMessage(false), 2400);
                  }}
                  className="text-[10px] text-[#17181c]/46 hover:text-[#17181c] transition-colors text-right cursor-pointer"
                >
                  {logoutMessage ? 'أنت تتصفح كضيف' : '⇥ خروج'}
                </button>
              </div>
            </div>

            {/* Right: Weather + Live Clock + Bell */}
            <div className="flex items-center gap-[34px]">
              {!layout.compact && (
                <div className="flex items-center gap-2.5 text-[#17181c]">
                  {/* Thin outline cloud-and-sun icon */}
                  <svg
                    width="28"
                    height="22"
                    viewBox="0 0 28 22"
                    fill="none"
                    stroke="#17181c"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="19" cy="7.5" r="3.2" />
                    <path d="M19 2v1.2M23.5 7.5h1.2M22.2 4.3l.85-.85M15.8 4.3l-.85-.85" />
                    <path d="M8.5 19h10.2a3.8 3.8 0 0 0 .5-7.56A5.4 5.4 0 0 0 8.8 10.1a4.2 4.2 0 0 0-.3 8.9Z" />
                  </svg>
                  <div className="flex flex-col leading-tight" dir="rtl">
                    <span className="font-mono-code text-[14px] font-medium text-[#17181c]">
                      18°C
                    </span>
                    <span className="text-[10px] text-[#17181c]/46">
                      غائم جزئياً
                    </span>
                  </div>
                </div>
              )}

              {/* Live 24h Clock + Arabic Date */}
              <div className="flex flex-col items-center leading-tight">
                <span className="font-mono-code text-[16px] font-medium text-[#17181c] tracking-tight">
                  {clock.time}
                </span>
                <span className="text-[10px] text-[#17181c]/46 whitespace-nowrap" dir="rtl">
                  {clock.dateAr}
                </span>
              </div>

              {!layout.compact && (
                <div className="flex items-center gap-4 relative">
                  <div className="w-[1px] h-[22px] bg-[#17181c]/15" />
                  <button
                    type="button"
                    onClick={() => setShowNotif((v) => !v)}
                    aria-label="الإشعارات"
                    className="p-1.5 rounded-full text-[#17181c]/75 hover:text-[#17181c] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>
                  </button>

                  {showNotif && (
                    <div
                      dir="rtl"
                      className="absolute right-0 top-10 w-[230px] bg-white/95 backdrop-blur-md border border-black/10 rounded-lg shadow-lg p-3 text-right z-50"
                    >
                      <p className="font-ruqaa text-[14px] text-[#17181c] mb-1">
                        تحديثات دار الفينيل
                      </p>
                      <p className="text-[11px] text-[#17181c]/65 leading-relaxed">
                        شحن مجاني لكل طلبات الأسطوانات فوق ٣٬٥٠٠ ج.م في جميع محافظات مصر.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 2. VIEW TOGGLE — centred at top of wall (26px down) */}
          <div
            style={{ top: 26 }}
            className="absolute left-1/2 -translate-x-1/2 z-30"
          >
            <div
              className="inline-flex items-center border border-[#17181c]/25 rounded-[5px] overflow-hidden bg-white/40 backdrop-blur-sm"
              role="tablist"
              aria-label="وضع العرض"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isShelfMode}
                onClick={putRecordBack}
                className={`px-3.5 py-1 text-[10px] font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                  !isShelfMode
                    ? 'bg-[#17181c] text-white'
                    : 'text-[#17181c]/70 hover:text-[#17181c]'
                }`}
              >
                الجدار
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isShelfMode}
                onClick={() => {
                  if (!isShelfMode) {
                    const target = ILLUSTRATED_RECORDS[focusedCoverIdx];
                    if (target) pullRecord(target.shelfIndex);
                  }
                }}
                className={`px-3.5 py-1 text-[10px] font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                  isShelfMode
                    ? 'bg-[#17181c] text-white'
                    : 'text-[#17181c]/70 hover:text-[#17181c]'
                }`}
              >
                الرف
              </button>
            </div>
          </div>

          {/* 3. WALL VIEW: COVER ROW (158px below wall top, 250px tall) */}
          <div
            style={{
              top: 158,
              height: 250,
              opacity: isShelfMode ? 0 : 1,
              transform: isShelfMode ? 'translateY(18px)' : 'translateY(0)',
              transition:
                'opacity 0.45s cubic-bezier(.2,.8,.2,1), transform 0.45s cubic-bezier(.2,.8,.2,1)',
              pointerEvents: isShelfMode ? 'none' : 'auto',
            }}
            onPointerDown={handleRowPointerDown}
            onPointerMove={handleRowPointerMove}
            onPointerUp={handleRowPointerUp}
            onPointerCancel={handleRowPointerUp}
            onWheel={handleRowWheel}
            className={`absolute left-0 right-0 overflow-hidden flex items-center ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              style={{
                transform: `translate3d(${coverRowTrackOffset}px, 0, 0)`,
                transition: isDragging
                  ? 'none'
                  : 'transform 0.7s cubic-bezier(.2,.8,.2,1)',
              }}
              className="flex items-center will-change-transform"
            >
              {ILLUSTRATED_RECORDS.map((rec, idx) => {
                const isFocused = idx === focusedCoverIdx;
                return (
                  <div
                    key={rec.id}
                    style={{
                      width: COVER_SIZE,
                      marginLeft: isFocused ? 22 : idx === 0 ? 0 : COVER_GAP / 2,
                      marginRight: isFocused ? 22 : COVER_GAP / 2,
                      transition: 'margin 0.6s cubic-bezier(.2,.8,.2,1)',
                    }}
                    className="relative shrink-0 flex flex-col items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (dragRef.current.moved) return;
                        if (isFocused) {
                          pullRecord(rec.shelfIndex);
                        } else {
                          setFocusedCoverIdx(idx);
                        }
                      }}
                      aria-label={
                        isFocused
                          ? `اسحب ألبوم ${rec.titleAr}`
                          : `اختر ألبوم ${rec.titleAr}`
                      }
                      style={{
                        width: COVER_SIZE,
                        height: COVER_SIZE,
                        borderRadius: 4,
                        transform: isFocused ? 'scale(1.3)' : 'scale(1)',
                        boxShadow: isFocused
                          ? '0 20px 36px -14px rgba(52, 38, 86, 0.42)'
                          : '0 14px 26px -14px rgba(52, 38, 86, 0.34)',
                        transition:
                          'transform 0.6s cubic-bezier(.2,.8,.2,1), box-shadow 0.6s cubic-bezier(.2,.8,.2,1)',
                      }}
                      className="overflow-hidden bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17181c]"
                    >
                      <VinylSleeve record={rec} />
                    </button>

                    {/* Centered caption beneath focused cover */}
                    <div
                      dir="rtl"
                      style={{
                        opacity: isFocused ? 1 : 0,
                        transform: isFocused ? 'translateY(26px)' : 'translateY(18px)',
                        transition:
                          'opacity 0.45s cubic-bezier(.2,.8,.2,1), transform 0.45s cubic-bezier(.2,.8,.2,1)',
                      }}
                      className="absolute top-[120px] w-[200px] text-center pointer-events-none"
                    >
                      <p className="text-[10.5px] font-bold text-[#17181c] truncate">
                        {rec.artistAr}
                      </p>
                      <p className="font-ruqaa text-[14px] text-[#17181c] leading-snug truncate">
                        {rec.titleAr}
                      </p>
                      <p className="font-mono-code text-[9.5px] text-[#17181c]/46">
                        {rec.year} · {formatEgp(rec.priceEgp)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. SHELF VIEW: PULLED SLEEVE + VINYL DISC + TONEARM + TITLE BLOCK + PLAYER CARD */}
          {pulledRecord && (
            <>
              {/* Vinyl disc sliding 128px to the right from behind sleeve */}
              <button
                type="button"
                aria-label="Play record"
                onClick={togglePlayback}
                style={{
                  left: sleeveCoords.toX + 12,
                  top: sleeveCoords.toY + 12,
                  width: 236,
                  height: 236,
                  transform: showVinylAndChrome
                    ? 'translateX(128px)'
                    : 'translateX(0px)',
                  opacity: phase === 'unfolding' ? 0 : isClosing ? 0 : 1,
                  transition:
                    'transform 0.8s cubic-bezier(.2,.8,.2,1), opacity 0.25s ease',
                }}
                className="absolute rounded-full cursor-pointer z-10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17181c]"
              >
                <div
                  className={`w-full h-full rounded-full vinyl-disc-grooves relative shadow-[0_18px_36px_-14px_rgba(0,0,0,0.5)] ${
                    isPlaying ? 'vinyl-spinning' : 'vinyl-paused'
                  }`}
                >
                  {/* Subtle rotating sheen */}
                  <div className="absolute inset-0 rounded-full vinyl-disc-sheen pointer-events-none" />
                  {/* Center label in album color */}
                  <div
                    style={{ backgroundColor: pulledRecord.color }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78px] h-[78px] rounded-full border border-black/20 flex flex-col items-center justify-center text-center px-1.5 shadow-inner"
                  >
                    <span
                      style={{
                        color: isLightColor(pulledRecord.color) ? '#17181c' : '#f6f3ec',
                      }}
                      className="font-mono-code text-[6px] uppercase tracking-wider opacity-75 truncate max-w-[60px]"
                    >
                      {pulledRecord.artist}
                    </span>
                    <div className="w-[9px] h-[9px] rounded-full bg-[#17181c] my-1 border border-white/25" />
                    <span
                      style={{
                        color: isLightColor(pulledRecord.color) ? '#17181c' : '#f6f3ec',
                      }}
                      className="font-latin text-[6.5px] font-extrabold uppercase truncate max-w-[62px]"
                    >
                      {pulledRecord.title}
                    </span>
                  </div>
                </div>
              </button>

              {/* Tonearm to the right of the disc (pivot, 112px rod, angled headshell, ink) */}
              <div
                style={{
                  left: sleeveCoords.toX + 12 + 128 + 236 + 10,
                  top: sleeveCoords.toY + 26,
                  opacity: showVinylAndChrome ? 1 : 0,
                  transition: 'opacity 0.45s cubic-bezier(.2,.8,.2,1)',
                }}
                className="absolute z-20 pointer-events-none"
              >
                <div
                  style={{
                    transformOrigin: '10px 10px',
                    transform: isPlaying ? 'rotate(27deg)' : 'rotate(-8deg)',
                    transition: 'transform 0.9s cubic-bezier(.2,.8,.2,1)',
                  }}
                >
                  <svg width="36" height="145" viewBox="0 0 36 145" fill="none">
                    {/* Round pivot */}
                    <circle cx="10" cy="10" r="8.5" fill="#17181c" />
                    <circle cx="10" cy="10" r="3" fill="#ffffff" opacity="0.45" />
                    {/* 112px thin rod */}
                    <line
                      x1="10"
                      y1="14"
                      x2="10"
                      y2="124"
                      stroke="#17181c"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Small angled headshell */}
                    <g transform="translate(10, 124) rotate(22)">
                      <rect x="-3.5" y="0" width="7" height="15" rx="1.5" fill="#17181c" />
                      <line x1="0" y1="15" x2="0" y2="18.5" stroke="#17181c" strokeWidth="1.5" />
                    </g>
                  </svg>
                </div>
              </div>

              {/* Sleeve unfolding from clicked spine */}
              <button
                key={`${pulledRecord.id}-${phase === 'closing' ? 'close' : 'open'}`}
                type="button"
                aria-label="Put the record back"
                onClick={putRecordBack}
                style={
                  {
                    '--from-x': `${sleeveCoords.fromX}px`,
                    '--from-y': `${sleeveCoords.fromY}px`,
                    '--from-w': `${sleeveCoords.fromW}px`,
                    '--from-h': `${sleeveCoords.fromH}px`,
                    '--mid-x': `${sleeveCoords.midX}px`,
                    '--mid-y': `${sleeveCoords.midY}px`,
                    '--to-x': `${sleeveCoords.toX}px`,
                    '--to-y': `${sleeveCoords.toY}px`,
                    left: `${sleeveCoords.toX}px`,
                    top: `${sleeveCoords.toY}px`,
                    width: 260,
                    height: 260,
                    borderRadius: 4,
                    boxShadow: '0 26px 50px -16px rgba(28, 24, 48, 0.36)',
                  } as React.CSSProperties
                }
                className={`absolute overflow-hidden bg-white z-20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17181c] ${
                  phase === 'unfolding'
                    ? 'sleeve-unfolding'
                    : phase === 'closing'
                    ? 'sleeve-folding'
                    : ''
                }`}
              >
                <VinylSleeve record={pulledRecord} />
              </button>

              {/* Title Block — bottom-left of wall above spines */}
              <div
                dir="rtl"
                style={{
                  left: 28,
                  bottom: 24,
                  maxWidth: layout.compact ? '58%' : '54%',
                  opacity: showVinylAndChrome ? 1 : 0,
                  transform: showVinylAndChrome ? 'translateY(0)' : 'translateY(14px)',
                  transition:
                    'opacity 0.45s cubic-bezier(.2,.8,.2,1), transform 0.45s cubic-bezier(.2,.8,.2,1)',
                }}
                className="absolute z-30 text-right"
              >
                <p className="font-mono-code text-[9.5px] uppercase tracking-[0.12em] text-[#17181c]/70">
                  {pulledRecord.artist} · {pulledRecord.artistAr}
                </p>
                <h2
                  style={{
                    fontSize: layout.compact ? 27 : 40,
                    lineHeight: 1.05,
                  }}
                  className="font-ruqaa font-bold text-[#17181c] mt-0.5 mb-1.5"
                >
                  {pulledRecord.titleAr}
                </h2>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-[#17181c]/55 font-mono-code">
                  <span>{pulledRecord.grade}</span>
                  <span aria-hidden="true">·</span>
                  <span>LP 180G</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-ui font-bold text-[#17181c]">
                    {formatEgp(pulledRecord.priceEgp)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pulledRecord.year}</span>
                </div>

                {/* Direct purchase button right on the wall */}
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart(pulledRecord)}
                    className="px-3.5 py-1.5 bg-[#17181c] text-white text-[11px] font-bold rounded-[6px] hover:bg-[#2c2e38] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    أضف للسلة · {formatEgp(pulledRecord.priceEgp)}
                  </button>
                  <button
                    type="button"
                    onClick={putRecordBack}
                    className="px-2.5 py-1.5 bg-white/70 backdrop-blur-sm border border-[#17181c]/15 text-[#17181c] text-[10.5px] font-medium rounded-[6px] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    إرجاع للرف
                  </button>
                </div>
              </div>

              {/* Player Card — bottom-right, 236px wide, frosted white */}
              <div
                style={{
                  right: 28,
                  bottom: 24,
                  width: layout.compact ? 'auto' : 236,
                  opacity: showVinylAndChrome ? 1 : 0,
                  transform: showVinylAndChrome ? 'translateY(0)' : 'translateY(14px)',
                  transition:
                    'opacity 0.45s cubic-bezier(.2,.8,.2,1), transform 0.45s cubic-bezier(.2,.8,.2,1)',
                  backgroundColor: 'rgba(255, 255, 255, 0.55)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(23, 24, 28, 0.08)',
                  boxShadow: '0 14px 30px -16px rgba(23, 24, 28, 0.24)',
                  borderRadius: 9,
                }}
                className="absolute z-30 p-2.5 flex flex-col gap-2"
              >
                {!layout.compact && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-[40px] h-[40px] rounded-[4px] overflow-hidden shrink-0 shadow-xs">
                      <VinylSleeve record={pulledRecord} />
                    </div>
                    <div className="min-w-0 flex-1" dir="rtl">
                      <p className="text-[10.5px] font-bold text-[#17181c] truncate">
                        {pulledRecord.titleAr} · {pulledRecord.artistAr}
                      </p>
                      <p className="text-[10px] text-[#17181c]/55 truncate">
                        {pulledRecord.firstTrackAr}
                      </p>
                    </div>
                    {/* 4-bar equaliser */}
                    <div
                      className="flex items-end gap-[2.5px] h-[16px] px-1 shrink-0"
                      aria-hidden="true"
                    >
                      <span
                        className={`w-[2.5px] h-full bg-[#17181c] rounded-full origin-bottom ${
                          isPlaying ? 'eq-bar-1' : 'eq-paused'
                        }`}
                      />
                      <span
                        className={`w-[2.5px] h-full bg-[#17181c] rounded-full origin-bottom ${
                          isPlaying ? 'eq-bar-2' : 'eq-paused'
                        }`}
                      />
                      <span
                        className={`w-[2.5px] h-full bg-[#17181c] rounded-full origin-bottom ${
                          isPlaying ? 'eq-bar-3' : 'eq-paused'
                        }`}
                      />
                      <span
                        className={`w-[2.5px] h-full bg-[#17181c] rounded-full origin-bottom ${
                          isPlaying ? 'eq-bar-4' : 'eq-paused'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Prev / Play-Pause / Next buttons */}
                <div className="flex items-center justify-center gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => stepShelf(-1)}
                    aria-label="الأسطوانة السابقة"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#17181c]/75 hover:text-[#17181c] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل الأسطوانة'}
                    className="w-8 h-8 rounded-full bg-[#17181c] text-white flex items-center justify-center hover:bg-[#2d2f3a] transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="5" width="4" height="14" rx="1" />
                        <rect x="14" y="5" width="4" height="14" rx="1" />
                      </svg>
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepShelf(1)}
                    aria-label="الأسطوانة التالية"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#17181c]/75 hover:text-[#17181c] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* 5. HINT — centred low on wall just above spines, hidden while a record is out */}
          <div
            style={{
              bottom: 18,
              opacity: isShelfMode ? 0 : 1,
              transition: 'opacity 0.35s ease',
            }}
            className="absolute left-1/2 -translate-x-1/2 pointer-events-none text-center"
          >
            <p className="text-[11px] font-medium tracking-wide text-[#17181c]/46 whitespace-nowrap" dir="rtl">
              اسحب أي أسطوانة من الرف للاستماع أو الشراء · أو اسحب الأغلفة للتصفح
            </p>
          </div>
        </div>

        {/* 6. THE SHELF — 44 Vinyl Spines standing on the low white ledge (feet at y = 669) */}
        <div
          style={{
            left: layout.ledgeRowLeft,
            top: LEDGE_FOOT_Y,
            width: layout.rowPixelWidth,
          }}
          className="absolute z-20"
        >
          {/* Soft blurred contact shadow beneath the spines */}
          <div
            style={{
              left: -6,
              right: -6,
              top: -4,
              height: 11,
              background:
                'radial-gradient(ellipse at center, rgba(23,24,28,0.34) 0%, rgba(23,24,28,0.12) 60%, transparent 100%)',
              filter: 'blur(4px)',
            }}
            className="absolute pointer-events-none"
          />

          {layout.visibleSpines.map((rec, i) => {
            const x = i * SPINE_STEP;
            const light = isLightColor(rec.color);
            const textColor = light ? '#17181c' : '#f6f3ec';
            const isPulled = pulledShelfIdx === rec.shelfIndex && phase !== 'wall';
            const isHovered = hoveredSpineIdx === rec.shelfIndex;
            const liftY = isPulled ? -34 : isHovered ? -12 : 0;

            return (
              <div
                key={rec.id}
                style={{
                  left: x,
                  bottom: 0,
                  width: SPINE_W,
                  height: rec.spineHeight,
                  transformOrigin: '50% 100%',
                  transform: `translateY(${liftY}px) rotate(${isPulled ? 0 : rec.spineTilt}deg)`,
                  transition: 'transform 0.32s cubic-bezier(.2,.8,.2,1), filter 0.32s ease',
                  zIndex: isHovered ? 40 : isPulled ? 25 : 10,
                }}
                className="absolute"
              >
                {/* Hover Tooltip */}
                {isHovered && !isPulled && (
                  <div
                    dir="rtl"
                    className="absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 bg-[#17181c] text-white px-2.5 py-1.5 rounded-[5px] shadow-lg whitespace-nowrap pointer-events-none z-50 text-center"
                  >
                    <p className="text-[10.5px] font-semibold leading-tight">
                      {rec.titleAr}
                    </p>
                    <p className="text-[9px] text-white/65 leading-tight mt-0.5">
                      {rec.artistAr} · {formatEgp(rec.priceEgp)}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  aria-label={`${rec.title} by ${rec.artist}`}
                  onMouseEnter={() => setHoveredSpineIdx(rec.shelfIndex)}
                  onMouseLeave={() => setHoveredSpineIdx((cur) => (cur === rec.shelfIndex ? null : cur))}
                  onFocus={() => setHoveredSpineIdx(rec.shelfIndex)}
                  onBlur={() => setHoveredSpineIdx((cur) => (cur === rec.shelfIndex ? null : cur))}
                  onClick={() => {
                    if (isPulled) {
                      putRecordBack();
                    } else {
                      pullRecord(rec.shelfIndex);
                    }
                  }}
                  style={{
                    backgroundColor: rec.color,
                    color: textColor,
                    filter: isPulled ? 'brightness(0.76)' : 'brightness(1)',
                    boxShadow:
                      'inset 1.5px 0 0 rgba(255,255,255,0.28), inset -2px 0 3px rgba(0,0,0,0.22)',
                    borderRadius: '2px 2px 0 0',
                  }}
                  className="w-full h-full flex flex-col items-center justify-between py-[5px] px-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#17181c]"
                >
                  {/* Vertical bottom-to-top title + artist */}
                  <div className="spine-text-vertical flex items-center gap-[4px] overflow-hidden max-h-[82px]">
                    <span className="font-latin text-[6.6px] font-extrabold uppercase tracking-[0.04em] leading-none truncate">
                      {rec.title}
                    </span>
                    <span className="font-mono-code text-[5.2px] opacity-75 leading-none truncate">
                      {rec.artist}
                    </span>
                  </div>

                  {/* Record glyph at the foot */}
                  <span
                    style={{ borderColor: textColor }}
                    className="w-[7px] h-[7px] rounded-full border-[1px] opacity-80 flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span
                      style={{ backgroundColor: textColor }}
                      className="w-[2px] h-[2px] rounded-full"
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle bottom scroll cue into the full Egyptian vinyl store */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={onScrollToStore}
          className="px-4 py-2 bg-white/85 hover:bg-white backdrop-blur-md text-[#17181c] border border-black/10 rounded-full shadow-sm text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
        >
          <span>تصفح المتجر الكامل والأسطوانات والمشغلات</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </section>
  );
};
