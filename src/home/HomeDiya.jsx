// "/home-diya" — version A: the feature-branch home kept as designed (same top bar, sections, order, interactions),
// on the current build, so it gains cited word pop-ups, calm levels, reduced motion and contrast. Nothing is removed.
import StoryPage from "../story/StoryPage.jsx";
import PixelBar from "./diya/PixelBar.jsx";
import Intro from "../intro/Intro.jsx";

export default function HomeDiya() {
  return (
    <div data-world="cozy">
      <StoryPage top={<PixelBar here="/home-diya" />} />
      <Intro />
    </div>
  );
}
