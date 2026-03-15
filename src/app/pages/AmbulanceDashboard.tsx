import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  Heart, 
  Ambulance, 
  LogOut,
  CheckCircle,
  XCircle,
  MapPin,
  Navigation,
  User,
  Phone,
  Clock,
  AlertTriangle,
  Building2,
  Truck
} from 'lucide-react';
import { EmergencyMap } from '../components/EmergencyMap';
import { auth } from '../utils/supabase';
import { api } from '../utils/api';
import { toast } from 'sonner';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';

export function AmbulanceDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const [assignedEmergency, setAssignedEmergency] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<[number, number]>([40.7128, -74.0060]);

  useEffect(() => {
    loadProfile();
    loadEmergencies();
    getCurrentLocation();

    // Poll for updates every 5 seconds
    const interval = setInterval(() => {
      loadEmergencies();
      updateLocation();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(newLocation);
        },
        (error) => {
          // Silently handle location error - use default location
          console.log('Using default location');
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  };

  const updateLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const newLocation: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentLocation(newLocation);

          const token = localStorage.getItem('accessToken');
          if (token) {
            await api.updateLocation(token, {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          }
        },
        (error) => {
          // Silently handle location error
          console.log('Could not update location');
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  };

  const loadProfile = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/');
      return;
    }

    try {
      // Try to get profile from auth metadata first
      const { data: userData } = await auth.getUser(token);
      if (userData?.user?.user_metadata) {
        setProfile({
          userId: userData.user.id, // Add userId from auth
          name: userData.user.user_metadata.name,
          email: userData.user.email,
          ambulanceNumber: userData.user.user_metadata.ambulanceNumber,
          phone: userData.user.user_metadata.phone,
          role: userData.user.user_metadata.role,
          available: true, // default to available
        });
      }
      
      // Optionally try to get extended profile from API
      const result = await api.getProfile(token);
      if (result.profile && !result.error) {
        setProfile(result.profile);
      }
    } catch (error) {
      // Silently handle error
    }
  };

  const loadEmergencies = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.getAllEmergencies(token);
      if (result.emergencies && !result.error) {
        setEmergencies(result.emergencies);
        
        // Find assigned emergency
        const assigned = result.emergencies.find((e: any) => 
          e.ambulanceId === profile?.userId && ['assigned', 'enroute', 'arrived', 'transporting', 'delivered'].includes(e.status)
        );
        setAssignedEmergency(assigned || null);
      }
    } catch (error) {
      // Silently handle error
    }
  };

  const handleAcceptEmergency = async (emergencyId: string) => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.acceptEmergency(token, emergencyId);
      if (result.error) {
        toast.error('Failed to accept emergency: ' + result.error);
      } else {
        toast.success('Emergency accepted! Navigate to patient location.');
        loadEmergencies();
      }
    } catch (error: any) {
      toast.error('Error accepting emergency: ' + error.message);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!assignedEmergency) return;
    
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.updateEmergencyStatus(token, {
        emergencyId: assignedEmergency.emergencyId,
        status,
        ambulanceLocation: {
          latitude: currentLocation[0],
          longitude: currentLocation[1],
        }
      });

      if (result.error) {
        toast.error('Failed to update status: ' + result.error);
      } else {
        if (status === 'completed') {
          toast.success('✅ Emergency completed! You are now available for new requests.');
        } else {
          toast.success('Status updated successfully!');
        }
        loadEmergencies();
        loadProfile(); // Reload profile to update availability status
      }
    } catch (error: any) {
      toast.error('Error updating status: ' + error.message);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    localStorage.removeItem('accessToken');
    navigate('/');
  };

  const pendingEmergencies = emergencies.filter(e => e.status === 'pending' && !e.ambulanceId);

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'assigned': return 15;
      case 'enroute': return 30;
      case 'arrived': return 50;
      case 'transporting': return 70;
      case 'delivered': return 90;
      case 'completed': return 100;
      default: return 0;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-10 dark:bg-gray-950/90 dark:border-blue-900/30">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" variant="ambulance" showText={true} />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="text-right">
              <p className="text-sm font-semibold dark:text-gray-100">{profile?.ambulanceNumber}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{profile?.driverName}</p>
            </div>
            <Badge className={profile?.available ? 'bg-green-500' : 'bg-red-500'}>
              {profile?.available ? 'Available' : 'On Duty'}
            </Badge>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Assigned Emergency */}
        {assignedEmergency && (
          <Card className="backdrop-blur-sm bg-gradient-to-r from-blue-500/10 to-purple-500/10 shadow-xl border-blue-200 mb-8 dark:bg-gradient-to-r dark:from-blue-900/20 dark:to-purple-900/20 dark:border-blue-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="dark:text-gray-200">Current Assignment</span>
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Navigate to patient location</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Status Progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold dark:text-gray-200">Emergency Status</p>
                  <Badge className="bg-blue-500">{assignedEmergency.status}</Badge>
                </div>
                <Progress value={getProgressValue(assignedEmergency.status)} className="h-2" />
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Emergency Type</p>
                  <p className="font-semibold text-lg dark:text-gray-200">{assignedEmergency.emergencyType}</p>
                  <Badge className={
                    assignedEmergency.severity === 'critical' ? 'bg-red-500 mt-2' :
                    assignedEmergency.severity === 'high' ? 'bg-orange-500 mt-2' :
                    'bg-yellow-500 mt-2'
                  }>
                    {assignedEmergency.severity}
                  </Badge>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Patient</p>
                  </div>
                  <p className="font-semibold dark:text-gray-200">{assignedEmergency.patientName}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Blood: {assignedEmergency.bloodGroup}</p>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Phone className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Contact</p>
                  </div>
                  <p className="font-semibold dark:text-gray-200">{assignedEmergency.patientPhone}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 w-full"
                    onClick={() => window.open(`tel:${assignedEmergency.patientPhone}`)}
                  >
                    Call Patient
                  </Button>
                </div>
              </div>

              {/* Allergies & Conditions */}
              {(assignedEmergency.allergies?.length > 0 || assignedEmergency.medicalConditions?.length > 0) && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <p className="font-semibold text-red-600 dark:text-red-400">Medical Information</p>
                  </div>
                  
                  {assignedEmergency.allergies?.length > 0 && (
                    <div className="mb-2">
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">Allergies:</p>
                      <div className="flex flex-wrap gap-1">
                        {assignedEmergency.allergies.map((allergy: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="bg-white dark:bg-gray-800">
                            {allergy}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {assignedEmergency.medicalConditions?.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">Conditions:</p>
                      <div className="flex flex-wrap gap-1">
                        {assignedEmergency.medicalConditions.map((condition: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="bg-white dark:bg-gray-800">
                            {condition}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              {assignedEmergency.notes && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-400 mb-1">Additional Notes</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">{assignedEmergency.notes}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                {assignedEmergency.status === 'assigned' && (
                  <Button
                    onClick={() => handleUpdateStatus('enroute')}
                    className="bg-gradient-to-r from-blue-500 to-blue-600"
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    Enroute to Patient
                  </Button>
                )}
                {assignedEmergency.status === 'enroute' && (
                  <Button
                    onClick={() => handleUpdateStatus('arrived')}
                    className="bg-gradient-to-r from-purple-500 to-purple-600"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Arrived at Scene
                  </Button>
                )}
                {assignedEmergency.status === 'arrived' && (
                  <Button
                    onClick={() => handleUpdateStatus('transporting')}
                    className="bg-gradient-to-r from-orange-500 to-orange-600"
                  >
                    <Truck className="w-4 h-4 mr-2" />
                    Transporting to Hospital
                  </Button>
                )}
                {assignedEmergency.status === 'transporting' && (
                  <Button
                    onClick={() => handleUpdateStatus('delivered')}
                    className="bg-gradient-to-r from-teal-500 to-teal-600"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Arrived at Hospital
                  </Button>
                )}
                {assignedEmergency.status === 'delivered' && (
                  <Button
                    onClick={() => handleUpdateStatus('completed')}
                    className="bg-gradient-to-r from-green-500 to-green-600"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Complete Handover
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => navigate(`/tracking/${assignedEmergency.emergencyId}`)}
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  View Full Map
                </Button>
              </div>

              {/* Map Preview */}
              <div className="h-64 rounded-lg overflow-hidden">
                <EmergencyMap
                  center={currentLocation}
                  markers={[
                    {
                      position: currentLocation,
                      label: 'Your Location',
                      type: 'ambulance'
                    },
                    {
                      position: [assignedEmergency.latitude, assignedEmergency.longitude],
                      label: 'Patient Location',
                      type: 'patient'
                    },
                    // Show hospital location when transporting or delivered
                    ...(['transporting', 'delivered'].includes(assignedEmergency.status) ? [{
                      position: [assignedEmergency.latitude + 0.02, assignedEmergency.longitude + 0.02] as [number, number],
                      label: 'Hospital Destination',
                      type: 'hospital' as const
                    }] : [])
                  ]}
                  showRoutes={true}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Available Emergencies */}
        <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-blue-100 dark:bg-gray-800/80 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ambulance className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="dark:text-gray-200">Available Emergency Requests</span>
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              {assignedEmergency 
                ? 'Complete your current assignment before accepting new requests' 
                : 'Accept emergency requests in your area'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingEmergencies.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">No pending emergency requests</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">You'll be notified when new requests arrive</p>
                </div>
              ) : (
                pendingEmergencies.map((emergency) => (
                  <div
                    key={emergency.emergencyId}
                    className="p-4 rounded-lg border border-pink-100 dark:border-pink-900/30 bg-gradient-to-r from-pink-50 to-red-50 dark:from-pink-900/10 dark:to-red-900/10"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className="bg-yellow-500">New Request</Badge>
                          <Badge variant="outline" className={
                            emergency.severity === 'critical' ? 'border-red-500 text-red-500' :
                            emergency.severity === 'high' ? 'border-orange-500 text-orange-500' :
                            'border-yellow-500 text-yellow-500'
                          }>
                            {emergency.severity}
                          </Badge>
                          <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                            <Clock className="w-3 h-3" />
                            {new Date(emergency.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                        <h3 className="font-semibold text-lg mb-1 dark:text-gray-200">{emergency.emergencyType}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{emergency.notes}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Patient</p>
                        <p className="font-semibold dark:text-gray-200">{emergency.patientName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Blood Group</p>
                        <p className="font-semibold dark:text-gray-200">{emergency.bloodGroup}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Distance</p>
                        <p className="font-semibold text-blue-600 dark:text-blue-400">~5 km</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAcceptEmergency(emergency.emergencyId)}
                        disabled={!!assignedEmergency}
                        className="bg-gradient-to-r from-green-500 to-green-600"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/tracking/${emergency.emergencyId}`)}
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        View Location
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}