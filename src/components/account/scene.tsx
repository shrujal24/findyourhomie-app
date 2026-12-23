import Image from "next/image";
import skyline from "../../../designs/02-account/FYH-auth-v5/assets/toronto-skyline.svg";
import css from "./scene.module.css";

/** Soft mint and coral corners behind the top of an account screen. */
export function Sky() {
  return <div aria-hidden="true" className={css.sky}><i className={css.mint} /><i className={css.coral} /></div>;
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
