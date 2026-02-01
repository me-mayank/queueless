import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { supabase } from '@/services/supabase';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const navigate = useNavigate();

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                alert("Check your email for confirmation link!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;

                // MVP: Check if email contains 'admin' to route to Admin Dashboard?
                // Or better, logic based on metadata. 
                // For Hackathon/MVP: If email starts with 'admin', go to admin.
                if (email.startsWith('admin')) {
                    navigate('/admin');
                } else {
                    navigate('/user');
                }
            }
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
            <Card className="w-full max-w-md p-8">
                <h2 className="text-3xl font-bold text-center mb-8">
                    {isSignUp ? "Create Account" : "Welcome Back"}
                </h2>

                <form onSubmit={handleAuth} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <Button className="w-full" disabled={loading}>
                        {loading ? "Processing..." : (isSignUp ? "Sign Up" : "Login")}
                    </Button>
                </form>

                <p className="mt-6 text-center text-gray-500">
                    {isSignUp ? "Already have an account?" : "Don't have an account?"}
                    <button
                        className="ml-2 text-blue-600 font-semibold hover:underline"
                        onClick={() => setIsSignUp(!isSignUp)}
                    >
                        {isSignUp ? "Login" : "Sign Up"}
                    </button>
                </p>
            </Card>
        </div>
    );
}
