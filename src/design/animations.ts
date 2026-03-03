import { Transition } from "framer-motion";

export const SPRING_SNAPPY: Transition = { type: "spring", stiffness: 400, damping: 30 };
export const SPRING_BOUNCY: Transition = { type: "spring", stiffness: 300, damping: 20 };
export const SPRING_GENTLE: Transition = { type: "spring", stiffness: 200, damping: 25 };

export const STAGGER_CHILDREN = { staggerChildren: 0.03, delayChildren: 0.05 };

export const EASE_OUT: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
