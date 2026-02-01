import React from 'react';
import { motion } from 'framer-motion';

// Simple utility inline for now until I create lib/utils.js
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function Button({ className, variant = "primary", size = "md", children, ...props }) {
    const variants = {
        primary: "bg-blue-500 text-white hover:bg-blue-600 shadow-lg shadow-blue-500/30",
        secondary: "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 shadow-sm",
        danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30",
        outline: "border-2 border-blue-500 text-blue-500 hover:bg-blue-50",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-6 py-3 text-base",
        lg: "px-8 py-4 text-lg",
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
                "rounded-2xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {children}
        </motion.button>
    );
}
