/** Lets the style prop set CSS variables, the only thing the lint gate lets it set. */
import "react";

declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
