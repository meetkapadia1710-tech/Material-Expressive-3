import { Icon, type IconName } from "@/components/icon";
import { MorphingShape, type ShapeName } from "@/components/motion/morphing-shape";

/** The top of a page: its title, one line of text and a small shape that belongs to it. */
export function PageHeader({ title, text, icon, shape, activeShape = "blob" }: {
  title: string;
  text?: string | null;
  icon: IconName;
  shape: ShapeName;
  /** What the shape turns into on hover. */
  activeShape?: ShapeName;
}) {
  return (
    <header className="page-header" data-whole>
      <div>
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
      </div>
      <span className="page-header-art headerArt" aria-hidden="true">
        <MorphingShape className="page-header-shape" shape={shape} hoverShape={activeShape}><Icon name={icon} /></MorphingShape>
      </span>
      <span data-whole-end hidden />
    </header>
  );
}
