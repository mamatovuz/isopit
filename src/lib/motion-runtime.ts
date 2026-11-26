/**
 * The heavy animation runtime (GSAP + ScrollTrigger + Lenis), split into its
 * own chunk and loaded with import() right after first paint — every setup
 * that uses it runs from the deferred queue in ./animations.ts anyway.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);
// Mobile address-bar show/hide must not re-layout pinned sections.
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'power3.out' });

if (import.meta.env.DEV) Object.assign(window, { __ST: ScrollTrigger, __gsap: gsap });

export { gsap, Lenis, ScrollTrigger };
