import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  Heart, 
  ArrowLeft,
  MapPin,
  Clock,
  Navigation,
  Phone,
  MessageSquare,
  User,
  Droplet,
  AlertCircle,
  Building2,
  Truck
} from 'lucide-react';
import { EmergencyMap } from '../components/EmergencyMap';
import { api } from '../utils/api';

export function EmergencyTracking() {
  const navigate = useNavigate();
  const { emergencyId } = useParams();
  const [emergency, setEmergency] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hospitalLocation, setHospitalLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    loadEmergency();

    // Poll for updates every 3 seconds
    const interval = setInterval(() => {
      loadEmergency();
    }, 3000);

    return () => clearInterval(interval);
  }, [emergencyId]);

  const loadEmergency = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.getAllEmergencies(token);
      if (result.emergencies) {
        const found = result.emergencies.find((e: any) => e.emergencyId === emergencyId);
        setEmergency(found || null);
        
        // Load hospital location if hospital is assigned
        // For demo purposes, offset from patient location
        // In production, this would fetch from hospital profile
        if (found) {
          setHospitalLocation([found.latitude + 0.02, found.longitude + 0.02]);
        }
      }
    } catch (error) {
      console.error('Error loading emergency:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'pending': return 10;
      case 'assigned': return 20;
      case 'enroute': return 40;
      case 'arrived': return 60;
      case 'transporting': return 80;
      case 'delivered': return 95;
      case 'completed': return 100;
      default: return 0;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'assigned': return 'bg-blue-500';
      case 'enroute': return 'bg-purple-500';
      case 'arrived': return 'bg-green-500';
      case 'transporting': return 'bg-orange-500';
      case 'delivered': return 'bg-teal-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getETA = (status: string) => {
    switch (status) {
      case 'pending': return 'Dispatching ambulance...';
      case 'assigned': return '15-20 minutes';
      case 'enroute': return '10-15 minutes to patient';
      case 'arrived': return 'Ambulance at scene';
      case 'transporting': return '10-15 minutes to hospital';
      case 'delivered': return 'Patient at hospital';
      case 'completed': return 'Completed';
      default: return 'Calculating...';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading emergency details...</p>
        </div>
      </div>
    );
  }

  if (!emergency) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Emergency Not Found</h2>
            <p className="text-gray-600 mb-4">The emergency you're looking for doesn't exist.</p>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-pink-100 sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-red-500 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">
                Emergency Tracking
              </h1>
              <p className="text-xs text-gray-600">ID: {emergency.emergencyId.substring(0, 12)}...</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Emergency Info */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${emergency.status !== 'completed' ? 'animate-pulse' : ''} ${getStatusColor(emergency.status).replace('bg-', 'bg-')}`}></div>
                  Emergency Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={getStatusColor(emergency.status)}>
                      {getStatusLabel(emergency.status)}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="w-3 h-3" />
                      {new Date(emergency.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <Progress value={getProgressValue(emergency.status)} className="h-2" />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Navigation className="w-4 h-4 text-blue-600" />
                    <p className="font-semibold text-blue-900">Estimated Arrival</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">{getETA(emergency.status)}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-sm text-gray-700">Timeline</h3>
                  {emergency.timeline.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(item.status).replace('bg-', 'bg-')}`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize">{item.status}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Patient Info */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-pink-600" />
                  Patient Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{emergency.patientName}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="font-semibold">{emergency.patientPhone}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <Droplet className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Blood Group</p>
                    <p className="font-semibold">{emergency.bloodGroup}</p>
                  </div>
                </div>

                {emergency.allergies && emergency.allergies.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Allergies</p>
                    <div className="flex flex-wrap gap-1">
                      {emergency.allergies.map((allergy: string, idx: number) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {allergy}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {emergency.medicalConditions && emergency.medicalConditions.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Medical Conditions</p>
                    <div className="flex flex-wrap gap-1">
                      {emergency.medicalConditions.map((condition: string, idx: number) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Emergency Details */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-pink-600" />
                  Emergency Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Type</p>
                  <p className="font-semibold">{emergency.emergencyType}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Severity</p>
                  <Badge className={
                    emergency.severity === 'critical' ? 'bg-red-500' :
                    emergency.severity === 'high' ? 'bg-orange-500' :
                    'bg-yellow-500'
                  }>
                    {emergency.severity}
                  </Badge>
                </div>

                {emergency.notes && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Notes</p>
                    <p className="text-sm bg-gray-50 rounded p-2">{emergency.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => window.open(`tel:${emergency.patientPhone}`)}
              >
                <Phone className="w-4 h-4 mr-2" />
                Call
              </Button>
              <Button
                className="flex-1"
                variant="outline"
                onClick={() => navigate(`/chat/${emergency.emergencyId}`)}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Chat
              </Button>
            </div>
          </div>

          {/* Right Column - Map */}
          <div className="lg:col-span-2">
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-pink-600" />
                  Live Location Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[calc(100vh-16rem)] rounded-lg overflow-hidden">
                  <EmergencyMap
                    center={[emergency.latitude, emergency.longitude]}
                    markers={[
                      {
                        position: [emergency.latitude, emergency.longitude],
                        label: `Patient - ${emergency.patientName}`,
                        type: 'patient'
                      },
                      ...(emergency.ambulanceLocation ? [{
                        position: [
                          emergency.ambulanceLocation.latitude,
                          emergency.ambulanceLocation.longitude
                        ] as [number, number],
                        label: 'Ambulance',
                        type: 'ambulance' as const
                      }] : []),
                      ...(hospitalLocation ? [{
                        position: hospitalLocation,
                        label: 'Hospital',
                        type: 'hospital' as const
                      }] : [])
                    ]}
                    showRadius={true}
                    showRoutes={true}
                  />
                </div>

                {/* Map Legend */}
                <div className="mt-4 flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span>Patient</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span>Ambulance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span>Hospital</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}