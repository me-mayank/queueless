import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { mapPin, logOut } from 'lucide-react'; // Wait, install lucide-react first? Yes, installed.
import api from '@/services/api';
import { supabase } from '@/services/supabase';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';

export default function UserDashboard() {
    const [services, setServices] = useState([]);
    const [activeToken, setActiveToken] = useState(null);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Get user
        supabase.auth.getUser().then(({ data }) => {
            if (!data.user) navigate('/login');
            setUser(data.user);
            fetchServices();
            // fetchToken(data.user.id); // Implement check for existing token

            // Realtime Subscription
            const channel = supabase
                .channel('public:tokens')
                .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tokens', filter: `user_identifier=eq.${data.user?.id}` }, payload => {
                    setActiveToken(payload.new);
                })
                .subscribe();

            return () => supabase.removeChannel(channel);
        });
    }, []);

    const fetchServices = async () => {
        try {
            const res = await api.get('/services');
            setServices(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const joinQueue = async (serviceId) => {
        try {
            const res = await api.post('/queue/join', null, {
                params: { service_id: serviceId, user_identifier: user.id }
            });
            setActiveToken(res.data);
        } catch (e) {
            alert("Failed to join: " + JSON.stringify(e.response?.data?.detail));
        }
    };

    const verifyPresence = async () => {
        if (!activeToken) return;
        navigator.geolocation.getCurrentPosition(async (pos) => {
            try {
                const res = await api.post('/queue/verify-presence', null, {
                    params: {
                        token_id: activeToken.id,
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude
                    }
                });
                setActiveToken(res.data);
                alert("Location verified!");
            } catch (e) {
                alert("Verification failed: " + e.message);
            }
        }, (err) => alert("Location access required"));
    };

    const logout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold">QueueLess User</h1>
                <Button variant="secondary" size="sm" onClick={logout}>Sign Out</Button>
            </header>

            {activeToken ? (
                <div className="max-w-md mx-auto">
                    <Card className="text-center space-y-6">
                        <h2 className="text-xl font-bold text-gray-500">Your Token</h2>
                        <div className="text-6xl font-bold text-blue-600">
                            #{activeToken.token_number}
                        </div>
                        <div className="inline-block px-4 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">
                            {activeToken.state}
                        </div>

                        {/* Show QR if CALLED (Entry) or SERVING (Exit) */}
                        {(activeToken.state === 'CALLED' || activeToken.state === 'SERVING') && (
                            <div className="flex justify-center p-4 bg-white rounded-xl shadow-inner border">
                                <QRCodeSVG
                                    value={JSON.stringify({
                                        type: activeToken.state === 'CALLED' ? 'entry' : 'exit',
                                        id: activeToken.id,
                                        code: activeToken.state === 'CALLED' ? activeToken.entry_qr_code : activeToken.exit_qr_code
                                    })}
                                    size={200}
                                />
                            </div>
                        )}

                        <p className="text-sm text-gray-500">
                            {activeToken.state === 'CALLED' ? "Show Entry QR to Admin" :
                                activeToken.state === 'SERVING' ? "Show Exit QR when done" :
                                    "Wait for your turn..."}
                        </p>

                        {['CREATED', 'WAITING', 'NEAR'].includes(activeToken.state) && (
                            <Button onClick={verifyPresence} className="w-full">
                                Confirm Presence
                            </Button>
                        )}
                    </Card>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {services.map(s => (
                        <Card key={s.id} className="cursor-pointer hover:border-blue-200 transition-colors">
                            <h3 className="text-xl font-bold mb-2">{s.name}</h3>
                            <p className="text-sm text-gray-500 mb-4">{s.status}</p>
                            <Button onClick={() => joinQueue(s.id)} variant={s.status === 'OPEN' ? 'primary' : 'secondary'} disabled={s.status !== 'OPEN'}>
                                Join Queue
                            </Button>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
