import { writeFileSync } from "node:fs";
import { projects } from "../content/projects";
import { projectColorsCss } from "../lib/project-colors";

writeFileSync(new URL("../styles/project-colors.css", import.meta.url), projectColorsCss(projects));
