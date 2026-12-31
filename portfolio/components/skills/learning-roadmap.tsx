import { Icon, type IconName } from "@/components/icon";
import { ColorTile, type TileColor } from "@/components/ui/color-tile";
import { learningRoadmapCopy as copy, learningRoadmapTopics, skillCategories } from "@/content/skills";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import styles from "./learning-roadmap.module.css";

type Look = { color: TileColor; form: MaterialShapeName; icon: IconName };
const looks: Record<string, Look> = {
  "go-systems": { color: "primary", form: "softBurst", icon: "code" },
  langgraph: { color: "secondary", form: "clover8", icon: "brain" },
  "dist-sys": { color: "primary-soft", form: "cookie7", icon: "graph" },
  k8s: { color: "tertiary-soft", form: "gem", icon: "layers" },
  wasm: { color: "primary-soft", form: "cookie4", icon: "cpu" },
};
const plainLook: Look = { color: "tertiary-soft", form: "cookie9", icon: "search" };
const lookOf = (id: string) => looks[id] ?? plainLook;
/** The page needs their outlines. */
export const roadmapForms = learningRoadmapTopics.map(({ id }) => lookOf(id).form);

/** The level the skills data gives, so the two can never say different things. */
const levelOf = (skill: string | null) => skillCategories.flatMap((category) => category.items).find((item) => item.name === skill)?.level;

/** The path is a wave up to here, and not further: this is where the learning is now. */
const current = learningRoadmapTopics.findLastIndex(({ stage }) => stage === "learning");

/** One piece of the path for each topic, so its length says how many there are and nothing else. */
const PIECE = 258;
const WAVE = Array.from({ length: 6 }, (_, index) => `q19 ${index % 2 ? 24 : -24} 38 0`).join("");

function Path() {
  const width = learningRoadmapTopics.length * PIECE;
  return (
    <svg className={styles.path} viewBox={`0 0 ${width} 66`} data-seen="false" aria-hidden="true">
      {learningRoadmapTopics.map(({ id, stage }, index) => (
        <path key={id} data-stage={stage} data-walked={index <= current || undefined} pathLength="100" d={`M${index * PIECE + 15} 33${index <= current ? WAVE : "h228"}`} />
      ))}
      <circle cx={width - 15} cy="33" r="5" />
    </svg>
  );
}

/** From what is already practiced, in large tiles, to what is only being explored. */
export function LearningRoadmap() {
  return (
    <section className={styles.roadmap} data-later="once" aria-labelledby="roadmap-heading">
      <header>
        <h2 id="roadmap-heading">{copy.heading}</h2>
        <p>{copy.subtitle}</p>
      </header>
      <Path />
      <ol className={`tiles ${styles.topics}`}>
        {learningRoadmapTopics.map((topic) => {
          const { color, form, icon } = lookOf(topic.id);
          return (
            <ColorTile key={topic.id} className={styles.topic} color={color} form={form} inside={topic.stage === "exploring"} mark={<Icon name={icon} filled />} data-stage={topic.stage}>
              <p className={styles.stage}>{[copy.stages[topic.stage], levelOf(topic.skill)].filter(Boolean).join(" · ")}</p>
              <h3>{topic.title}</h3>
              <p>{topic.focus}</p>
              <details className={styles.more}>
                <summary>{copy.details}<span className="sr-only">: {topic.title}</span><Icon name="chevron-down" /></summary>
                <ul>{topic.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              </details>
            </ColorTile>
          );
        })}
      </ol>
    </section>
  );
}
