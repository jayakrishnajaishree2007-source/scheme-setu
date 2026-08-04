"use client";

import { motion } from "framer-motion";
import { slideUp } from "@/lib/utils";

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={slideUp.initial}
      animate={slideUp.animate}
      exit={slideUp.exit}
      transition={slideUp.transition}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
}
