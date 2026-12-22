import React from "react";
import { useNavigate } from "react-router-dom";
import ProjectCard from "./ProjectCard";
import ProjectList from "../pages/ProjectList";
import { projectSummaries } from "../utils/ProjectSummaries";
import { ProjectCardData } from "../utils/interfaces";
import "../styles/HowIWork.scss";

/**
 * The work that opens the home page: four pieces, one per way of working.
 * Each statement is kept as the key and the reason the piece is here, but is
 * no longer shown — the cards follow the hero on their own.
 */

/**
 * The proof for a statement: either a project from ProjectSummaries (by id,
 * so its title, year and thumbnail stay in step with the project list), or a
 * page of its own given in full.
 */
type Proof =
  | { projectId: string }
  | {
      href: string;
      eyebrow: string;
      title: string;
      /** The large card's "Problem" and "Solution". */
      problem: string;
      solution: string;
      img: string;
      tags: string[];
    };

const STATEMENTS: { text: string; proof: Proof }[] = [
  {
    text: "I hear what users don't say.",
    // Nobody asked for delight; usage on the wall just halved.
    proof: { projectId: "7" },
  },
  {
    text: "I take products from 0 → 1, then scale them.",
    proof: { projectId: "1" },
  },
  {
    text: "I keep design moving with a small team.",
    // The awards revamp shipped without a PM.
    proof: { projectId: "8" },
  },
  {
    text: "I build the team, not just the product.",
    proof: {
      href: "/figma-training",
      eyebrow: "Figma training",
      title: "Hands-on Figma training that levels up whole design teams",
      problem: "Designers, PMs and students pick up Figma piecemeal, so teams work in it in different ways.",
      solution: "Taught Figma to 10,000+ people across orgs in India and the US, and led the Figma community in Delhi for 5 years with 20+ sessions.",
      tags: ["Figma", "Training"],
      img: "/figma-training-thumbnail.webp",
    },
  },
];

/**
 * The projects already shown here, so the project list further down can leave
 * them out instead of showing each one twice.
 */
export const HOW_I_WORK_PROJECT_IDS = new Set(
  STATEMENTS.flatMap(({ proof }) => ("projectId" in proof ? [proof.projectId] : []))
);

/**
 * The proof as project data: the project itself, or a stand-in shaped like
 * one for a page that isn't a project. Null if the project id no longer
 * exists.
 */
const resolveProof = (proof: Proof): ProjectCardData | null => {
  if ("projectId" in proof) {
    return projectSummaries.find((p) => p.id === proof.projectId) ?? null;
  }
  return {
    id: proof.href,
    company: proof.eyebrow,
    img: proof.img,
    newdesc: proof.problem,
    title: proof.title,
    description: proof.problem,
    details: proof.solution,
    tags: proof.tags,
    type: "other",
  };
};

/**
 * Rendered through ProjectList itself, as a list of one, so the card is
 * exactly the one in the project list below: same header, logo, tenure and
 * card. A stand-in's id is its page, so clicking it goes there.
 */
const ProofCard: React.FC<{ proof: Proof }> = ({ proof }) => {
  const navigate = useNavigate();
  const project = resolveProof(proof);
  if (!project) return null;
  return (
    <div className="how-i-work__proof">
      <ProjectList
        projectData={[project]}
        cardComponent={ProjectCard}
        onProjectClick={(id) =>
          navigate(id.startsWith("/") ? id : `/project/${id}`)
        }
      />
    </div>
  );
};

const HowIWork: React.FC = () => (
  <section className="how-i-work" aria-label="Selected work">
    <ol className="how-i-work__list">
      {STATEMENTS.map(({ text, proof }) => (
        <li key={text} className="how-i-work__statement">
          <ProofCard proof={proof} />
        </li>
      ))}
    </ol>
  </section>
);

export default HowIWork;
