"use client";

import { useFilteredResults } from "../hooks/use-filtered-results";
import MatchReason from "./match-reason";
import ResultRow from "./result-row";

export default function ResultsList() {
  const results = useFilteredResults();

  return (
    <ul className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border">
      {results.map((result) => (
        <ResultRow key={result.documentId} result={result}>
          {result.matches.map((match, index) => (
            <MatchReason
              key={`${match.source}-${index}`}
              result={result}
              match={match}
            />
          ))}
        </ResultRow>
      ))}
    </ul>
  );
}
