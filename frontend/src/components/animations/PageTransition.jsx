import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const PageTransition = ({ children }) => {
	const reduce = useReducedMotion();
	return (
		<motion.div
			initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
			animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
			exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
			transition={{
				duration: reduce ? 0 : 0.3,
				ease: [0.22, 1, 0.36, 1],
			}}
			style={{ width: "100%" }}
		>
			{children}
		</motion.div>
	);
};

export default PageTransition;
