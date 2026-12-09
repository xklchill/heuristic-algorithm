import { Link } from "react-router-dom";
import { taskMap, type Algorithm } from "../content";

export function AlgorithmCard({ algorithm }: { algorithm: Algorithm }) {
  return (
    <Link className="card" to={`/algorithms/${algorithm.id}`}>
      <p className="kicker">{algorithm.family}</p>
      <h2>{algorithm.name}</h2>
      <p className="en">{algorithm.nameEn}</p>
      <p className="summary">{algorithm.summary}</p>
      <ul className="tag-row">
        {algorithm.tasks.map((id) => (
          <li key={id}>{taskMap[id].short}</li>
        ))}
      </ul>
    </Link>
  );
}
