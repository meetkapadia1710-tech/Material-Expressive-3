import { learningRoadmapCopy, learningRoadmapTopics } from "@/content/skills";

export function LearningRoadmap() {
  return (
    <aside className="roadmap-container" aria-labelledby="roadmap-heading">
      <div className="roadmap-header">
        <p className="eyebrow">{learningRoadmapCopy.eyebrow}</p>
        <h2 id="roadmap-heading">{learningRoadmapCopy.heading}</h2>
        <p className="roadmap-subtitle">
          {learningRoadmapCopy.subtitle}
        </p>
      </div>

      <div className="roadmap-grid">
        {learningRoadmapTopics.map((topic) => (
          <div key={topic.id} className="roadmap-card" data-pointer-effect="card">
            <div className="roadmap-card-top">
              <span className="roadmap-area-tag">{topic.area}</span>
              <span className="roadmap-milestone-pill" data-step={topic.stepIndex}>
                {topic.milestone}
              </span>
            </div>

            <h3 className="roadmap-topic-title">{topic.title}</h3>
            <p className="roadmap-focus-text">{topic.focus}</p>

            {/* Custom visual progress track using step classes without % or forbidden tags */}
            <div className="roadmap-track-container" aria-hidden="true">
              <div className={`roadmap-track-fill step-${topic.stepIndex}`} />
            </div>

            <ul className="roadmap-details-list">
              {topic.details.map((detail, idx) => (
                <li key={idx} className="roadmap-detail-item">
                  <span className="roadmap-bullet" aria-hidden="true">▸</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
