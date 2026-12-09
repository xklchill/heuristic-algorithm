import { localAlgorithms } from "./local";
import { evolutionaryAlgorithms } from "./evolutionary";
import { multiAlgorithms } from "./multi";
import { swarmAlgorithms } from "./swarm";
import { physicsAlgorithms } from "./physics";
import { graphAlgorithms } from "./graph";
import { constructiveAlgorithms } from "./constructive";
import { otherAlgorithms } from "./other";
import { supplementAlgorithms } from "./supplement";

import type { Algorithm } from "../types";

export const algorithms: Algorithm[] = [
  ...localAlgorithms,
  ...evolutionaryAlgorithms,
  ...multiAlgorithms,
  ...swarmAlgorithms,
  ...physicsAlgorithms,
  ...graphAlgorithms,
  ...constructiveAlgorithms,
  ...otherAlgorithms,
  ...supplementAlgorithms,
];

export const algorithmMap: Record<string, Algorithm> = Object.fromEntries(
  algorithms.map((algorithm) => [algorithm.id, algorithm]),
);
