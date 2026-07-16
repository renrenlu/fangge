"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Direction = "forward" | "backward";
type Phase = "ready" | "running" | "finished";

const LEVELS = [3, 4, 5, 6];
const INITIAL_NUMBERS = [17, 4, 22, 9, 1, 13, 25, 8, 19, 6, 11, 3, 20, 15, 24, 5, 18, 2, 14, 23, 10, 21, 7, 16, 12];

function shuffle(size: number) {
  const values = Array.from({ length: size * size }, (_, index) => index + 1);
  for (let index = values.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [values[index], values[target]] = [values[target], values[index]];
  }
  return values;
}

function formatTime(ms: number) {
  return (ms / 1000).toFixed(1);
}

export default function Home() {
  const [size, setSize] = useState(5);
  const [direction, setDirection] = useState<Direction>("forward");
  const [numbers, setNumbers] = useState<number[]>(INITIAL_NUMBERS);
  const [phase, setPhase] = useState<Phase>("ready");
  const [current, setCurrent] = useState(1);
  const [errors, setErrors] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [wrongNumber, setWrongNumber] = useState<number | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [sessions, setSessions] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const startTime = useRef<number | null>(null);

  const total = size * size;
  const expected = direction === "forward" ? current : total - current + 1;
  const completed = current - 1;
  const progress = (completed / total) * 100;

  const sessionLabel = useMemo(() => {
    if (phase === "finished") return "本轮完成";
    if (phase === "running") return `正在寻找 ${expected}`;
    return "点击起始数字开始";
  }, [expected, phase]);

  useEffect(() => {
    const savedSessions = Number(localStorage.getItem("focus-grid-sessions") ?? 0);
    const savedBest = localStorage.getItem(`focus-grid-best-${size}`);
    setSessions(savedSessions);
    setBest(savedBest ? Number(savedBest) : null);
  }, [size]);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      if (startTime.current !== null) setElapsed(performance.now() - startTime.current);
    }, 50);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocusMode(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function playTone(frequency: number, duration: number) {
    if (!soundOn) return;
    try {
      const AudioContextClass = window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.045, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch {
      // Sound is an optional enhancement; the exercise works without it.
    }
  }

  function reset(nextSize = size, nextDirection = direction) {
    setNumbers(shuffle(nextSize));
    setPhase("ready");
    setCurrent(1);
    setErrors(0);
    setElapsed(0);
    setWrongNumber(null);
    startTime.current = null;
    if (nextSize !== size) setSize(nextSize);
    if (nextDirection !== direction) setDirection(nextDirection);
  }

  function chooseSize(nextSize: number) {
    reset(nextSize, direction);
  }

  function chooseDirection(nextDirection: Direction) {
    reset(size, nextDirection);
  }

  function handleNumber(number: number) {
    if (phase === "finished") return;
    if (number !== expected) {
      setErrors((value) => value + 1);
      setWrongNumber(number);
      window.setTimeout(() => setWrongNumber(null), 280);
      playTone(180, 0.07);
      return;
    }

    if (phase === "ready") {
      startTime.current = performance.now();
      setPhase("running");
    }

    playTone(520 + current * 3, 0.045);

    if (current === total) {
      const finalTime = startTime.current ? performance.now() - startTime.current : 0;
      setElapsed(finalTime);
      setPhase("finished");
      const nextSessions = sessions + 1;
      setSessions(nextSessions);
      localStorage.setItem("focus-grid-sessions", String(nextSessions));
      const key = `focus-grid-best-${size}`;
      if (errors === 0 && (best === null || finalTime < best)) {
        setBest(finalTime);
        localStorage.setItem(key, String(finalTime));
      }
      playTone(740, 0.16);
      return;
    }

    setCurrent((value) => value + 1);
  }

  const accuracy = total > 0 ? Math.round((total / (total + errors)) * 100) : 100;
  const targetSessions = Math.min(sessions, 3);

  return (
    <main className={focusMode ? "app focus-mode" : "app"}>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="专注方格首页">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            <strong>专注方格</strong>
            <small>FOCUS GRID</small>
          </span>
        </a>
        <div className="top-actions">
          <span className="today-count"><b>{targetSessions}</b> / 3 今日训练</span>
          <button
            className="icon-button"
            type="button"
            aria-label={soundOn ? "关闭提示音" : "打开提示音"}
            aria-pressed={soundOn}
            onClick={() => setSoundOn((value) => !value)}
          >
            {soundOn ? "音" : "静"}
          </button>
        </div>
      </header>

      <section className="intro" id="top">
        <div>
          <span className="eyebrow">阅读前 · 3 分钟专注热身</span>
          <h1>让目光更快，<br />让注意力更稳。</h1>
        </div>
        <p>
          保持视线在方格中央，用余光依次找到数字。<br />
          不追求一次最快，追求每一次更专注。
          <span className="soft-tag">slow focus · clear mind</span>
        </p>
      </section>

      <section className="trainer-shell" aria-label="舒尔特方格训练区">
        <aside className="control-panel">
          <div className="control-group">
            <span className="control-label">方格难度</span>
            <div className="segmented" role="group" aria-label="选择方格难度">
              {LEVELS.map((level) => (
                <button
                  className={size === level ? "active" : ""}
                  key={level}
                  type="button"
                  onClick={() => chooseSize(level)}
                >
                  {level}×{level}
                </button>
              ))}
            </div>
            <p className="control-note">
              {size <= 3 ? "适合初次练习" : size === 4 ? "适合课间热身" : size === 5 ? "推荐 · 阅读训练" : "挑战 · 进阶训练"}
            </p>
          </div>

          <div className="control-group">
            <span className="control-label">查找顺序</span>
            <div className="direction-options" role="group" aria-label="选择查找顺序">
              <button
                className={direction === "forward" ? "active" : ""}
                type="button"
                onClick={() => chooseDirection("forward")}
              >
                <span>01</span> 正序查找
              </button>
              <button
                className={direction === "backward" ? "active" : ""}
                type="button"
                onClick={() => chooseDirection("backward")}
              >
                <span>↙</span> 倒序挑战
              </button>
            </div>
          </div>

          <div className="daily-card">
            <div className="daily-ring" style={{ "--daily": `${(targetSessions / 3) * 100}%` } as React.CSSProperties}>
              <span>{targetSessions}</span>
              <small>/ 3</small>
            </div>
            <div>
              <strong>今日专注计划</strong>
              <p>{targetSessions === 3 ? "今日目标已完成，做得好。" : `再完成 ${3 - targetSessions} 组，给大脑一个清晰的开始。`}</p>
            </div>
          </div>
        </aside>

        <div className="board-area">
          <div className="board-toolbar">
            <div>
              <span className={`status-dot ${phase}`} />
              <strong>{sessionLabel}</strong>
            </div>
            <button className="focus-button" type="button" onClick={() => setFocusMode(true)}>
              <span aria-hidden="true">⛶</span> 专注模式
            </button>
          </div>

          <div className="board-wrap">
            <div
              className="number-grid"
              style={{ "--grid-size": size } as React.CSSProperties}
              aria-label={`${size}乘${size}舒尔特方格，当前应寻找${expected}`}
            >
              {numbers.map((number) => {
                const isDone = direction === "forward" ? number < expected : number > expected;
                return (
                  <button
                    key={number}
                    className={`${isDone ? "done" : ""} ${wrongNumber === number ? "wrong" : ""}`}
                    type="button"
                    aria-label={`数字 ${number}`}
                    onClick={() => handleNumber(number)}
                  >
                    {number}
                  </button>
                );
              })}
              <span className="center-guide" aria-hidden="true" />
            </div>
          </div>

          <div className="board-footer">
            <div className="metric">
              <span>用时</span>
              <strong>{formatTime(elapsed)}<small> 秒</small></strong>
            </div>
            <div className="metric">
              <span>进度</span>
              <strong>{completed}<small> / {total}</small></strong>
            </div>
            <div className="metric">
              <span>失误</span>
              <strong>{errors}<small> 次</small></strong>
            </div>
            <button className="reset-button" type="button" onClick={() => reset()}>
              换一组 <span aria-hidden="true">↻</span>
            </button>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <section className="tips-section">
        <div className="tips-heading">
          <span className="eyebrow">练习方法</span>
          <h2>不是盯得更紧，<br />而是看得更广。</h2>
        </div>
        <div className="tip-list">
          <article>
            <span>01</span>
            <div><strong>视线停在中央</strong><p>尽量不转动头部，用周边视野寻找数字。</p></div>
          </article>
          <article>
            <span>02</span>
            <div><strong>短时、规律练习</strong><p>每次 3 组即可，疲劳时停下来休息。</p></div>
          </article>
          <article>
            <span>03</span>
            <div><strong>先准确，再加速</strong><p>保持稳定节奏，比盲目追求速度更重要。</p></div>
          </article>
        </div>
      </section>

      <footer>
        <span>专注方格 · 学生阅读热身工具</span>
        <span>建议每次练习不超过 10 分钟</span>
      </footer>

      {phase === "finished" && (
        <div className="result-layer" role="dialog" aria-modal="true" aria-labelledby="result-title">
          <div className="result-card">
            <button className="result-close" type="button" aria-label="关闭结果" onClick={() => reset()}>×</button>
            <span className="result-kicker">本轮完成</span>
            <h2 id="result-title">注意力已就位。</h2>
            <p>先保持这个清醒状态，再开始阅读吧。</p>
            <div className="result-metrics">
              <div><strong>{formatTime(elapsed)}</strong><span>完成用时 / 秒</span></div>
              <div><strong>{accuracy}%</strong><span>准确率</span></div>
              <div><strong>{best ? formatTime(best) : "—"}</strong><span>{size}×{size} 最佳 / 秒</span></div>
            </div>
            <button className="primary-button" type="button" onClick={() => reset()}>
              再练一组 <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {focusMode && (
        <div className="focus-exit">
          <span>专注模式</span>
          <button type="button" onClick={() => setFocusMode(false)}>退出 · ESC</button>
        </div>
      )}
    </main>
  );
}
