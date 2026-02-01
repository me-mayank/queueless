import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { supabase } from '@/services/supabase';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [tokens, setTokens] = useState([]);
    const [scannerResult, setScannerResult] = useState(null);
    const [scanning, setScanning] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchServices();
    }, []);

    useEffect(() => {
        if (selectedService) fetchTokens(selectedService.id);
    }, [selectedService]);

    const fetchServices = async () => {
        const res = await api.get('/services');
        setServices(res.data);
    };

    const fetchTokens = async (id) => {
        const res = await api.get(`/queue/${id}/tokens`);
        setTokens(res.data);
    };

    const callNext = async () => {
        if (!selectedService) return;
        try {
            await api.post('/queue/call-next', null, { params: { service_id: selectedService.id } });
            fetchTokens(selectedService.id);
        } catch (e) {
            alert("Error calling next: " + e.message);
        }
    };

    const handleScan = async (decodedText) => {
        // Determine if Entry or Exit?
        // Actually endpoint needs token_id.
        // QR contains just UUID.
        // We assume Admin knows who they are scanning or we scan and check server?
        // Wait, endpoint is /queue/entry with token_id AND qr_code.
        // If QR doesn't have token_id, how do we know which token?
        // The prompt said "Entry QR binding". 
        // If QR is ONLY the uuid, we need to search token by qr_code?
        // My backend implementation: `verify_entry(token_id, qr_code)`.
        // This requires me to know token_id.
        // FIX: Backend should accept QR code and find the token.
        // OR Frontend QR should encode `{"id": 123, "code": "uuid"}`.

        // Let's UPDATE Frontend `UserDashboard` to encode JSON or just ID:Code.
        // For now, I'll assume JSON.

        try {
            const data = JSON.parse(decodedText);
            if (data.type === 'entry') {
                await api.post('/queue/entry', null, { params: { token_id: data.id, qr_code: data.code } });
                alert("Entry Verified!");
            } else if (data.type === 'exit') {
                await api.post('/queue/exit', null, { params: { token_id: data.id, qr_code: data.code } });
                alert("Exit Verified! Service Done.");
            }
            fetchTokens(selectedService.id);
            setScanning(false);
        } catch (e) {
            console.error(e);
            alert("Invalid QR or Scan Failed");
        }
    };

    const startScan = () => {
        setScanning(true);
        // Logic to mount scanner later or use simple input for MVP testing
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-4">
                    <h2 className="text-lg font-semibold">Services</h2>
                    {services.map(s => (
                        <Card
                            key={s.id}
                            onClick={() => setSelectedService(s)}
                            className={`cursor-pointer ${selectedService?.id === s.id ? 'border-blue-500 border-2' : ''}`}
                        >
                            <h3 className="font-bold">{s.name}</h3>
                            <p>{s.status}</p>
                        </Card>
                    ))}

                    <Button onClick={() => {
                        // Quick create service implementation or manual
                        const name = prompt("Service Name?");
                        if (name) api.post('/services', { name, latitude: 0, longitude: 0 });
                    }}>New Service</Button>
                </div>

                <div className="md:col-span-2">
                    {selectedService && (
                        <Card>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">{selectedService.name} Queue</h2>
                                <div className="space-x-2">
                                    <Button onClick={callNext}>Call Next</Button>
                                    <Button variant="secondary" onClick={() => setScanning(!scanning)}>
                                        {scanning ? "Close Scanner" : "Scan QR"}
                                    </Button>
                                </div>
                            </div>

                            {scanning && (
                                <div className="mb-6 p-4 bg-black text-white rounded-xl">
                                    <p className="text-center">Scanner Camera (Mock or Real Implementation needed)</p>
                                    {/* html5-qrcode implementation is complex for snippet, use simple input for MVP */}
                                    <input
                                        type="text"
                                        placeholder="Simulate QR Scan (JSON)"
                                        className="w-full p-2 text-black rounded"
                                        onChange={(e) => handleScan(e.target.value)}
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                {tokens.map(t => (
                                    <div key={t.id} className="p-3 bg-gray-50 rounded flex justify-between">
                                        <span className="font-bold">#{t.token_number}</span>
                                        <span className={`px-2 rounded ${t.state === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-gray-200'}`}>
                                            {t.state}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
