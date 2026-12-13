import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import Countdown from "../components/Countdown";
import {
  HeroArt,
  StoryScatter,
  StoryMissed,
  StoryMismatch,
  StepFind,
  StepCheck,
  StepTrack,
} from "../components/Illustrations";
import { FIELDS, matchesField } from "../data/fields";
import { daysLeft, formatDate, CLOSING_SOON_DAYS } from "../utils/dates";
import "./Landing.css";

const story = [
  {
    Art: StoryScatter,
    title: "It starts with a forward",
    text: "A cousin sends a chat message about a funded scholarship. Another is pinned on a notice board. A third is on a page you stopped following. None of them agree on where to look.",
  },
  {
    Art: StoryMissed,
    title: "Then you find the date",
    text: "You spend the evening digging out the details, and the last date was yesterday. Nobody reminded you, because there was nothing to remind you.",
  },
  {
    Art: StoryMismatch,
    title: "Or you read it all and don't qualify",
    text: "Or you reach the end of three pages of conditions and the CGPA cutoff is higher than yours. Hours gone, nothing to show for them.",
  },
];

const steps = [
  {
    Icon: StepFind,
    title: "Find",
    text: "Search and filter by country, level and funding. Closed scholarships sink to the bottom, so the top of the list is always worth your time.",
    to: "/scholarships",
    cta: "Browse scholarships",
  },
  {
    Icon: StepCheck,
    title: "Check",
    text: "Enter your CGPA, degree and field. See what you qualify for, and what you're only one requirement away from.",
    to: "/eligibility",
    cta: "Check my eligibility",
  },
  {
    Icon: StepTrack,
    title: "Track",
    text: "Save scholarships, tick off your documents and mark each application from Not Started to Result Received.",
    to: "/dashboard",
    cta: "Open my dashboard",
  },
];

export default function Landing() {
  const open = scholarships
    .filter((s) => daysLeft(s.deadline) >= 0)
    .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline));

  const next = open[0];
  const upcoming = open.slice(1, 4);
  const countries = new Set(scholarships.map((s) => s.country)).size;
  const closingSoon = open.filter((s) => daysLeft(s.deadline) <= CLOSING_SOON_DAYS).length;

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Never find out about a scholarship after the deadline.</h1>
            <p className="solution">
              ScholarHub puts every scholarship, deadline and requirement in one
              place, so you only apply where you qualify, and on time.
            </p>
            <div className="hero-actions">
              <Link to="/scholarships" className="btn btn-accent btn-lg">
                Browse scholarships
              </Link>
              <Link to="/eligibility" className="btn btn-ghost btn-lg">
                Check my eligibility
              </Link>
            </div>
            <p className="hero-facts">
              Tracking {scholarships.length} scholarships across {countries} countries.
              {closingSoon > 0 && ` ${closingSoon} close within ${CLOSING_SOON_DAYS} days.`}
            </p>
          </div>

          <div className="hero-visual">
            <HeroArt />
            {next && (
              <Link to={`/scholarship/${next.id}`} className="hero-card">
                <div className="hero-card-top">
                  <span className="tag">{next.level}</span>
                  <Countdown deadline={next.deadline} />
                </div>
                <h2>{next.name}</h2>
                <p className="hero-card-provider">
                  {next.provider} · {next.country}
                </p>
                <p className="hero-card-meta">
                  Deadline {formatDate(next.deadline)}
                </p>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="story">
        <div className="container">
          <h2>You've probably lived this</h2>
          <p className="section-lead">
            Scholarships can change a student's whole path. Finding them
            shouldn't depend on who happens to forward you a message.
          </p>

          <ul className="storyboard">
            {story.map(({ Art, title, text }) => (
              <li key={title}>
                <div className="panel-art">
                  <Art />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <p className="story-close">
            We're students too, and this is the tool we wished we had.
          </p>
        </div>
      </section>

      {/* Solution */}
      <section className="solution-band">
        <div className="container">
          <h2>One place for every scholarship, deadline and requirement</h2>
          <p className="section-lead">
            Three steps from "is there anything for me?" to "application sent".
          </p>

          <ol className="steps">
            {steps.map(({ Icon, title, text, to, cta }, i) => (
              <li key={title}>
                <div className="step-icon">
                  <Icon />
                </div>
                <h3>
                  <span className="step-num">{i + 1}</span> {title}
                </h3>
                <p>{text}</p>
                <Link to={to} className="step-link">
                  {cta}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Browse by field */}
      <section className="by-field">
        <div className="container">
          <h2>Know what you want to study?</h2>
          <p className="section-lead">Jump straight to scholarships for your field.</p>
          <ul className="field-chips">
            {FIELDS.map((f) => (
              <li key={f.id}>
                <Link to={`/scholarships?field=${f.id}`} className="field-chip">
                  <span>{f.label}</span>
                  <b>{scholarships.filter((s) => matchesField(s, f.id)).length}</b>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Upcoming deadlines */}
      {upcoming.length > 0 && (
        <section className="upcoming">
          <div className="container">
            <div className="upcoming-head">
              <h2>Deadlines coming up</h2>
              <Link to="/scholarships" className="step-link">
                See all {scholarships.length} scholarships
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
          <h2>
            {next
              ? `The next deadline is ${formatDate(next.deadline)}.`
              : "Your next scholarship is waiting."}
          </h2>
          <p>See in two minutes whether you qualify.</p>
          <Link to="/eligibility" className="btn btn-accent btn-lg">
            Check my eligibility
          </Link>
        </div>
      </section>
    </>
  );
}
