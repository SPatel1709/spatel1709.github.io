import { initMotion } from './motion.js';
// Entry point: import your editable data and initialize the UI.
import { profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { experience } from '../data/experience.js';
import { renderProfile, renderProjects, renderExperience } from './render.js';
import { initTerminal } from './terminal.js';
import { initTheme } from './theme.js';

renderProfile(profile);
renderProjects(projects);
renderExperience(experience);
initTerminal(profile);
initTheme();
initMotion();
