import { setUpTheme } from "./theme";
import { animateShapes } from "./shapes";
import { disablePlaceholders } from "./placeholders";
import { setUpNavigation } from "./navigation";
import { revealOnScroll } from "./reveal";
import { startCodeRain } from "./code-rain";
import { driftHeroPhones } from "./hero-parallax";
import { followTourSteps } from "./tour";

// The stylesheet hides what reveals on scroll only once this class is set.
document.documentElement.classList.add("js");

setUpTheme();
animateShapes();
disablePlaceholders();
setUpNavigation();
revealOnScroll();
startCodeRain();
driftHeroPhones();
followTourSteps();
