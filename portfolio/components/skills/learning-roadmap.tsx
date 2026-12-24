import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { learningRoadmapCopy as copy, learningRoadmapTopics, skillCategories } from "@/content/skills";
import styles from "./learning-roadmap.module.css";

const stageIcons: Record<keyof typeof copy.stages, IconName> = { practicing: "code", learning: "brain", exploring: "search" };

/** The level the skills data gives, so the two can never say different things. */
const levelOf = (skill: string | null) => skillCategories.flatMap((category) => category.items).find((item) => item.name === skill)?.level;

/** The path is filled up to here, and not further: this is where the learning is now. */
const current = learningRoadmapTopics.findLastIndex(({ stage }) => stage === "learning");

/** One path, from what is already practiced to what is only being explored. */
export function LearningRoadmap() {
  return (
    <section className={styles.roadmap} aria-labelledby="roadmap-heading">
      <header>
        <h2 id="roadmap-heading">{copy.heading}</h2>
        <p>{copy.subtitle}</p>
      </header>
      <ol>
        {learningRoadmapTopics.map((topic, index) => (
          <li key={topic.id} data-stage={topic.stage} data-seen={index < current ? "false" : undefined}>
            <MorphingShape className={styles.node} shape={topic.stage === "practicing" ? "cookie" : "circle"} hoverShape="roundedSquare"><Icon name={stageIcons[topic.stage]} /></MorphingShape>
            <div className={styles.topic}>
              <p className={styles.stage}>{[copy.stages[topic.stage], levelOf(topic.skill)].filter(Boolean).join(" · ")}</p>
              <h3>{topic.title}</h3>
              <p>{topic.focus}</p>
            </div>
            <ul>{topic.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
