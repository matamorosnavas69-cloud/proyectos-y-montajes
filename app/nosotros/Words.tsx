import { Fragment, type CSSProperties } from "react";
import s from "./nosotros.module.css";

// Parte un titular en palabras para que el CSS las haga entrar una por una.
export default function Words({ children }: { children: string }) {
  return children.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className={s.w} style={{ "--i": i } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ));
}
