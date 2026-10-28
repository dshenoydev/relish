import Quiz from "./Quiz";
import Plan3 from "./Plan3";
import Pairs from "./Pairs";
import MealsExport from "./MealsExport";
import Swipe from "./Swipe";
import Reframe from "./Reframe";
import ShopExport from "./ShopExport";
import Coach from "./Coach";
import Finale from "./Finale";

// checkpoint.type -> component. "intro" (the cover) is not a card; StoryPage renders it as the scroll hint.
export const CHECKPOINTS = {
  quiz: Quiz,
  plan3: Plan3,
  pairs: Pairs,
  "meals-export": MealsExport,
  swipe: Swipe,
  reframe: Reframe,
  "shop-export": ShopExport,
  coach: Coach,
  finale: Finale,
};
