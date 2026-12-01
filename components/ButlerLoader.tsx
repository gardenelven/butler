
"use client";

import { useEffect, useState } from "react";

const characters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&";

export default function ButlerLoader() {
  const [visible, setVisible] = useState(true);
  const [screenExit, setScreenExit] = useState(false);
  const [word, setWord] = useState("butler");
  const [scrambling, setScrambling] = useState(false);

  useEffect(() => {
    let scrambleInterval: number | undefined;
    let screenExitTimer: number | undefined;

    // Start scrambling after the word has appeared.
    const scrambleTimer = window.setTimeout(() => {
      setScrambling(true);

      let ticks = 0;
      const totalTicks = 12;

      scrambleInterval = window.setInterval(() => {
        ticks++;

        if (ticks >= totalTicks) {
          setWord("");
          window.clearInterval(scrambleInterval);

          screenExitTimer = window.setTimeout(() => {
            setScreenExit(true);
          }, 100);

          return;
        }

        // Randomize every letter; none resolve back to "butler".
        const randomWord = Array.from({ length: 6 }, () => {
          return characters[
            Math.floor(Math.random() * characters.length)
          ];
        }).join("");

        setWord(randomWord);
      }, 45);
    }, 1500);

    // Remove the overlay after the fade-out.
    const removeTimer = window.setTimeout(() => {
      setVisible(false);
    }, 2500);

    return () => {
      window.clearTimeout(scrambleTimer);
      window.clearTimeout(removeTimer);

      if (screenExitTimer !== undefined) {
        window.clearTimeout(screenExitTimer);
      }

      if (scrambleInterval !== undefined) {
        window.clearInterval(scrambleInterval);
      }
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      <div
        className={`butler-intro ${
          screenExit ? "butler-intro-exit" : ""
        }`}
        role="status"
        aria-label="Butler"
      >
        <div className="butler-intro-brand">
          <img
            src="/images/logo.png"
            alt=""
            className="butler-intro-logo"
            draggable={false}
          />

          <div
            className={`butler-intro-word ${
              scrambling ? "is-scrambling" : ""
            }`}
          >
            {word}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .butler-intro {
          position: fixed;
          inset: 0;
          z-index: 999999;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
          color: #fff;
          opacity: 1;
          transition: opacity 0.7s ease;
        }

        .butler-intro.butler-intro-exit {
          opacity: 0;
          pointer-events: none;
        }

        .butler-intro-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .butler-intro-logo {
          display: block;
          flex-shrink: 0;
          width: 38px;
          height: 38px;
          object-fit: contain;
          filter: brightness(0) invert(1);
          opacity: 1;
          visibility: visible;
          user-select: none;
        }

        .butler-intro-word {
          color: #fff;
          font-family:
            "Helvetica Neue",
            Helvetica,
            Arial,
            sans-serif;
          font-size: clamp(24px, 3vw, 42px);
          font-weight: 300;
          letter-spacing: -0.06em;
          line-height: 1;
          white-space: nowrap;
          opacity: 0;
          transform: translateY(8px);
          animation: butler-text-fade-in 0.8s ease forwards;
        }

        .butler-intro-word.is-scrambling {
          letter-spacing: -0.04em;
          animation: none;
          opacity: 1;
          transform: translateY(0);
        }

        @keyframes butler-text-fade-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .butler-intro,
          .butler-intro-word {
            transition: none;
            animation: none;
          }

          .butler-intro-word {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>
    </>
  );
}
