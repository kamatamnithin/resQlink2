import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Progress } from '../components/ui/progress';
import { 
  Heart, 
  MapPin, 
  Navigation, 
  Clock,
  Ambulance,
  Hospital,
  AlertCircle,
  Activity,
  Home,
  User,
  Phone,
  Droplet
} from 'lucide-react';
import { EmergencyMap } from '../components/EmergencyMap';
import { api } from '../utils/api';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { supabase } from '../utils/supabase';

export function PublicEmergencyTracking() {
  const { emergencyId } = useParams<{ emergencyId: string }>();
  const navigate = useNavigate();
  const [emergency, setEmergency] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmergency();
    
    // Poll for updates every 3 seconds
    const interval = setInterval(() => {
      loadEmergency();
    }, 3000);

    return () => clearInterval(interval);
  }, [emergencyId]);

  const loadEmergency = async () => {
    try {
      // Access public emergency data without authentication
      const { data, error } = await api
        .from('kv_store_1a9f2f97')
        .select('value')
        .eq('key', `emergency:${emergencyId}`)
        .maybeSingle();

      if (error) {
        setLoading(false);
        return;
      }

      if (data?.value) {
        setEmergency(data.value);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'assigned': return 'bg-blue-500';
      case 'enroute': return 'bg-purple-500';
      case 'arrived': return 'bg-green-500';
      case 'transporting': return 'bg-indigo-500';
      case 'delivered': return 'bg-teal-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'pending': return 10;
      case 'assigned': return 25;
      case 'enroute': return 40;
      case 'arrived': return 55;
      case 'transporting': return 75;
      case 'delivered': return 90;
      case 'completed': return 100;
      default: return 0;
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'pending': return 'Searching for nearby ambulance...';
      case 'assigned': return 'Ambulance has been assigned';
      case 'enroute': return 'Ambulance is on the way to patient';
      case 'arrived': return 'Ambulance has reached the patient';
      case 'transporting': return 'Patient is being transported to hospital';
      case 'delivered': return 'Patient has been delivered to hospital';
      case 'completed': return 'Emergency completed successfully';
      default: return 'Unknown status';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-12 h-12 text-pink-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading emergency information...</p>
        </div>
      </div>
    );
  }

  if (!emergency) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-center mb-2">Emergency Not Found</h2>
            <p className="text-gray-600 text-center">
              The emergency you're trying to access doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const patientLocation: [number, number] = [emergency.latitude, emergency.longitude];
  const ambulanceLocation = emergency.ambulanceLocation 
    ? [emergency.ambulanceLocation.latitude, emergency.ambulanceLocation.longitude] as [number, number]
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-100 sticky top-0 z-10 dark:bg-gray-900/80 dark:border-gray-700">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" variant="patient" showText={true} />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button
              variant="outline"
              onClick={() => navigate('/')}
            >
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Alert Banner */}
          <Alert className="bg-gradient-to-r from-pink-500/10 to-red-500/10 border-pink-200">
            <AlertCircle className="h-4 w-4 text-pink-600" />
            <AlertDescription className="text-pink-900">
              You are viewing live emergency tracking for <strong>{emergency.patientName}</strong>. 
              This page updates automatically.
            </AlertDescription>
          </Alert>

          {/* Patient Information */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-pink-600" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold">{emergency.patientName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Blood Group</p>
                  <div className="flex items-center gap-2">
                    <Droplet className="w-4 h-4 text-red-600" />
                    <p className="font-semibold">{emergency.bloodGroup || 'Not specified'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Emergency Type</p>
                  <p className="font-semibold capitalize">{emergency.emergencyType?.replace(/-/g, ' ')}</p>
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
              </div>
            </CardContent>
          </Card>

          {/* Emergency Status */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-pink-600" />
                Emergency Status
              </CardTitle>
              <CardDescription>{getStatusMessage(emergency.status)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(emergency.status)}>
                  {getStatusLabel(emergency.status)}
                </Badge>
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Started {new Date(emergency.createdAt).toLocaleString()}
                </span>
              </div>
              <Progress value={getProgressValue(emergency.status)} className="h-2" />

              {/* Timeline */}
              <div className="mt-6">
                <h4 className="font-semibold mb-3">Timeline</h4>
                <div className="space-y-3">
                  {emergency.timeline?.map((event: any, index: number) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${getStatusColor(event.status)}`}></div>
                      <div>
                        <p className="font-medium capitalize">{event.status.replace(/-/g, ' ')}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(event.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live Map */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-pink-600" />
                Live Location Tracking
              </CardTitle>
              <CardDescription>
                {ambulanceLocation 
                  ? 'Tracking patient and ambulance in real-time' 
                  : 'Showing patient location'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96 rounded-lg overflow-hidden">
                <EmergencyMap
                  center={ambulanceLocation || patientLocation}
                  markers={[
                    {
                      position: patientLocation,
                      label: `Patient: ${emergency.patientName}`,
                      type: 'patient'
                    },
                    ...(ambulanceLocation ? [{
                      position: ambulanceLocation,
                      label: 'Ambulance',
                      type: 'ambulance' as const
                    }] : [])
                  ]}
                  showRadius={false}
                  showRoutes={!!ambulanceLocation}
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          {emergency.patientPhone && (
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-pink-600" />
                  Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Patient Phone</p>
                <a href={`tel:${emergency.patientPhone}`} className="font-semibold text-pink-600 hover:underline">
                  {emergency.patientPhone}
                </a>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}