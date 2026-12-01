
"use client";
import Image from "next/image";
import ButlerLoader from "@/components/ButlerLoader";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import ButlerExperience from "@/components/ButlerExperience";

const Butler3D = dynamic(
  () => import("@/components/Butler3d"),
  { ssr: false }
);

export default function Home() {
  useEffect(() => {
    // Scroll reveal animation
    const elements = document.querySelectorAll<HTMLElement>(
      ".step, .card, .workflow"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.style.opacity = "1";
            element.style.transform = "translateY(0)";
            observer.unobserve(element);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((element) => {
      element.style.opacity = "0";
      element.style.transform = "translateY(50px)";
      element.style.transition =
        "opacity .8s ease, transform .8s ease";

      observer.observe(element);
    });

    // Locomotive-style letter scramble / jumble hover effect
    const targets = document.querySelectorAll<HTMLElement>(
      "[data-scramble]"
    );

    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";

    const cleanups: (() => void)[] = [];

    targets.forEach((element) => {
      const originalText = element.textContent ?? "";
      let interval: ReturnType<typeof setInterval> | undefined;
      let animationId = 0;

      const scramble = () => {
        if (
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }

        if (interval) clearInterval(interval);

        const currentAnimation = ++animationId;
        let progress = 0;

        interval = setInterval(() => {
          if (currentAnimation !== animationId) return;

          progress += 0.4;

          element.textContent = Array.from(originalText)
            .map((character, index) => {
              if (character === " " || index < progress) {
                return character;
              }

              return characters[
                Math.floor(Math.random() * characters.length)
              ];
            })
            .join("");

          if (progress >= originalText.length) {
            if (interval) clearInterval(interval);

            interval = undefined;
            element.textContent = originalText;
          }
        }, 25);
      };

      const restore = () => {
        animationId++;

        if (interval) clearInterval(interval);

        interval = undefined;
        element.textContent = originalText;
      };

      element.addEventListener("mouseenter", scramble);
      element.addEventListener("focus", scramble);
      element.addEventListener("mouseleave", restore);
      element.addEventListener("blur", restore);

      cleanups.push(() => {
        restore();

        element.removeEventListener("mouseenter", scramble);
        element.removeEventListener("focus", scramble);
        element.removeEventListener("mouseleave", restore);
        element.removeEventListener("blur", restore);
      });
    });

    return () => {
      observer.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&display=swap");

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          font-family: Arial, Helvetica, sans-serif;
          background: #f2f1ed;
          color: #111;
          overflow-x: hidden;
        }

.demo-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  padding: 0;
  margin: 0;
  overflow: hidden;
  background: #e7e6e1;
}

.demo-modal {
  position: fixed;
  inset: 0;
  display: block;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-width: none;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #e7e6e1;
}

.demo-model {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #e7e6e1;
}

.demo-model > div {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  min-height: 0 !important;
}

.demo-model canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

/* Keep the text and close button above the model */
.demo-copy {
  position: absolute;
  left: 5vw;
  bottom: 8vh;
  z-index: 5;
  max-width: 400px;
  padding: 24px;
  background: rgba(242, 241, 237, 0.88);
  backdrop-filter: blur(12px);
}

.demo-close {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 20;
}
        /* =========================================================
           TYPE SYSTEM
           ========================================================= */

        .display-type,
        .logo,
        .hero-title,
        .statement h2,
        .step h3,
        .simulation h2,
        .product-title,
        .card h3,
        .final h2 {
          font-family:
            "Helvetica Neue",
            Helvetica,
            Arial,
            sans-serif;
          font-weight: 300;
          letter-spacing: -0.06em;
        }

        .serif {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.035em;
        }

        /* =========================================================
           NAV
           ========================================================= */

        nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          padding: 24px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 100;
          mix-blend-mode: difference;
          color: white;
        }

        .logo {
          font-size: 28px;
          letter-spacing: -0.07em;
        }
 .logo-group {
  display: flex;
  align-items: center;
  gap: 14px;
  position: relative;
  z-index: 10;
  isolation: isolate;
}

.brand-logo {
  display: block;
  width: 34px;
  height: 34px;
  object-fit: contain;
  opacity: 1;
  visibility: visible;
  filter: none;
  mix-blend-mode: normal;
  position: relative;
  z-index: 10;
  transform: none;
  animation: none;
}
        .nav-right {
          display: flex;
          gap: 30px;
          align-items: center;
          font-size: 14px;
        }

        .nav-right a {
          color: inherit;
          text-decoration: none;
        }

        .demo {
          border: 1px solid currentColor;
          border-radius: 50px;
          padding: 11px 18px;
        }

        /* =========================================================
           HERO
           ========================================================= */

        .hero {
          min-height: 100vh;
          padding: 140px 30px 50px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .eyebrow {
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .hero-title {
          font-size: clamp(70px, 12vw, 190px);
          line-height: 0.78;
          letter-spacing: -0.075em;
          max-width: 1300px;
        }

        .hero-title > span {
          display: block;
        }

        .hero-title .accent {
          color: #ff4d00;
        }

        /*
         * Serif accent in the hero.
         * This creates the editorial contrast without changing
         * the entire headline.
         */

        .hero-title .hero-serif {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.055em;
          position: relative;
          top: -0.02em;
        }

        .hero-bottom {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 40px;
        }

        .hero-description {
          max-width: 430px;
          font-size: 21px;
          line-height: 1.15;
          letter-spacing: -0.5px;
        }

        .scroll {
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        /* =========================================================
           STATEMENT
           ========================================================= */

        .statement {
          min-height: 100vh;
          padding: 150px 30px;
          background: #111;
          color: #f2f1ed;
          display: flex;
          align-items: center;
        }

        .statement h2 {
          font-size: clamp(55px, 9vw, 145px);
          line-height: 0.82;
          letter-spacing: -0.07em;
          max-width: 1250px;
        }

        .statement h2 span {
          color: #777;
        }

        .statement .serif-line {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.045em;
          color: #f2f1ed;
        }

        /* =========================================================
           HOW IT WORKS
           ========================================================= */

        .how {
          padding: 150px 30px;
        }

        .section-label {
          text-transform: uppercase;
          font-size: 12px;
          letter-spacing: 1px;
          margin-bottom: 100px;
        }

        .steps {
          border-top: 1px solid #aaa;
        }

        .step {
          min-height: 300px;
          border-bottom: 1px solid #aaa;
          display: grid;
          grid-template-columns: 120px 1fr 1fr;
          align-items: center;
          gap: 30px;
          transition:
            background 0.4s,
            color 0.4s;
          padding: 30px 0;
        }

        .step:hover {
          background: #111;
          color: #f2f1ed;
          padding-left: 30px;
          padding-right: 30px;
        }

        .step-number {
          font-size: 15px;
        }

        .step h3 {
          font-size: clamp(40px, 6vw, 90px);
          letter-spacing: -0.07em;
          line-height: 0.85;
        }

        .step p {
          max-width: 430px;
          font-size: 19px;
          line-height: 1.2;
        }

        /* =========================================================
           SIMULATION
           ========================================================= */

        .simulation {
          min-height: 100vh;
          background: #ff4d00;
          color: #111;
          padding: 150px 30px;
        }

        .simulation h2 {
          font-size: clamp(60px, 10vw, 150px);
          letter-spacing: -0.075em;
          line-height: 0.78;
          max-width: 1100px;
          margin-bottom: 100px;
        }

        .simulation h2 .serif-line {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.045em;
        }

        .workflow {
          background: #111;
          color: white;
          padding: 40px;
          max-width: 1000px;
          margin-left: auto;
        }

        .workflow-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid #555;
          padding-bottom: 20px;
          margin-bottom: 30px;
          font-size: 13px;
          text-transform: uppercase;
        }

        .action {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #333;
          padding: 22px 0;
          font-size: 20px;
        }

        .action span {
          color: #777;
          font-size: 13px;
        }

        .action.done {
          color: #ff4d00;
        }

        /* =========================================================
           PRODUCT
           ========================================================= */

        .product {
          min-height: 100vh;
          padding: 150px 30px;
          background: #e4e1da;
        }

        .product-title {
          font-size: clamp(60px, 10vw, 150px);
          line-height: 0.78;
          letter-spacing: -0.075em;
          max-width: 1200px;
          margin-bottom: 120px;
        }

        .product-title .serif-line {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.045em;
        }

        .product-title .orange {
          color: #ff4d00;
        }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .card {
          min-height: 350px;
          padding: 30px;
          background: #111;
          color: white;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: transform 0.4s;
        }

        .card:hover {
          transform: translateY(-15px);
        }

        .card:nth-child(2) {
          background: #ff4d00;
          color: #111;
        }

        .card h3 {
          font-size: 45px;
          letter-spacing: -0.07em;
        }

        .card p {
          max-width: 280px;
          font-size: 16px;
          line-height: 1.2;
        }

        /* =========================================================
           FINAL STATEMENT
           ========================================================= */

        .final {
          min-height: 100vh;
          background: #111;
          color: #f2f1ed;
          padding: 150px 30px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .final h2 {
          font-size: clamp(70px, 12vw, 180px);
          line-height: 0.76;
          letter-spacing: -0.08em;
          max-width: 1400px;
        }

        .final h2 span {
          color: #ff4d00;
        }

        .final h2 .serif-line {
          font-family:
            "Cormorant Garamond",
            Georgia,
            "Times New Roman",
            serif;
          font-weight: 400;
          font-style: italic;
          letter-spacing: -0.05em;
          color: #f2f1ed;
        }

        .final h2 .orange-serif {
          color: #ff4d00;
        }

        .cta {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 190px;
          height: 190px;
          border-radius: 50%;
          background: #ff4d00;
          color: #111;
          text-decoration: none;
          font-weight: 700;
          text-transform: uppercase;
          transition:
            transform 0.4s,
            border-radius 0.4s;
        }

        .cta:hover {
          transform: scale(1.15) rotate(8deg);
        }

        footer {
          padding-top: 100px;
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          text-transform: uppercase;
        }

        /* =========================================================
           SCRAMBLE TARGETS
           ========================================================= */

        [data-scramble] {
          display: inline-block;
        }

        /* =========================================================
           LOADER
           ========================================================= */

        /*
         * The actual loader lives in:
         *
         * components/ButlerLoader.tsx
         *
         * It is mounted below the global styles so it sits above
         * the entire page while loading.
         */

        /* =========================================================
           MOBILE
           ========================================================= */

        @media (max-width: 700px) {
          nav {
            padding: 20px;
          }

          .nav-right a:not(.demo) {
            display: none;
          }

          .hero,
          .statement,
          .how,
          .simulation,
          .product,
          .final {
            padding-left: 20px;
            padding-right: 20px;
          }

          .hero-title {
            letter-spacing: -0.065em;
          }

          .hero-title .hero-serif {
            letter-spacing: -0.045em;
          }

          .hero-bottom {
            flex-direction: column;
            align-items: flex-start;
          }

          .statement h2 {
            letter-spacing: -0.065em;
          }

          .step {
            grid-template-columns: 45px 1fr;
          }

          .step p {
            grid-column: 2;
          }

          .product-grid {
            grid-template-columns: 1fr;
          }

          .workflow {
            padding: 20px;
          }

          .simulation h2 {
            letter-spacing: -0.065em;
          }

          .product-title {
            letter-spacing: -0.065em;
          }

          .final h2 {
            letter-spacing: -0.065em;
          }

          .cta {
            width: 140px;
            height: 140px;
          }

          footer {
            gap: 20px;
            flex-wrap: wrap;
          }
        }

        /* =========================================================
   BUTLER 3D SHOWCASE SECTION
   ========================================================= */

.butler-showcase {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 650px;
  overflow: hidden;
  background: #e7e6e1;
  color: #111;
}

.showcase-label {
  position: absolute;
  top: 40px;
  left: 5vw;
  z-index: 5;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.showcase-model {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.showcase-model > div {
  width: 100% !important;
  height: 100% !important;
  min-height: 0 !important;
}

.showcase-model canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.showcase-bottom {
  position: absolute;
  right: 5vw;
  bottom: 38px;
  left: 5vw;
  z-index: 5;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  pointer-events: none;
}

.showcase-bottom p {
  margin: 0;
  font-size: clamp(24px, 3vw, 42px);
  letter-spacing: -0.05em;
}

.showcase-bottom span {
  font-size: 10px;
  letter-spacing: 0.1em;
}

@media (max-width: 700px) {
  .butler-showcase {
    height: 85vh;
    min-height: 580px;
  }

  .showcase-label {
    top: 24px;
    left: 24px;
  }

  .showcase-bottom {
    right: 24px;
    bottom: 24px;
    left: 24px;
    gap: 16px;
  }

  .showcase-bottom p {
    max-width: 220px;
  }
}
      `}</style>

      {/* LOADER */}
      <ButlerLoader />

      {/* =========================================================
          NAV
          ========================================================= */}

<nav>
<div className="logo-group">
  <div className="logo">butler®</div>

  <img
    src="/images/logo.png"
    alt="Butler logo"
    className="brand-logo"
  />
</div>

  <div className="nav-right">
    <a href="#how">
      <span data-scramble>How it works</span>
    </a>

    <a href="#product">
      <span data-scramble>Product</span>
    </a>

    <a className="demo" href="#contact">
      <span data-scramble>Request demo</span>
    </a>
  </div>
</nav>

      {/* =========================================================
          HERO
          ========================================================= */}

      <section className="hero">
        <div className="eyebrow">
          An AI that learns how you work
        </div>

        <h1 className="hero-title">
          <span>SHOW IT.</span>

          <span>
            <span className="accent">IT</span>{" "}
            <span className="hero-serif">LEARNS.</span>
          </span>

          <span>IT WORKS.</span>
        </h1>

        <div className="hero-bottom">
          <p className="hero-description">
            Butler watches how your team works,
            learns the repetitive workflows,
            and eventually does them for you.
          </p>

          <div className="scroll">
            ↓ Scroll to teach Butler
          </div>
        </div>
      </section>
      {/* =========================================================
    BUTLER 3D SECTION
    ========================================================= */}
<section className="butler-showcase">
  <ButlerExperience />
</section>

      {/* =========================================================
          STATEMENT
          ========================================================= */}

      <section className="statement">
        <h2>
          YOUR EMPLOYEES
          <br />

          <span className="serif-line">
            SHOULDN&apos;T HAVE TO
          </span>

          <br />

          <span>DO THE SAME THING</span>

          <br />

          EVERY DAY.
        </h2>
      </section>

      {/* =========================================================
          HOW IT WORKS
          ========================================================= */}

      <section className="how" id="how">
        <div className="section-label">
          01 — How Butler learns
        </div>

        <div className="steps">
          <div className="step">
            <div className="step-number">01</div>

            <h3>
              <span data-scramble>WATCH</span>
            </h3>

            <p>
              Butler observes how an employee
              actually performs their work across
              the applications they already use.
            </p>
          </div>

          <div className="step">
            <div className="step-number">02</div>

            <h3>
              <span data-scramble>LEARN</span>
            </h3>

            <p>
              It identifies repeated actions,
              decisions, sequences and outcomes.
              No workflow builder required.
            </p>
          </div>

          <div className="step">
            <div className="step-number">03</div>

            <h3>
              <span data-scramble>REPEAT</span>
            </h3>

            <p>
              Butler recreates the workflow
              and asks the employee to verify
              that it understood correctly.
            </p>
          </div>

          <div className="step">
            <div className="step-number">04</div>

            <h3>
              <span data-scramble>WORK</span>
            </h3>

            <p>
              Once approved, Butler handles
              the repetitive work automatically.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          SIMULATION
          ========================================================= */}

      <section className="simulation">
        <h2>
          HE DOESN&apos;T
          <br />

          NEED A
          <br />

          <span className="serif-line">
            WORKFLOW
          </span>

          <br />

          BUILDER.
        </h2>

        <div className="workflow">
          <div className="workflow-header">
            <span>Butler learning session</span>
            <span>Recruiting / HR</span>
          </div>

          <div className="action done">
            <span>01</span>
            Open LinkedIn
            <span>✓ learned</span>
          </div>

          <div className="action done">
            <span>02</span>
            Search candidates
            <span>✓ learned</span>
          </div>

          <div className="action done">
            <span>03</span>
            Review profile
            <span>✓ learned</span>
          </div>

          <div className="action done">
            <span>04</span>
            Add candidate to ATS
            <span>✓ learned</span>
          </div>

          <div className="action done">
            <span>05</span>
            Send candidate email
            <span>✓ learned</span>
          </div>

          <div className="action">
            <span>06</span>
            Schedule interview
            <span>learning...</span>
          </div>
        </div>
      </section>

      {/* =========================================================
          PRODUCT
          ========================================================= */}

      <section className="product" id="product">
        <div className="section-label">
          02 — What Butler becomes
        </div>

        <h2 className="product-title">
          ONE MONTH
          <br />

          <span className="serif-line">
            OF WATCHING.
          </span>

          <br />

          YEARS OF
          <br />

          <span className="orange">WORK.</span>
        </h2>

        <div className="product-grid">
          <div className="card">
            <div>
              <small>01</small>
            </div>

            <h3>
              <span data-scramble>MEMORY</span>
            </h3>

            <p>
              Butler remembers how your team
              actually gets things done.
            </p>
          </div>

          <div className="card">
            <div>
              <small>02</small>
            </div>

            <h3>
              <span data-scramble>AUTOMATION</span>
            </h3>

            <p>
              Repetitive workflows become
              autonomous tasks.
            </p>
          </div>

          <div className="card">
            <div>
              <small>03</small>
            </div>

            <h3>
              <span data-scramble>CONTROL</span>
            </h3>

            <p>
              Employees decide what Butler
              can automate and when.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          FINAL
          ========================================================= */}

      <section className="final" id="contact">
        <div>
          <div className="section-label">
            03 — The future of work
          </div>

          <h2>
            LET PEOPLE
            <br />

            <span className="serif-line">
              THINK.
            </span>

            <br />

            LET BUTLER
            <br />

            <span className="orange-serif serif-line">
              DO.
            </span>
          </h2>
        </div>

        <div>
          <a
            href="mailto:hello@butler.ai"
            className="cta"
          >
            Teach
            <br />
            Butler →
          </a>
        </div>

        <footer>
          <span>Butler® 2026</span>
          <span>AI workforce</span>
          <span>hello@butler.ai</span>
        </footer>
      </section>
    </>
  );
}
