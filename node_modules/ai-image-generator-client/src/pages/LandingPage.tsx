import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useState, useEffect, useRef } from "react";

// ─── Animation helper ──────────────────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ─── Floating particle ────────────────────────────────────────────────────────
function Particle({ style }: { style: React.CSSProperties }) {
  return <div className="lp-particle" style={style} />;
}

// ─── Stat counter ─────────────────────────────────────────────────────────────
function StatCounter({ end, suffix, label }: { end: number; suffix: string; label: string }) {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView();
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end]);
  return (
    <div ref={ref} className="lp-stat">
      <span className="lp-stat-number">{count.toLocaleString()}{suffix}</span>
      <span className="lp-stat-label">{label}</span>
    </div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const features = [
  {
    icon: "⚡",
    title: "Lightning Fast",
    desc: "Generate high-resolution images in under 5 seconds using state-of-the-art diffusion models optimised for speed.",
  },
  {
    icon: "🎨",
    title: "Endless Styles",
    desc: "From photorealistic portraits to oil paintings, anime, surrealism, and beyond — every artistic style at your fingertips.",
  },
  {
    icon: "🔒",
    title: "Private & Secure",
    desc: "Your prompts and generated images are encrypted. We never train on your data or share it with third parties.",
  },
  {
    icon: "🖼️",
    title: "HD Resolution",
    desc: "Export images up to 2048×2048 px, ready for print, social media, product mockups, or digital art portfolios.",
  },
  {
    icon: "📚",
    title: "Personal Gallery",
    desc: "Every image you create is saved to your private gallery. Organise, favourite, and re-generate with one click.",
  },
  {
    icon: "🚀",
    title: "API Access",
    desc: "Integrate AI image generation directly into your own apps, workflows, or platforms with our developer-friendly REST API.",
  },
];

const steps = [
  { num: "01", title: "Describe Your Vision", desc: "Type any prompt — a scene, character, mood, or style. The more detail, the better the result." },
  { num: "02", title: "Choose Your Style", desc: "Pick from Realistic, Anime, Fantasy, Abstract, Cinematic, and more. Fine-tune aspect ratio and quality." },
  { num: "03", title: "Generate & Download", desc: "Hit Generate and watch your image come to life in seconds. Download in full HD or share instantly." },
];

const testimonials = [
  {
    name: "Sarah K.",
    role: "Graphic Designer",
    avatar: "SK",
    text: "This tool completely changed my creative workflow. I can prototype ideas in seconds instead of hours. The quality is absolutely stunning.",
    stars: 5,
  },
  {
    name: "James R.",
    role: "Indie Game Developer",
    avatar: "JR",
    text: "I use it for concept art, textures, and marketing assets. The variety of styles and the HD export are game-changers for a solo dev.",
    stars: 5,
  },
  {
    name: "Mia T.",
    role: "Content Creator",
    avatar: "MT",
    text: "My Instagram engagement tripled after I started using AI-generated thumbnails and backgrounds. Absolutely worth every penny.",
    stars: 5,
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    highlight: false,
    features: ["10 images / month", "512×512 resolution", "Standard styles", "Basic gallery", "Community support"],
    cta: "Get Started Free",
    link: "/signup",
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    highlight: true,
    badge: "Most Popular",
    features: ["500 images / month", "2048×2048 HD resolution", "All styles & models", "Private gallery", "Priority generation", "Priority support"],
    cta: "Start Pro Trial",
    link: "/signup",
  },
  {
    name: "Studio",
    price: "$39",
    period: "/month",
    highlight: false,
    features: ["Unlimited images", "2048×2048 HD resolution", "All styles & models", "Team gallery (5 seats)", "API access", "Dedicated support"],
    cta: "Get Studio",
    link: "/signup",
  },
];

const examplePrompts = [
  "A Futuristic City Skyline at Sunset, Neon Reflections in Rain Puddles, Cinematic",
  "Portrait Of an Astronaut On Mars, Golden Hour, Ultra Realistic",
  "Enchanted Forest With Glowing Mushrooms, Fairy Tale Art Style",
  "Abstract Geometric Mandala in Vibrant Purple and Gold",
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [activePrompt, setActivePrompt] = useState(0);
  const [typed, setTyped] = useState("");

  // Typewriter for rotating prompts
  useEffect(() => {
    const target = examplePrompts[activePrompt];
    let i = 0;
    setTyped("");
    const t = setInterval(() => {
      i++;
      setTyped(target.slice(0, i));
      if (i >= target.length) {
        clearInterval(t);
        setTimeout(() => setActivePrompt((p) => (p + 1) % examplePrompts.length), 2400);
      }
    }, 35);
    return () => clearInterval(t);
  }, [activePrompt]);

  // Section hooks
  const featuresSec = useInView();
  const stepsSec = useInView();
  const testimonialsSec = useInView();
  const pricingSec = useInView();
  const ctaSec = useInView();

  // Particles
  const particles = Array.from({ length: 18 }, (_, i) => ({
    width: `${Math.random() * 6 + 3}px`,
    height: `${Math.random() * 6 + 3}px`,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    animationDuration: `${Math.random() * 6 + 5}s`,
    animationDelay: `${Math.random() * 4}s`,
    opacity: Math.random() * 0.5 + 0.1,
  }));

  return (
    <>
      <style>{landingStyles}</style>

      {/* ── Navbar ── */}
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-logo">
            <span className="lp-logo-icon">✦</span>
            <span className="lp-logo-text">PixelMind <span className="lp-logo-ai">AI</span></span>
          </div>
          <div className="lp-nav-links">
            <a href="#features" className="lp-nav-link">Features</a>
            <a href="#how-it-works" className="lp-nav-link">How It Works</a>
            <a href="#pricing" className="lp-nav-link">Pricing</a>
          </div>
          <div className="lp-nav-cta">
            <Link to="/login"><button className="lp-btn-ghost">Log In</button></Link>
            <Link to="/signup"><button className="lp-btn-primary lp-btn-sm">Get Started Free</button></Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="lp-hero">
        {particles.map((p, i) => <Particle key={i} style={p} />)}

        <div className="lp-hero-badge">
          <span className="lp-badge-dot" />
          Powered by Next-Gen Diffusion Models
        </div>

        <h1 className="lp-hero-title">
          Transform Words Into
          <br />
          <span className="lp-gradient-text">Stunning Visuals</span>
          <br />
          in Seconds
        </h1>

        <p className="lp-hero-sub">
          The Ultimate AI image Generator — Zero Design Skills Needed.
          <br />
          
        </p>

        {/* Typewriter prompt box */}
        <div className="lp-prompt-box">
          <span className="lp-prompt-icon">💬</span>
          <span className="lp-prompt-text">
            {typed}<span className="lp-cursor">|</span>
          </span>
        </div>

        <div className="lp-hero-btns">
          <Link to="/signup">
            <button className="lp-btn-primary lp-btn-lg">
              ✦ Start Creating For Free
            </button>
          </Link>
          <Link to="/login">
            <button className="lp-btn-outline lp-btn-lg">
              Log in to Dashboard →
            </button>
          </Link>
        </div>

        <p className="lp-hero-note">No Credit Card Required · 10 Free images instantly</p>

        {/* Stats */}
        <div className="lp-stats">
          <StatCounter end={250000} suffix="+" label="Images Generated" />
          <div className="lp-stat-divider" />
          <StatCounter end={18000} suffix="+" label="Happy Creators" />
          <div className="lp-stat-divider" />
          <StatCounter end={99} suffix="%" label="Satisfaction Rate" />
          <div className="lp-stat-divider" />
          <StatCounter end={5} suffix="s" label="Avg. Generation Time" />
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="lp-section lp-section-alt">
        <div
          ref={featuresSec.ref}
          className={`lp-container lp-fade-up ${featuresSec.inView ? "lp-visible" : ""}`}
        >
          <div className="lp-section-header">
            <span className="lp-section-badge">Why Choose Us</span>
            <h2 className="lp-section-title">Everything You Need to Create</h2>
            <p className="lp-section-sub">
              Built for designers, developers, content creators, and visionaries —
              our platform packs professional power into a beautifully simple experience.
            </p>
          </div>

          <div className="lp-features-grid">
            {features.map((f) => (
              <div key={f.title} className="lp-feature-card">
                <div className="lp-feature-icon">{f.icon}</div>
                <h3 className="lp-feature-title">{f.title}</h3>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="lp-section">
        <div
          ref={stepsSec.ref}
          className={`lp-container lp-fade-up ${stepsSec.inView ? "lp-visible" : ""}`}
        >
          <div className="lp-section-header">
            <span className="lp-section-badge">Simple Process</span>
            <h2 className="lp-section-title">Ready in 3 Easy Steps</h2>
            <p className="lp-section-sub">
              No tutorials needed. Just describe, customise, and download — it's that simple.
            </p>
          </div>

          <div className="lp-steps">
            {steps.map((s, i) => (
              <div key={s.num} className="lp-step">
                <div className="lp-step-num">{s.num}</div>
                {i < steps.length - 1 && <div className="lp-step-line" />}
                <h3 className="lp-step-title">{s.title}</h3>
                <p className="lp-step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="lp-section lp-section-alt">
        <div
          ref={testimonialsSec.ref}
          className={`lp-container lp-fade-up ${testimonialsSec.inView ? "lp-visible" : ""}`}
        >
          <div className="lp-section-header">
            <span className="lp-section-badge">Testimonials</span>
            <h2 className="lp-section-title">Loved by Creators Worldwide</h2>
            <p className="lp-section-sub">
              Join thousands of creatives who've already supercharged their workflow with PixelMind AI.
            </p>
          </div>

          <div className="lp-testimonials">
            {testimonials.map((t) => (
              <div key={t.name} className="lp-testimonial-card">
                <div className="lp-stars">{"★".repeat(t.stars)}</div>
                <p className="lp-testimonial-text">"{t.text}"</p>
                <div className="lp-testimonial-author">
                  <div className="lp-avatar">{t.avatar}</div>
                  <div>
                    <div className="lp-author-name">{t.name}</div>
                    <div className="lp-author-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="lp-section">
        <div
          ref={pricingSec.ref}
          className={`lp-container lp-fade-up ${pricingSec.inView ? "lp-visible" : ""}`}
        >
          <div className="lp-section-header">
            <span className="lp-section-badge">Pricing</span>
            <h2 className="lp-section-title">Simple, Transparent Pricing</h2>
            <p className="lp-section-sub">
              Start for free, scale as you grow. No hidden fees. Cancel anytime.
            </p>
          </div>

          <div className="lp-pricing-grid">
            {plans.map((plan) => (
              <div key={plan.name} className={`lp-plan-card ${plan.highlight ? "lp-plan-highlight" : ""}`}>
                {plan.badge && <div className="lp-plan-badge">{plan.badge}</div>}
                <div className="lp-plan-name">{plan.name}</div>
                <div className="lp-plan-price">
                  {plan.price}<span className="lp-plan-period">{plan.period}</span>
                </div>
                <ul className="lp-plan-features">
                  {plan.features.map((f) => (
                    <li key={f} className="lp-plan-feature">
                      <span className="lp-check">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link to={plan.link}>
                  <button className={plan.highlight ? "lp-btn-primary lp-btn-full" : "lp-btn-outline lp-btn-full"}>
                    {plan.cta}
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="lp-cta-section">
        <div
          ref={ctaSec.ref}
          className={`lp-cta-inner lp-fade-up ${ctaSec.inView ? "lp-visible" : ""}`}
        >
          <h2 className="lp-cta-title">Your Imagination Has No Limits</h2>
          <p className="lp-cta-sub">
            Join 18,000+ creators already generating extraordinary images every day.
            <br />Get started in 30 seconds — no credit card needed.
          </p>
          <Link to="/signup">
            <button className="lp-btn-primary lp-btn-lg lp-btn-glow">
              ✦ Create Your First Image Free
            </button>
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-footer-brand">
            <span className="lp-logo-icon">✦</span>
            <span className="lp-logo-text">PixelMind <span className="lp-logo-ai">AI</span></span>
          </div>
          <p className="lp-footer-copy">© 2026 PixelMind AI · Built With Creativity in Mind.</p>
          <div className="lp-footer-links">
            <a href="#features" className="lp-footer-link">Features</a>
            <a href="#pricing" className="lp-footer-link">Pricing</a>
            <Link to="/login" className="lp-footer-link">Login</Link>
            <Link to="/signup" className="lp-footer-link">Sign Up</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const landingStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

  .lp-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    background: rgba(255,255,255,0.85);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(124,58,237,0.1);
    font-family: 'Inter', sans-serif;
  }
  .lp-nav-inner {
    max-width: 1200px; margin: 0 auto;
    padding: 0 24px;
    height: 64px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .lp-logo { display: flex; align-items: center; gap: 8px; }
  .lp-logo-icon { font-size: 22px; color: #7c3aed; }
  .lp-logo-text { font-size: 18px; font-weight: 800; color: #0f0f1a; letter-spacing: -0.5px; }
  .lp-logo-ai { color: #7c3aed; }
  .lp-nav-links { display: flex; gap: 32px; }
  .lp-nav-link { font-size: 14px; font-weight: 500; color: #4a4a6a; text-decoration: none; transition: color .2s; }
  .lp-nav-link:hover { color: #7c3aed; }
  .lp-nav-cta { display: flex; align-items: center; gap: 12px; }

  /* ─── Buttons ─── */
  .lp-btn-primary {
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    color: #fff; border: none; border-radius: 10px;
    font-family: 'Inter', sans-serif; font-weight: 600; cursor: pointer;
    transition: transform .2s, box-shadow .2s;
    text-decoration: none;
  }
  .lp-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(124,58,237,.35); }
  .lp-btn-outline {
    background: transparent; color: #7c3aed;
    border: 2px solid #7c3aed; border-radius: 10px;
    font-family: 'Inter', sans-serif; font-weight: 600; cursor: pointer;
    transition: all .2s; text-decoration: none;
  }
  .lp-btn-outline:hover { background: rgba(124,58,237,.07); transform: translateY(-2px); }
  .lp-btn-ghost {
    background: transparent; color: #4a4a6a; border: none;
    font-family: 'Inter', sans-serif; font-weight: 500; cursor: pointer;
    padding: 8px 16px; border-radius: 8px; transition: all .2s; text-decoration: none;
  }
  .lp-btn-ghost:hover { background: rgba(124,58,237,.07); color: #7c3aed; }
  .lp-btn-sm  { padding: 8px 18px; font-size: 13px; }
  .lp-btn-lg  { padding: 16px 36px; font-size: 16px; }
  .lp-btn-full { width: 100%; padding: 13px 0; font-size: 15px; }
  .lp-btn-glow { box-shadow: 0 0 32px rgba(124,58,237,.45); }
  .lp-btn-glow:hover { box-shadow: 0 0 48px rgba(124,58,237,.65); }

  /* ─── Hero ─── */
  .lp-hero {
    position: relative; overflow: hidden;
    min-height: 100vh; padding: 120px 24px 80px;
    display: flex; flex-direction: column; align-items: center; text-align: center;
    background: linear-gradient(160deg, #f8f5ff 0%, #eef2ff 50%, #faf7ff 100%);
    font-family: 'Inter', sans-serif;
  }
  .lp-hero::before {
    content: '';
    position: absolute; top: -120px; left: 50%; transform: translateX(-50%);
    width: 900px; height: 900px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,58,237,.12) 0%, transparent 70%);
    pointer-events: none;
  }
  .lp-particle {
    position: absolute; border-radius: 50%;
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    animation: lp-float linear infinite;
    pointer-events: none;
  }
  @keyframes lp-float {
    0%   { transform: translateY(0) rotate(0deg); opacity: .3; }
    50%  { transform: translateY(-30px) rotate(180deg); opacity: .6; }
    100% { transform: translateY(0) rotate(360deg); opacity: .3; }
  }
  .lp-hero-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(124,58,237,.1); border: 1px solid rgba(124,58,237,.25);
    color: #7c3aed; border-radius: 100px; padding: 6px 16px;
    font-size: 13px; font-weight: 600; margin-bottom: 32px; letter-spacing: .3px;
  }
  .lp-badge-dot { width: 7px; height: 7px; border-radius: 50%; background: #7c3aed; animation: lp-pulse 1.5s infinite; }
  @keyframes lp-pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.4);} }

  .lp-hero-title {
    font-size: clamp(2.6rem, 6vw, 5rem); font-weight: 900; line-height: 1.1;
    color: #0f0f1a; letter-spacing: -2px; margin-bottom: 24px;
  }
  .lp-gradient-text {
    background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #06b6d4 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .lp-hero-sub {
    font-size: 18px; color: #5a5a7a; line-height: 1.7; max-width: 560px;
    margin-bottom: 40px; font-weight: 400;
  }

  /* Typewriter box */
  .lp-prompt-box {
    display: inline-flex; align-items: center; gap: 10px;
    background: #fff; border: 1.5px solid rgba(124,58,237,.2);
    border-radius: 14px; padding: 14px 22px; margin-bottom: 36px;
    box-shadow: 0 4px 20px rgba(0,0,0,.06); max-width: 640px; width: 100%;
    text-align: left;
  }
  .lp-prompt-icon { font-size: 18px; flex-shrink: 0; }
  .lp-prompt-text { font-size: 15px; color: #4a4a6a; font-weight: 400; line-height: 1.5; min-height: 22px; }
  .lp-cursor { display: inline-block; color: #7c3aed; animation: lp-blink .7s infinite; margin-left: 1px; }
  @keyframes lp-blink { 0%,100%{opacity:1;} 50%{opacity:0;} }

  .lp-hero-btns { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; margin-bottom: 16px; }
  .lp-hero-note { font-size: 13px; color: #9090b0; font-weight: 400; margin-bottom: 64px; }

  /* Stats */
  .lp-stats {
    display: flex; align-items: center; gap: 0; flex-wrap: wrap; justify-content: center;
    background: #fff; border: 1px solid rgba(124,58,237,.12);
    border-radius: 20px; padding: 28px 40px;
    box-shadow: 0 8px 40px rgba(0,0,0,.06);
  }
  .lp-stat { text-align: center; padding: 0 32px; }
  .lp-stat-number { display: block; font-size: 28px; font-weight: 800; color: #7c3aed; letter-spacing: -1px; }
  .lp-stat-label { font-size: 13px; color: #6b6b8a; font-weight: 500; margin-top: 4px; display: block; }
  .lp-stat-divider { width: 1px; height: 48px; background: rgba(124,58,237,.15); }

  /* ─── Sections ─── */
  .lp-section { padding: 96px 24px; font-family: 'Inter', sans-serif; background: #fff; }
  .lp-section-alt { background: linear-gradient(160deg, #f8f5ff 0%, #eef2ff 100%); }
  .lp-container { max-width: 1200px; margin: 0 auto; }

  .lp-fade-up { opacity: 0; transform: translateY(40px); transition: opacity .7s ease, transform .7s ease; }
  .lp-visible  { opacity: 1; transform: translateY(0); }

  .lp-section-header { text-align: center; margin-bottom: 64px; }
  .lp-section-badge {
    display: inline-block; background: rgba(124,58,237,.1);
    color: #7c3aed; font-size: 12px; font-weight: 700; letter-spacing: 1.5px;
    text-transform: uppercase; padding: 5px 14px; border-radius: 100px;
    margin-bottom: 16px;
  }
  .lp-section-title {
    font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800;
    color: #0f0f1a; letter-spacing: -1px; margin-bottom: 16px;
  }
  .lp-section-sub { font-size: 17px; color: #6b6b8a; max-width: 520px; margin: 0 auto; line-height: 1.7; }

  /* ─── Features ─── */
  .lp-features-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;
  }
  .lp-feature-card {
    background: #fff; border: 1px solid rgba(124,58,237,.1);
    border-radius: 20px; padding: 32px;
    transition: transform .25s, box-shadow .25s;
    box-shadow: 0 4px 16px rgba(0,0,0,.04);
  }
  .lp-feature-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(124,58,237,.15); }
  .lp-feature-icon { font-size: 36px; margin-bottom: 16px; }
  .lp-feature-title { font-size: 18px; font-weight: 700; color: #0f0f1a; margin-bottom: 10px; }
  .lp-feature-desc { font-size: 15px; color: #6b6b8a; line-height: 1.65; }

  /* ─── Steps ─── */
  .lp-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 40px; position: relative; }
  .lp-step { text-align: center; position: relative; }
  .lp-step-num {
    display: inline-flex; align-items: center; justify-content: center;
    width: 64px; height: 64px; border-radius: 50%;
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    color: #fff; font-size: 20px; font-weight: 800;
    margin-bottom: 20px; box-shadow: 0 8px 24px rgba(124,58,237,.35);
  }
  .lp-step-line {
    position: absolute; top: 32px; left: calc(50% + 40px); right: calc(-50% + 40px);
    height: 2px; background: linear-gradient(90deg, #7c3aed44, #4f46e544);
  }
  .lp-step-title { font-size: 18px; font-weight: 700; color: #0f0f1a; margin-bottom: 10px; }
  .lp-step-desc { font-size: 15px; color: #6b6b8a; line-height: 1.65; }

  /* ─── Testimonials ─── */
  .lp-testimonials { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
  .lp-testimonial-card {
    background: #fff; border: 1px solid rgba(124,58,237,.1);
    border-radius: 20px; padding: 32px;
    box-shadow: 0 4px 16px rgba(0,0,0,.04);
    transition: transform .25s, box-shadow .25s;
  }
  .lp-testimonial-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(124,58,237,.12); }
  .lp-stars { color: #f59e0b; font-size: 18px; margin-bottom: 16px; letter-spacing: 2px; }
  .lp-testimonial-text { font-size: 15px; color: #3a3a5a; line-height: 1.7; margin-bottom: 24px; font-style: italic; }
  .lp-testimonial-author { display: flex; align-items: center; gap: 12px; }
  .lp-avatar {
    width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    color: #fff; font-size: 13px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }
  .lp-author-name { font-size: 14px; font-weight: 700; color: #0f0f1a; }
  .lp-author-role { font-size: 13px; color: #9090b0; margin-top: 2px; }

  /* ─── Pricing ─── */
  .lp-pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; align-items: start; }
  .lp-plan-card {
    background: #fff; border: 1.5px solid rgba(124,58,237,.12);
    border-radius: 24px; padding: 36px 32px;
    position: relative; transition: transform .25s, box-shadow .25s;
    box-shadow: 0 4px 16px rgba(0,0,0,.04);
  }
  .lp-plan-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(0,0,0,.1); }
  .lp-plan-highlight {
    background: linear-gradient(160deg, #7c3aed, #4f46e5);
    border-color: transparent;
    box-shadow: 0 16px 48px rgba(124,58,237,.35);
  }
  .lp-plan-highlight .lp-plan-name,
  .lp-plan-highlight .lp-plan-price,
  .lp-plan-highlight .lp-plan-period,
  .lp-plan-highlight .lp-plan-feature,
  .lp-plan-highlight .lp-check { color: #fff !important; }
  .lp-plan-badge {
    position: absolute; top: -14px; left: 50%; transform: translateX(-50%);
    background: #f59e0b; color: #fff; font-size: 12px; font-weight: 700;
    padding: 4px 16px; border-radius: 100px; letter-spacing: .5px;
  }
  .lp-plan-name { font-size: 14px; font-weight: 700; color: #9090b0; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
  .lp-plan-price { font-size: 48px; font-weight: 900; color: #0f0f1a; letter-spacing: -2px; }
  .lp-plan-period { font-size: 16px; font-weight: 500; color: #9090b0; }
  .lp-plan-features { list-style: none; padding: 0; margin: 24px 0 28px; display: flex; flex-direction: column; gap: 12px; }
  .lp-plan-feature { font-size: 15px; color: #4a4a6a; display: flex; align-items: center; gap: 10px; }
  .lp-check { color: #7c3aed; font-weight: 700; }
  .lp-plan-highlight .lp-btn-primary { background: rgba(255,255,255,.2); border: 2px solid rgba(255,255,255,.6); }
  .lp-plan-highlight .lp-btn-primary:hover { background: rgba(255,255,255,.3); }

  /* ─── CTA Section ─── */
  .lp-cta-section {
    background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #06b6d4 100%);
    padding: 100px 24px; text-align: center;
    font-family: 'Inter', sans-serif;
  }
  .lp-cta-inner { max-width: 680px; margin: 0 auto; }
  .lp-cta-title { font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; color: #fff; letter-spacing: -1.5px; margin-bottom: 20px; }
  .lp-cta-sub { font-size: 18px; color: rgba(255,255,255,.8); line-height: 1.7; margin-bottom: 40px; }
  .lp-cta-section .lp-btn-primary {
    background: #fff; color: #7c3aed;
    box-shadow: 0 8px 32px rgba(0,0,0,.2);
  }
  .lp-cta-section .lp-btn-primary:hover { box-shadow: 0 12px 40px rgba(0,0,0,.3); background: #f0ebff; }

  /* ─── Footer ─── */
  .lp-footer { background: #0f0f1a; padding: 40px 24px; font-family: 'Inter', sans-serif; }
  .lp-footer-inner {
    max-width: 1200px; margin: 0 auto;
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;
  }
  .lp-footer-brand { display: flex; align-items: center; gap: 8px; }
  .lp-footer .lp-logo-text { color: #fff; }
  .lp-footer-copy { font-size: 13px; color: #6b6b8a; }
  .lp-footer-links { display: flex; gap: 24px; }
  .lp-footer-link { font-size: 13px; color: #6b6b8a; text-decoration: none; transition: color .2s; }
  .lp-footer-link:hover { color: #a78bfa; }

  /* ─── Responsive ─── */
  @media (max-width: 768px) {
    .lp-nav-links { display: none; }
    .lp-stats { gap: 0; padding: 20px 16px; }
    .lp-stat { padding: 0 16px; }
    .lp-stat-divider { display: none; }
    .lp-step-line { display: none; }
    .lp-footer-inner { flex-direction: column; text-align: center; }
  }
`;
