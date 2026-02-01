import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-purple-50">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-2xl"
            >
                <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-blue-600 text-sm font-medium mb-6">
                    QueueLess+
                </span>
                <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-6">
                    Wait Anywhere.
                </h1>
                <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                    The smart way to queue. Verify your presence, get your token, and wait from the comfort of your home or coffee shop.
                </p>

                <div className="flex gap-4 justify-center">
                    <Link to="/login">
                        <Button size="lg" className="shadow-blue-500/25">
                            Get Started
                        </Button>
                    </Link>
                    <a href="#features">
                        <Button variant="secondary" size="lg">
                            Learn More
                        </Button>
                    </a>
                </div>
            </motion.div>

            <div className="mt-20 grid md:grid-cols-3 gap-6 w-full max-w-5xl">
                <FeatureCard
                    title="Remote Queuing"
                    desc="Join the line from anywhere. No need to stand in physical queues."
                />
                <FeatureCard
                    title="Presence Verified"
                    desc="GPS confirmation ensures fairness. No fake accounts blocking the line."
                />
                <FeatureCard
                    title="Fast Flow"
                    desc="QR Code entry and exit means confirmed service and faster turnover."
                />
            </div>
        </div>
    );
}

function FeatureCard({ title, desc }) {
    return (
        <Card className="hover:shadow-2xl transition-shadow bg-white/50 backdrop-blur-sm border-white">
            <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
            <p className="text-gray-500">{desc}</p>
        </Card>
    );
}
