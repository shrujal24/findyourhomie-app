import Image from "next/image";
import skyline from "../../../designs/05-forest/assets/toronto-skyline.svg";
import css from "./scene.module.css";

/** Soft green corners, with a touch of gold, behind the top of an account screen. */
export function Sky() {
  return <div aria-hidden="true" className={css.sky}><i className={css.green} /><i className={css.gold} /></div>;
}

/** Toronto and two hills at the foot of the page. It only fills space the form leaves, so it never sits behind text. */
export function Land() {
  return (
    <div aria-hidden="true" className={css.land}>
      <i className={css.dawn} />
      <Image src={skyline} alt="" loading="eager" className={css.city} />
      <i className={css.hill} />
      <i className={css.shore} />
    </div>
  );
}
