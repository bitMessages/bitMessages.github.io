import { setUpTheme } from "./theme";
import { animateShapes } from "./shapes";
import { setUpNavigation } from "./navigation";
import { revealOnScroll } from "./reveal";
import { startCodeRain } from "./code-rain";
import { driftHeroPhones } from "./hero-parallax";
import { followTourSteps } from "./tour";
import { rememberLanguageChoice } from "./language-choice";

// The stylesheet hides what reveals on scroll only once this class is set.
document.documentElement.classList.add("js");

setUpTheme();
animateShapes();
setUpNavigation();
revealOnScroll();
startCodeRain();
driftHeroPhones();
followTourSteps();
rememberLanguageChoice();
