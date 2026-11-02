// /foods — food anatomy index: each food is one card (a single link) with its cross-section in the reader's world.
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, MoreList } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w } from "../ui/world.jsx";
import { FOODS } from "./lib.js";
import "./foods.css";

function Card({ f }) {
  const im = f.images;
  const thumb = (src) => <img src={src} alt="" width={im.w} height={im.h} loading="lazy" />;
  return (
    <Link className="rl-card fd-card" to={`/foods/${f.id}`}>
      {im && <span className="fd-thumb"><W real={thumb(im.real)} cozy={thumb(im.cozy)} /></span>}
      <span className="fd-card-text">
        <h3>{w(f.name)}</h3>
        <p><W real={f.parts.map((p) => p.name.real).join(" · ")} cozy={f.parts.map((p) => p.name.cozy).join(" · ")} /></p>
      </span>
    </Link>
  );
}

export default function FoodsIndex() {
  return (
    <div className="rl-page fd-page">
      <TopBar here="/foods" />
      <PageHead kicker={{ real: "Food anatomy", cozy: "Inside your food" }}
        title={{ real: "What's inside a food, part by part", cozy: "Cut it open and look inside" }}
        lede={{ real: "Cross-sections of everyday foods, with USDA measurements for each part where they exist.", cozy: "Peel, pith, yolk, bran: which bit holds what, straight from USDA's numbers." }} />
      <div className="rl-wrap fd-index">
        <MoreList items={FOODS} initial={3} className="fd-cards" label={<W real="All foods" cozy="More foods" />}
          render={(f) => <Card key={f.id} f={f} />} />
      </div>
      <SiteFooter />
    </div>
  );
}
