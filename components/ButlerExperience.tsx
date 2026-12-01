
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const Butler3D = dynamic(() => import("./Butler3d"), {
  ssr: false,
});

const intro =
  "Hello, I'm Butler. I basically run this place.";

const wittyLines = [
  "Ask me anything. No, seriously. I thrive on attention.",
  "I handle the busywork. You take the credit.",
  "Your computer has been waiting for someone like me.",
  "Less clicking. More getting-things-done.",
];

const actions = [
  {
    label: "Show me what you can automate",
    response:
      "The boring, repetitive stuff. You know, the work that somehow became your entire job.",
  },
  {
    label: "Teach me how you learn",
    response:
      "I pay attention to patterns. You do your thing, I learn the rhythm, and we make it happen with fewer clicks.",
  },
  {
    label: "Meet your future AI assistant",
    response:
      "Think of me as the colleague who never forgets a process, never gets bored, and doesn't steal your lunch.",
  },
  {
    label: "See how Butler works",
    response:
      "First, I observe. Then I understand. Once we know the routine, I can help turn it into a workflow.",
  },
  {
    label: "Let's talk business",
    response:
      "Excellent. Someone who gets straight to the point. I think we'll get along.",
  },
];

type TextPhase = "enter" | "visible" | "exit";

export default function ButlerExperience() {
  const [isActive, setIsActive] = useState(false);
  const [text, setText] = useState("");
  const [textPhase, setTextPhase] = useState<TextPhase>("visible");
  const [showActions, setShowActions] = useState(false);
  const [selectedAction, setSelectedAction] = useState<number | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const activeRef = useRef(false);
  const textRef = useRef("");
  const wittyIndex = useRef(0);
  const typingRun = useRef(0);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const later = useCallback(
    (callback: () => void, delay: number) => {
      const timer = setTimeout(callback, delay);
      timers.current.push(timer);
      return timer;
    },
    []
  );

  const updateText = useCallback((value: string) => {
    textRef.current = value;
    setText(value);
  }, []);

  // Type text character by character and keep the cursor at its end.
  const typeText = useCallback(
    (fullText: string, speed = 25, onComplete?: () => void) => {
      const run = ++typingRun.current;
      let index = 0;

      setIsTyping(true);

      const typeNext = () => {
        if (!activeRef.current || run !== typingRun.current) return;

        index++;
        updateText(fullText.slice(0, index));

        if (index < fullText.length) {
          later(typeNext, speed);
        } else {
          setIsTyping(false);
          onComplete?.();
        }
      };

      updateText("");

      // Start with a visible cursor before the first character.
      later(typeNext, speed);
    },
    [later, updateText]
  );

  const activateExperience = () => {
    if (activeRef.current) return;

    clearTimers();
    typingRun.current++;
    activeRef.current = true;

    setIsActive(true);
    updateText("");
    setHistory([]);
    setTextPhase("visible");
    setShowActions(false);
    setSelectedAction(null);
    setIsTyping(true);

    wittyIndex.current = 0;
  };

  const resetExperience = () => {
    clearTimers();
    typingRun.current++;
    activeRef.current = false;

    setIsActive(false);
    updateText("");
    setHistory([]);
    setTextPhase("visible");
    setShowActions(false);
    setSelectedAction(null);
    setIsTyping(false);
  };

  // Type the opening introduction, then transition to the first witty line.
  useEffect(() => {
    if (!isActive) return;

    clearTimers();

    later(() => {
      typeText(intro, 28, () => {
        later(() => {
          if (!activeRef.current) return;

          setHistory([intro]);
          setTextPhase("exit");

          later(() => {
            if (!activeRef.current) return;

            setTextPhase("visible");
            typeText(wittyLines[0], 26, () => {
              setShowActions(true);
            });
          }, 450);
        }, 850);
      });
    }, 250);

    return () => {
      clearTimers();
      typingRun.current++;
    };
  }, [isActive, clearTimers, later, typeText]);

  // Blur the old message backwards, preserve it, then type the new one.
  const transitionText = useCallback(
    (nextText: string) => {
      clearTimers();
      typingRun.current++;

      const previousText = textRef.current;

      if (previousText) {
        setHistory((previous) => {
          if (previous[previous.length - 1] === previousText) {
            return previous;
          }

          return [...previous, previousText].slice(-3);
        });
      }

      setIsTyping(false);
      setTextPhase("exit");

      later(() => {
        if (!activeRef.current) return;

        setTextPhase("visible");

        typeText(nextText, 24);
      }, 420);
    },
    [clearTimers, later, typeText]
  );

  const chooseAction = (index: number) => {
    setSelectedAction(index);
    transitionText(actions[index].response);
  };

  const showAnotherLine = () => {
    wittyIndex.current =
      (wittyIndex.current + 1) % wittyLines.length;

    setSelectedAction(null);
    transitionText(wittyLines[wittyIndex.current]);
  };

  return (
    <section
      className={`butler-experience ${isActive ? "is-active" : ""}`}
      onClick={activateExperience}
    >
      {/* Full-screen canvas — never resized. */}
      <div className="butler-layer">
        <Butler3D isExperienceActive={isActive} />
      </div>

      {!isActive && (
        <div className="intro-ui">
          <div className="intro-top">
            <span>01 — BUTLER</span>
          </div>

          <button
            className="click-hint"
            onClick={activateExperience}
          >
            <span className="dot" />
            MEET YOUR NEW COWORKER
            <span className="hint-arrow">↗</span>
          </button>

          <div className="intro-bottom">
            <span>YOUR PERSONAL AI</span>
            <span>BUILT TO LEARN HOW YOU WORK</span>
          </div>
        </div>
      )}

      {isActive && (
        <div className="conversation">
          <div className="eyebrow">
            <span className="live-dot" />
           
          </div>

          <div className="message-stage">
            {/* Previous text stays nearby as a soft, blurred echo. */}
            <div className="ghost-stack" aria-hidden="true">
              {history.map((line, index) => (
                <div
                  key={`${index}-${line}`}
                  className={`ghost-message ghost-message--${index}`}
                >
                  {line}
                </div>
              ))}
            </div>

            {/* Do not key this element by text: it must not remount per character. */}
            <div
              className={`message message--${textPhase}`}
              aria-live="polite"
            >
              {text}
              <span
                className={`typewriter-cursor ${
                  isTyping ? "is-typing" : ""
                }`}
                aria-hidden="true"
              />
            </div>
          </div>

          {showActions && (
            <div className="action-area">
              <div className="action-heading">
                ALL RIGHT, WHERE SHALL WE START?
              </div>

              <div className="actions">
                {actions.map((action, index) => (
                  <button
                    key={action.label}
                    className={`action ${
                      selectedAction === index ? "selected" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      chooseAction(index);
                    }}
                  >
                    <span>{action.label}</span>
                    <span className="action-arrow">↗</span>
                  </button>
                ))}
              </div>

              <button
                className="surprise"
                onClick={(event) => {
                  event.stopPropagation();
                  showAnotherLine();
                }}
              >
                OR SURPRISE ME <span>↻</span>
              </button>
            </div>
          )}
        </div>
      )}

      {isActive && (
        <button
          className="close-button"
          onClick={(event) => {
            event.stopPropagation();
            resetExperience();
          }}
        >
          BACK <span>×</span>
        </button>
      )}

      <style jsx>{`
        .butler-experience {
          position: relative;
          isolation: isolate;
          width: 100%;
          height: 100vh;
          min-height: 680px;
          overflow: hidden;
          color: #171714;

          /* Helvetica-style typography throughout the experience. */
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-weight: 400;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;

          cursor: pointer;
        }

        .butler-layer {
          position: absolute;
          inset: 0;
          z-index: 1;
          width: 100%;
          height: 100%;
        }

        .intro-ui {
          position: absolute;
          inset: 0;
          z-index: 10;
          pointer-events: none;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: 10px;
          letter-spacing: 0.1em;
        }

        .intro-top,
        .intro-bottom {
          position: absolute;
          left: 30px;
          right: 30px;
          display: flex;
          justify-content: space-between;
          gap: 20px;
        }

        .intro-top {
          top: 25px;
        }

        .intro-bottom {
          bottom: 25px;
        }

        .click-hint {
          position: absolute;
          left: 50%;
          bottom: 65px;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 0;
          border: 0;
          background: transparent;
          color: inherit;
          white-space: nowrap;
          font: inherit;
          letter-spacing: inherit;
          cursor: pointer;
          pointer-events: auto;
        }

        .hint-arrow {
          transition: transform 0.25s ease;
        }

        .click-hint:hover .hint-arrow {
          transform: translate(3px, -3px);
        }

        .dot,
        .live-dot {
          display: block;
          flex: 0 0 auto;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
        }

        .conversation {
          position: absolute;
          z-index: 20;
          left: 7vw;
          top: 50%;
          transform: translateY(-50%);
          width: min(490px, 42vw);
          pointer-events: none;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 20px;
          font-size: 10px;
          letter-spacing: 0.1em;
        }

        .live-dot {
          animation: pulse 1.8s ease-in-out infinite;
        }

        .message-stage {
          position: relative;
          min-height: 110px;
          isolation: isolate;
        }

        .ghost-stack {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          user-select: none;
        }

        .ghost-message {
          position: absolute;
          left: 0;
          top: -57px;
          width: min(510px, 44vw);
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: clamp(18px, 2vw, 26px);
          font-weight: 400;
          line-height: 1.18;
          letter-spacing: -0.045em;
          color: rgba(20, 20, 18, 0.4);
          filter: blur(3px);
          opacity: 0.6;
        }

        .ghost-message--0 {
          opacity: 0.58;
          filter: blur(3px);
          transform: translateY(-40px) scale(0.99);
        }

        .ghost-message--1 {
          opacity: 0.36;
          filter: blur(5px);
          transform: translateY(-70px) scale(0.98);
        }

        .ghost-message--2 {
          opacity: 0.2;
          filter: blur(7px);
          transform: translateY(-96px) scale(0.97);
        }

        .message {
          position: relative;
          max-width: 490px;
          min-height: 76px;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: clamp(23px, 2.4vw, 34px);
          font-weight: 400;
          line-height: 1.2;
          letter-spacing: -0.045em;
          overflow-wrap: anywhere;
          transform-origin: left center;
          transition:
            opacity 0.45s ease,
            filter 0.45s ease,
            transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
          will-change: opacity, filter, transform;
        }

        .message--exit {
          opacity: 0;
          filter: blur(8px);
          transform: translate3d(0, -8px, 0) scale(0.98);
        }

        .message--enter {
          opacity: 0;
          filter: blur(7px);
          transform: translate3d(0, 7px, 0) scale(0.99);
          transition: none;
        }

        .message--visible {
          opacity: 1;
          filter: blur(0);
          transform: translate3d(0, 0, 0) scale(1);
        }

        /* Cursor blinks at the end of every typed message. */
        .typewriter-cursor {
          display: inline-block;
          width: 1px;
          height: 0.88em;
          margin-left: 4px;
          vertical-align: -0.04em;
          background: currentColor;
          opacity: 1;
          animation: cursor-blink 0.85s steps(1, end) infinite;
        }

        .typewriter-cursor.is-typing {
          animation-duration: 0.55s;
        }

        .action-area {
          margin-top: 22px;
          pointer-events: auto;
          animation: reveal 0.65s ease both;
        }

        .action-heading {
          margin-bottom: 12px;
          font-size: 9px;
          letter-spacing: 0.1em;
          opacity: 0.58;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          max-width: 510px;
        }

        .action {
          appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: auto;
          min-height: 43px;
          padding: 0 19px;
          border: 1px solid transparent;
          border-radius: 999px;
          background: #fff;
          color: #171714;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: 13px;
          font-weight: 400;
          letter-spacing: -0.025em;
          white-space: nowrap;
          cursor: pointer;
          transition:
            background 0.25s ease,
            color 0.25s ease,
            transform 0.25s ease;
        }

        .action:hover {
          transform: translateY(-2px);
        }

        .action-arrow {
          font-size: 12px;
          opacity: 0;
          transform: translate(-3px, 3px);
          transition:
            opacity 0.25s ease,
            transform 0.25s ease;
        }

        .action:hover .action-arrow {
          opacity: 1;
          transform: translate(0, 0);
        }

        .action.selected {
          background: #171714;
          color: #fff;
        }

        .action.selected .action-arrow {
          opacity: 1;
          transform: none;
        }

        .surprise {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 13px;
          padding: 5px 0;
          border: 0;
          background: transparent;
          color: inherit;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: 10px;
          letter-spacing: 0.04em;
          cursor: pointer;
          pointer-events: auto;
        }

        .surprise span {
          font-size: 14px;
          transition: transform 0.35s ease;
        }

        .surprise:hover span {
          transform: rotate(45deg);
        }

        .close-button {
          position: absolute;
          top: 25px;
          right: 30px;
          z-index: 30;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 0 8px 8px;
          border: 0;
          background: transparent;
          color: inherit;
          font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-size: 10px;
          letter-spacing: 0.1em;
          cursor: pointer;
        }

        .close-button span {
          font-size: 15px;
          transition: transform 0.25s ease;
        }

        .close-button:hover span {
          transform: rotate(90deg);
        }

        @keyframes cursor-blink {
          0%,
          48% {
            opacity: 1;
          }
          49%,
          100% {
            opacity: 0;
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.35;
          }
        }

        @keyframes reveal {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 900px) {
          .conversation {
            left: 5vw;
            width: 44vw;
          }

          .message {
            font-size: clamp(21px, 3vw, 28px);
          }
        }

        @media (max-width: 700px) {
          .butler-experience {
            min-height: 650px;
          }

          .conversation {
            top: auto;
            bottom: 40px;
            left: 24px;
            right: 24px;
            width: auto;
            transform: none;
          }

          .message-stage {
            min-height: 85px;
          }

          .message {
            max-width: 360px;
            min-height: 65px;
            font-size: 25px;
          }

          .ghost-message {
            top: -36px;
            width: 85%;
            font-size: 18px;
          }

          .ghost-message--0 {
            transform: translateY(-28px) scale(0.99);
          }

          .ghost-message--1 {
            transform: translateY(-48px) scale(0.98);
          }

          .ghost-message--2 {
            transform: translateY(-66px) scale(0.97);
          }

          .action-area {
            margin-top: 18px;
          }

          .actions {
            gap: 7px;
          }

          .action {
            min-height: 39px;
            padding: 0 14px;
            font-size: 12px;
            white-space: normal;
            text-align: left;
          }

          .intro-top,
          .intro-bottom {
            left: 20px;
            right: 20px;
            font-size: 9px;
          }

          .close-button {
            top: 19px;
            right: 20px;
          }

          .click-hint {
            bottom: 35px;
            font-size: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .message,
          .action,
          .action-arrow {
            transition-duration: 0.01ms;
          }

          .live-dot,
          .typewriter-cursor {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
