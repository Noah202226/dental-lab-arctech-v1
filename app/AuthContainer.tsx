"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Login } from "./components/layout/Login";
import { Register } from "./components/layout/Register";

export function AuthContainer() {
  const [isFlipped, setIsFlipped] = useState(false);
  const toggleFlip = () => setIsFlipped(!isFlipped);

  return (
    <div
      className="relative w-full max-w-[450px]"
      style={{ perspective: "1000px" }}
    >
      <motion.div
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          type: "spring",
          stiffness: 260,
          damping: 20,
        }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full h-full"
      >
        {/* FRONT SIDE: LOGIN */}
        <div
          style={{
            backfaceVisibility: "hidden",
            pointerEvents: isFlipped ? "none" : "auto", // Disable clicks when flipped
            position: "relative",
            zIndex: isFlipped ? 0 : 10,
          }}
        >
          <Login onSwitch={toggleFlip} />
        </div>

        {/* BACK SIDE: REGISTER */}
        <div
          className="absolute inset-0"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            pointerEvents: isFlipped ? "auto" : "none", // Enable clicks only when flipped
            zIndex: isFlipped ? 10 : 0,
          }}
        >
          <Register onSwitch={toggleFlip} />
        </div>
      </motion.div>
    </div>
  );
}
