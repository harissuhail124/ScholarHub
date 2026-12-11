import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import "./Home.css";

export default function Home() {
  return (
    <>
      <h1>Find scholarships you actually qualify for</h1>
      <p className="lead">
        {scholarships.length} scholarships, with deadlines and eligibility in one place.
      </p>

      <section className="grid">
        {scholarships.map((s) => (
          <ScholarshipCard key={s.id} s={s} />
        ))}
      </section>
    </>
  );
}
