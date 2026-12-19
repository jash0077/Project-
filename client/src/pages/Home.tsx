import { useMemo, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Boxes, BriefcaseBusiness, Check,
  ChevronDown, Clock3, Code2, GraduationCap, HeartPulse, PackageCheck,
  Search, ShieldCheck, Sparkles, Stethoscope, Truck, UsersRound, X,
} from "lucide-react";

type ProjectIdea = {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  purpose: string;
  features: string[];
  stack: string[];
  difficulty: "Beginner friendly" | "Moderate";
  time: string;
  icon: typeof Truck;
  color: string;
  tag?: string;
};

const ideas: ProjectIdea[] = [
  {
    id: "courier",
    number: "01",
    title: "Courier & Parcel Operations Platform",
    category: "LOGISTICS",
    summary: "A fresh operations tool for booking, dispatching, and tracking parcels from pickup to delivery.",
    purpose: "Give a small courier team one reliable place to manage parcel records, assignment, delivery progress, and customer enquiries. This is a new project concept—not a reuse of an internship project.",
    features: ["Customer booking and tracking reference", "Staff parcel intake and status updates", "Admin management of users, routes, and service areas", "Search by tracking ID, date, or delivery status"],
    stack: ["React", "Node.js / Express", "PostgreSQL"],
    difficulty: "Moderate",
    time: "8–10 weeks",
    icon: Truck,
    color: "mint",
    tag: "Inspired by your experience",
  },
  {
    id: "clinic",
    number: "02",
    title: "Clinic Appointment & Queue Manager",
    category: "HEALTHCARE",
    summary: "Help a small clinic coordinate appointments, doctor availability, and the daily patient queue.",
    purpose: "Reduce manual scheduling and give patients and clinic staff clear visibility into appointments and visit status.",
    features: ["Patient registration and appointment requests", "Doctor schedules and appointment approvals", "Daily queue and visit status dashboard", "Admin management of doctors and clinic hours"],
    stack: ["React", "Express", "MySQL"],
    difficulty: "Moderate",
    time: "8–10 weeks",
    icon: Stethoscope,
    color: "blue",
  },
  {
    id: "campus",
    number: "03",
    title: "Campus Asset & Maintenance Desk",
    category: "EDUCATION",
    summary: "Track shared equipment and let staff report and follow up on maintenance issues.",
    purpose: "Replace scattered spreadsheets and verbal requests with a searchable asset register and accountable repair workflow.",
    features: ["Asset register with category and location", "Issue reporting with priority and status", "Technician assignment and resolution notes", "Admin filters for overdue and open work"],
    stack: ["React", "Django REST", "PostgreSQL"],
    difficulty: "Beginner friendly",
    time: "6–8 weeks",
    icon: GraduationCap,
    color: "amber",
  },
  {
    id: "pantry",
    number: "04",
    title: "Community Pantry Inventory Hub",
    category: "COMMUNITY",
    summary: "Make donation intake, stock levels, and distribution records easier for a local food pantry.",
    purpose: "Help volunteers see what is available, record incoming donations, and keep a transparent history of distributions.",
    features: ["Inventory items and expiry-date tracking", "Donation intake and distribution records", "Low-stock alerts and category filters", "Volunteer and admin roles with activity history"],
    stack: ["Vue", "Laravel", "MySQL"],
    difficulty: "Beginner friendly",
    time: "6–8 weeks",
    icon: HeartPulse,
    color: "coral",
  },
  {
    id: "freelance",
    number: "05",
    title: "Freelance Work & Client Portal",
    category: "PRODUCTIVITY",
    summary: "Keep client details, project milestones, task updates, and invoice records together.",
    purpose: "Give independent professionals a simple way to track work from client enquiry through delivery and payment follow-up.",
    features: ["Client and project CRUD with status filters", "Milestone and task progress tracking", "Invoice records and due-date reminders", "Separate client and administrator views"],
    stack: ["React", "FastAPI", "PostgreSQL"],
    difficulty: "Moderate",
    time: "8–10 weeks",
    icon: BriefcaseBusiness,
    color: "violet",
  },
];

function IdeaCard({ idea, selected, onSelect, onDetails }: {
  idea: ProjectIdea;
  selected: boolean;
  onSelect: (id: string) => void;
  onDetails: (idea: ProjectIdea) => void;
}) {
  const Icon = idea.icon;
  return (
    <article className={`idea-card ${selected ? "is-selected" : ""}`}>
      <div className="card-topline">
        <span className="idea-number">{idea.number}</span>
        {idea.tag && <span className="personal-tag"><Sparkles size={12} /> {idea.tag}</span>}
        <button className={`select-indicator ${selected ? "checked" : ""}`} onClick={() => onSelect(idea.id)} aria-label={selected ? `Deselect ${idea.title}` : `Select ${idea.title}`}>
          {selected && <Check size={15} />}
        </button>
      </div>
      <div className={`idea-icon ${idea.color}`}><Icon size={22} strokeWidth={1.8} /></div>
      <div className="category-label">{idea.category}</div>
      <h3>{idea.title}</h3>
      <p className="idea-summary">{idea.summary}</p>
      <div className="card-meta">
        <span className="difficulty"><span className={`difficulty-dot ${idea.difficulty === "Moderate" ? "moderate" : "easy"}`} />{idea.difficulty}</span>
        <span className="time"><Clock3 size={14} />{idea.time}</span>
      </div>
      <div className="stack-list">{idea.stack.map((tech) => <span key={tech}>{tech}</span>)}</div>
      <div className="card-actions">
        <button className="details-link" onClick={() => onDetails(idea)}>Explore idea <ArrowUpRight size={15} /></button>
        <button className={`choose-button ${selected ? "chosen" : ""}`} onClick={() => onSelect(idea.id)}>{selected ? "Selected" : "Choose"}{selected ? <Check size={15} /> : <ArrowRight size={15} />}</button>
      </div>
    </article>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeIdea, setActiveIdea] = useState<ProjectIdea | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const selected = ideas.find((idea) => idea.id === selectedId);
  const arranged = useMemo(() => ideas, []);

  function selectIdea(id: string) {
    setSelectedId(id);
    setConfirmed(false);
  }

  return (
    <div className="studio-page">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Project Studio home"><span className="brand-mark"><Code2 size={19} /></span><span>project<span className="brand-light">studio</span></span></a>
        <nav className="header-nav"><a href="#ideas">Project ideas</a><a href="#how-it-works">How it works</a></nav>
        <a href="#ideas" className="header-cta">Find your project <ArrowRight size={15} /></a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot" /> MCSP-232 · FINAL PROJECT STUDIO</div>
            <h1>Build something<br /><em>that matters.</em></h1>
            <p className="hero-subtitle">Your final project starts with one good idea. Explore practical, real-world systems designed for an MCA student to build, explain, and confidently present.</p>
            <a className="hero-link" href="#ideas">Explore the five ideas <ArrowDown size={16} /></a>
            <div className="hero-facts"><div><strong>05</strong><span>curated ideas</span></div><div><strong>01</strong><span>student builder</span></div><div><strong>100%</strong><span>built from scratch</span></div></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="hero-card hero-card-main"><div className="mini-window"><span /><span /><span /></div><div className="art-label">YOUR NEXT PROJECT</div><div className="art-title">Idea →<br /><b>Impact</b></div><div className="art-progress"><span /></div><div className="art-footer"><span>MCSP-232</span><span>READY TO BUILD</span></div></div>
            <div className="hero-chip chip-a"><span className="chip-dot green" /> Real-world useful</div><div className="hero-chip chip-b"><ShieldCheck size={15} /> Viva-ready scope</div><div className="hero-sparkle"><Sparkles size={22} /></div>
          </div>
        </section>

        <section className="intro-strip" id="how-it-works">
          <div className="strip-icon"><UsersRound size={20} /></div>
          <div><strong>Made for your MCA final project.</strong><span>Every idea includes a real use case, frontend + backend + relational database, and a scope one student can take through evaluation.</span></div>
          <div className="strip-right">NO PREVIOUS PROJECTS<br /><b>START FRESH</b></div>
        </section>

        <section className="ideas-section" id="ideas">
          <div className="section-head"><div><div className="section-kicker">THE SHORTLIST <span>· 5 IDEAS</span></div><h2>Pick a problem worth solving.</h2><p>Each one is scoped for a working demo, clear documentation, and a confident viva.</p></div><div className="filter-note"><Search size={15} /> Practical · Full-stack · Individual build</div></div>
          <div className="ideas-grid">{arranged.map((idea) => <IdeaCard key={idea.id} idea={idea} selected={selectedId === idea.id} onSelect={selectIdea} onDetails={setActiveIdea} />)}</div>
        </section>

        <section className="selection-panel" aria-live="polite">
          <div className="selection-step"><span>YOUR NEXT STEP</span><span className="step-pill">01 / 02</span></div>
          {!selected ? <div className="selection-content"><div><h2>One choice. Then we build.</h2><p>Select the idea you want to develop. I’ll wait for your choice before starting the application, database, or documentation.</p></div><div className="selection-empty"><span className="empty-circle"><ArrowUpRight size={20} /></span><span>Choose an idea above<br />to continue</span></div></div> : <div className="selection-content"><div><div className="selected-label"><Check size={13} /> PROJECT SELECTED</div><h2>{selected.title}</h2><p>{confirmed ? "Choice noted. Reply with this project name to confirm, and we’ll begin building the application from scratch." : "Looks like a strong choice. Confirm it below when you’re ready; development will start only after you confirm."}</p></div><button className={`confirm-button ${confirmed ? "confirm-done" : ""}`} onClick={() => setConfirmed(true)}>{confirmed ? <><Check size={17} /> Choice noted</> : <>Continue with this idea <ArrowRight size={16} /></>}</button></div>}
        </section>

        <section className="scope-note"><div className="scope-icon"><Boxes size={19} /></div><div><strong>Full project mentorship, one module at a time.</strong><p>After you choose, we’ll shape the requirements and architecture together, then build and test each module. No generated filler, no mystery code, and no reused BCA project.</p></div><ChevronDown size={17} className="scope-chevron" /></section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#top"><span className="brand-mark"><Code2 size={16} /></span><span>project<span className="brand-light">studio</span></span></a><span>IGNOU MCA_NEW · MCSP-232</span><span>Start with a problem. Finish with a product.</span></footer>

      {activeIdea && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveIdea(null); }}><section className="idea-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setActiveIdea(null)} aria-label="Close details"><X size={18} /></button><div className="section-kicker">IDEA {activeIdea.number} <span>· {activeIdea.category}</span></div><h2 id="modal-title">{activeIdea.title}</h2><p className="modal-purpose">{activeIdea.purpose}</p><h3>Possible first-release features</h3><ul>{activeIdea.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><div className="modal-stack"><div><span>Suggested stack</span><div className="stack-list">{activeIdea.stack.map((tech) => <span key={tech}>{tech}</span>)}</div></div><div><span>Scope</span><b>{activeIdea.difficulty} · {activeIdea.time}</b></div></div><button className="modal-select" onClick={() => { selectIdea(activeIdea.id); setActiveIdea(null); document.getElementById("ideas")?.scrollIntoView({ behavior: "smooth" }); }}>Choose this idea <ArrowRight size={16} /></button><p className="modal-footnote">Technology is a suggestion, not a fixed commitment. We can confirm the stack after you select your project.</p></section></div>}
    </div>
  );
}
