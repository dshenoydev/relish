// The two article mini-games, framed for the arcade. They keep their own look (styled under .ar in articles.css).
import "../../articles/articles.css";
import MoreOrLess from "../../articles/games/MoreOrLess";
import CompleteTheSet from "../../articles/games/CompleteTheSet";

export function MoreOrLessGame({ onFinish }) {
  return (
    <div className="ar pk-classic">
      <MoreOrLess id="arcade-more-or-less" onFinish={({ score, total }) => onFinish({ score, shiny: score >= total - 1 })} />
    </div>
  );
}

export function CompleteTheSetGame({ onFinish }) {
  return (
    <div className="ar pk-classic">
      <CompleteTheSet id="arcade-complete-the-set" onFinish={onFinish} />
    </div>
  );
}
