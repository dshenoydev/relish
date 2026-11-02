// One step deeper on /plate: the atlas plan builder (recipes, batches, shopping lists, kitchen), loaded only when the
// "Recipes and shopping list" fold opens. It brings the atlas styles with it, re-pointed at the world tokens (deep.css).
import "../atlas/atlas.css";
import "../atlas/planner/planner.css";
import "./deep.css";
import PlanBuilder from "../atlas/planner/PlanBuilder";

export default function PlateDeep({ onOpenNutrient }) {
  return (
    <div className="pl-deep">
      <div className="atlas">
        <PlanBuilder onOpenNutrient={onOpenNutrient} />
      </div>
    </div>
  );
}
