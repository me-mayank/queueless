import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './Button';

export function Card({ className, children, ...props }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "rounded-3xl border border-gray-100 bg-white text-gray-950 shadow-xl shadow-gray-200/50 p-6",
                className
            )}
            {...props}
        >
            {children}
        </motion.div>
    );
}
