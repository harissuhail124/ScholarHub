import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import Countdown from "../components/Countdown";
import { FIELD_OPTIONS, matchesField } from "../utils/fields";
import {
  HeroArt,
  StoryScatter,
  StoryMissed,
  StoryMismatch,
  StepFind,
  StepCheck,
  StepTrack,
} from "../components/Illustrations";
import { daysLeft, formatDate, CLOSING_SOON_DAYS } from "../utils/dates";
import "./Landing.css";

const story = [
  {
    Art: StoryScatter,
    tag: "01 · Scattered clues",
    title: "It starts with a WhatsApp forward",
    text: "A cousin shares a screenshot of a funded scholarship. Another notice is pinned on a department board. A third lives in a PDF from three semesters ago. None of them tell you where to actually apply.",
  },
  {
    Art: StoryMissed,
    tag: "02 · Missed by a day",
    title: "Then you see the closing date",
    text: "You finally sit down after midterms to gather transcripts and recommendation letters—only to realize the portal closed yesterday. Nobody reminded you, because nothing tracked it.",
  },
  {
    Art: StoryMismatch,
    tag: "03 · Hidden cutoffs",
    title: "Or you reach page four and don't qualify",
    text: "Or you spend an evening writing a statement of purpose before noticing a minimum CGPA, age cap, or field restriction buried in fine print.",
  },
];

const steps = [
  {
    Icon: StepFind,
    title: "Filter by field & funding",
    text: "Search across 600+ verified opportunities by study field (IT, Medical, Engineering, Business, Arts), country, and funding coverage. Closed calls automatically sink.",
    to: "/scholarships",
    cta: "Explore scholarships →",
  },
  {
    Icon: StepCheck,
    title: "Check eligibility in 60 seconds",
    text: "Enter your degree level, field of study, age, and latest percentage. Instantly see where you qualify and what you're one step away from.",
    to: "/eligibility",
    cta: "Check my eligibility →",
  },
  {
    Icon: StepTrack,
    title: "Track documents & deadlines",
    text: "Save target scholarships, check off your transcript, SOP, and passport readiness, export .ics calendar alerts, and track every submission.",
    to: "/dashboard",
    cta: "Open my dashboard →",
  },
];

const FIELD_ICONS = {
  "IT & Computer Science": "💻",
  "Medical & Health Sciences": "🩺",
  "Engineering": "⚙️",
  "Business & Economics": "📊",
  "Natural Sciences & Math": "🔬",
  "Arts & Humanities": "🎨",
  "Law, Policy & Social Sciences": "⚖️",
};

export default function Landing() {
  const open = scholarships
    .filter((s) => daysLeft(s.deadline) >= 0)
    .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline));

  const next = open[0];
  const upcoming = open.slice(1, 4);
  const countries = new Set(scholarships.map((s) => s.country)).size;
  const fullCount = scholarships.filter((s) => s.funding === "full").length;
  const closingSoon = open.filter((s) => daysLeft(s.deadline) <= CLOSING_SOON_DAYS).length;

  const fieldStats = FIELD_OPTIONS.map((f) => ({
    name: f,
    icon: FIELD_ICONS[f] || "🎓",
    specificCount: scholarships.filter((s) => (s.fields ?? []).includes(f)).length,
    totalCount: scholarships.filter((s) => matchesField(s, f)).length,
  }));

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Built by BS CS students · {scholarships.length} scholarships tracked
            </p>
            <h1>
              Never find out about a scholarship{" "}
              <span className="hero-highlight">after the deadline.</span>
            </h1>
            <p className="solution">
              ScholarHub puts every global and Pakistani scholarship, field requirement,
              and closing countdown in one calm workspace—so you apply where you
              actually qualify, on time.
            </p>

            <div className="hero-actions">
              <Link to="/scholarships" className="btn btn-accent btn-lg">
                Browse {scholarships.length} scholarships
              </Link>
              <Link to="/eligibility" className="btn btn-ghost btn-lg">
                Check my eligibility
              </Link>
            </div>

            <div className="hero-quick-fields" aria-label="Popular study fields">
              <span>Jump to field:</span>
              {["IT & Computer Science", "Medical & Health Sciences", "Engineering", "Business & Economics"].map((f) => (
                <Link
                  key={f}
                  to={`/scholarships?field=${encodeURIComponent(f)}`}
                  className="hero-chip"
                >
                  {f}
                </Link>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <HeroArt />
            <div className="hero-bento">
              {next && (
                <Link to={`/scholarship/${next.id}`} className="hero-card">
                  <div className="hero-card-top">
                    <span className="tag">{next.level}</span>
                    <Countdown deadline={next.deadline} />
                  </div>
                  <p className="hero-card-label">Next closing opportunity</p>
                  <h2>{next.name}</h2>
                  <p className="hero-card-provider">
                    {next.provider} · {next.country}
                  </p>
                  <p className="hero-card-meta">
                    Deadline {formatDate(next.deadline)} · View details →
                  </p>
                </Link>
              )}

              <div className="hero-stats-row">
                <div className="hero-stat">
                  <strong>{fullCount}</strong>
                  <span>Fully funded</span>
                </div>
                <div className="hero-stat">
                  <strong>{countries}</strong>
                  <span>Countries &amp; regions</span>
                </div>
                <div className="hero-stat">
                  <strong>{closingSoon}</strong>
                  <span>Closing in {CLOSING_SOON_DAYS}d</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Relatable Story Behind the Initiative */}
      <section className="story">
        <div className="container">
          <div className="section-head-center">
            <span className="section-kicker">Why we built ScholarHub</span>
            <h2>You’ve probably lived this exact semester</h2>
            <p className="section-lead">
              A funded degree can change a student’s entire trajectory. Finding it
              shouldn’t depend on luck or a forwarded screenshot.
            </p>
          </div>

          <ul className="storyboard">
            {story.map(({ Art, tag, title, text }) => (
              <li key={title}>
                <span className="story-step-tag">{tag}</span>
                <div className="panel-art">
                  <Art />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>

          <div className="founder-story">
            <div className="founder-badge" aria-hidden="true">CS</div>
            <div className="founder-copy">
              <p className="founder-kicker">The story behind the initiative</p>
              <h3>Born in a BS Computer Science lab after one too many missed portals</h3>
              <p>
                Between semester assignments, FYP prep, and part-time work, we kept seeing
                talented classmates miss major calls like Stipendium Hungaricum, CSC, and
                DAAD simply because requirements were scattered across dozens of pages.
                As BS Computer Science students, we (<strong>Haris Suhail</strong> and{" "}
                <strong>Muhammad Umar</strong>) set out to build one clean, honest tracker
                where any student—whether in IT, Medicine, Engineering, or Humanities—can
                filter what fits, verify eligibility early, and never miss a deadline again.
              </p>
            </div>
            <div className="founder-cta">
              <Link to="/scholarships" className="btn">Start exploring</Link>
              <Link to="/calendar" className="btn btn-outline">Open deadline calendar</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Field */}
      <section className="fields-band">
        <div className="container">
          <div className="section-head-split">
            <div>
              <span className="section-kicker">Every discipline covered</span>
              <h2>Browse scholarships by your field</h2>
            </div>
            <Link to="/scholarships" className="step-link">
              View all {scholarships.length} scholarships →
            </Link>
          </div>

          <div className="fields-grid">
            {fieldStats.map((f) => (
              <Link
                key={f.name}
                to={`/scholarships?field=${encodeURIComponent(f.name)}`}
                className="field-tile"
              >
                <span className="field-tile-icon" aria-hidden="true">{f.icon}</span>
                <div>
                  <h3>{f.name}</h3>
                  <p>
                    <strong>{f.totalCount}</strong> open-field &amp; targeted calls
                    {f.specificCount > 0 && ` (${f.specificCount} field-specific)`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Solution / How it works */}
      <section className="solution-band">
        <div className="container">
          <div className="section-head-center">
            <span className="section-kicker">How ScholarHub works</span>
            <h2>From “is there anything for me?” to “application submitted”</h2>
            <p className="section-lead">
              Three focused tools built to save hours of manual searching every week.
            </p>
          </div>

          <ol className="steps">
            {steps.map(({ Icon, title, text, to, cta }, i) => (
              <li key={title}>
                <div className="step-top">
                  <span className="step-num">0{i + 1}</span>
                  <div className="step-icon">
                    <Icon />
                  </div>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link to={to} className="step-link">
                  {cta}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Upcoming deadlines */}
      {upcoming.length > 0 && (
        <section className="upcoming">
          <div className="container">
            <div className="section-head-split">
              <div>
                <span className="section-kicker">Closing soon</span>
                <h2>Upcoming scholarship deadlines</h2>
              </div>
              <Link to="/scholarships?open=1" className="step-link">
                See all {open.length} open scholarships →
              </Link>
            </div>
            <div className="grid">
              {upcoming.map((s) => (
                <ScholarshipCard key={s.id} s={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Closing call to action */}
      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <h2>
              {next
                ? `The next deadline is ${formatDate(next.deadline)}.`
                : "Your next scholarship is waiting."}
            </h2>
            <p>
              Check your eligibility in under a minute, save your top picks, and export
              deadlines straight to Google or Apple Calendar.
            </p>
          </div>
          <div className="cta-actions">
            <Link to="/eligibility" className="btn btn-accent btn-lg">
              Check my eligibility
            </Link>
            <Link to="/calendar" className="btn btn-ghost btn-lg">
              View deadline calendar
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
