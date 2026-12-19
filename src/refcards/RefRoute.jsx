// One route for every reference card: /deep/:id (static /deep/niacin etc. still win). An id with no card goes to /nutrients.
import { Navigate, useParams } from "react-router-dom";
import RefPage from "./RefPage.jsx";
import { CARD_IDS } from "./index.js";
export default function RefRoute() {
  const { id } = useParams();
  return CARD_IDS.includes(id) ? <RefPage key={id} id={id} /> : <Navigate to="/nutrients" replace />;
}
