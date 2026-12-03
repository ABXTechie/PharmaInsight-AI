import { useRef } from "react";
import { useInView } from "./hooks";

// Fades/lifts content in as it scrolls into view. Content is in the DOM
// from the start (readable by assistive tech and search), and the global
// prefers-reduced-motion rule makes the transition instant.
const Reveal = ({ as: Tag = "div", delay = 0, className = "", children, ...rest }) => {
  const ref = useRef(null);
  const inView = useInView(ref);

  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
