import { useState, useEffect } from 'react';
import { useNavigate, NavigateFunction } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  LogOut, 
  User, 
  MapPin, 
  Clock, 
  AlertCircle, 
  Phone, 
  Bell,
  BellOff,
  Shield,
  ShieldOff,
  Droplet,
  Pill,
  Activity,
  History,
  MessageSquare
} from 'lucide-react';
import { EmergencyMap } from '../components/EmergencyMap';
import { auth } from '../utils/supabase';
import { api } from '../utils/api';
import { toast } from 'sonner';
import { ThemeToggle } from '../components/ThemeToggle';
import { FallDetectionAlert } from '../components/FallDetectionAlert';
import { useFallDetection } from '../hooks/useFallDetection';
import { notificationService } from '../utils/notifications';
import { EmergencyContactsManager } from '../components/EmergencyContactsManager';
import { Logo } from '../components/Logo';
import { motion } from 'motion/react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { SOSButton3D } from '../components/SOSButton3D';
import { Card3D } from '../components/Card3D';

export function PatientDashboard() {
  const navigate: NavigateFunction = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const [activeEmergency, setActiveEmergency] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [fallDetectionEnabled, setFallDetectionEnabled] = useState(false);

  // User location for emergency
  const [userLocation, setUserLocation] = useState<[number, number]>([40.7128, -74.0060]);

  // Fall detection hook
  const {
    isFallDetected,
    countdown,
    cancelFallDetection,
  } = useFallDetection({
    enabled: fallDetectionEnabled,
    onFallDetected: () => {
      toast.error('🚨 Fall detected! Emergency will be triggered in 3 seconds...');
    },
    onCountdownComplete: () => {
      handleSOSClick();
      toast.success('Emergency SOS activated automatically due to fall detection');
    },
  });

  useEffect(() => {
    loadProfile();
    loadEmergencies();
    getCurrentLocation();
    checkNotificationStatus();

    // Poll for updates every 5 seconds
    const interval = setInterval(() => {
      loadEmergencies();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Continuous location tracking during active emergency
  useEffect(() => {
    if (!activeEmergency) return;

    // Update location every 10 seconds during emergency
    const locationInterval = setInterval(() => {
      getCurrentLocation();
    }, 10000);

    return () => clearInterval(locationInterval);
  }, [activeEmergency]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          // Silently handle geolocation error - use default location
          console.log('Geolocation error:', error.message);
        },
        {
          enableHighAccuracy: true, // Enable high accuracy for better GPS
          timeout: 10000,
          maximumAge: 5000 // Allow cached position up to 5 seconds old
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
          name: userData.user.user_metadata.name,
          email: userData.user.email,
          phone: userData.user.user_metadata.phone,
          role: userData.user.user_metadata.role,
        });
      }
      
      // Optionally try to get extended profile from API
      const result = await api.getProfile(token);
      if (result.profile && !result.error) {
        setProfile(result.profile);
      }
    } catch (error) {
      // Silently handle error - profile will use auth metadata
    }
  };

  const loadEmergencies = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.getUserEmergencies(token);
      if (result.emergencies && !result.error) {
        setEmergencies(result.emergencies);
        
        // Find active emergency
        const active = result.emergencies.find((e: any) => 
          ['pending', 'assigned', 'enroute', 'arrived'].includes(e.status)
        );
        setActiveEmergency(active || null);
      }
    } catch (error) {
      // Silently handle error
    }
  };

  const handleSOSClick = async () => {
    if (activeEmergency) return; // Prevent multiple emergencies
    
    setLoading(true);
    const token = localStorage.getItem('accessToken')!;

    try {
      // Get fresh location before creating emergency
      await new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation([position.coords.latitude, position.coords.longitude]);
            resolve();
          },
          () => resolve(), // Continue with current location even if GPS fails
          { enableHighAccuracy: true, timeout: 5000 }
        );
      });

      const result = await api.createEmergency(token, {
        latitude: userLocation[0],
        longitude: userLocation[1],
        emergencyType: 'medical-emergency',
        severity: 'critical',
        notes: 'Emergency SOS activated',
      });

      if (result.error) {
        toast.error('Failed to create emergency: ' + result.error);
      } else {
        toast.success('🚨 Emergency activated! Help is on the way.');
        
        // Notify emergency contacts
        if (result.emergency?.emergencyId) {
          const notifyResult = await api.notifyEmergencyContacts(token, result.emergency.emergencyId);
          
          if (notifyResult.success && notifyResult.notified > 0) {
            toast.success(`✅ ${notifyResult.notified} emergency contact(s) have been notified`);
            
            // Show tracking link
            const trackingUrl = `${window.location.origin}/public-tracking/${result.emergency.emergencyId}`;
            console.log('📍 Share this tracking link with your contacts:', trackingUrl);
            toast.info('Emergency contacts can track your location in real-time', { duration: 5000 });
          }
        }
        
        loadEmergencies();
      }
    } catch (error: any) {
      toast.error('Error creating emergency: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    localStorage.removeItem('accessToken');
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'assigned': return 'bg-blue-500';
      case 'enroute': return 'bg-purple-500';
      case 'arrived': return 'bg-green-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'pending': return 20;
      case 'assigned': return 40;
      case 'enroute': return 60;
      case 'arrived': return 80;
      case 'completed': return 100;
      default: return 0;
    }
  };

  const checkNotificationStatus = () => {
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          setNotificationsEnabled(true);
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Fall Detection Alert */}
      <FallDetectionAlert
        isVisible={isFallDetected}
        countdown={countdown}
        onCancel={cancelFallDetection}
      />

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-100 sticky top-0 z-10 dark:bg-gray-950/90 dark:border-orange-900/30">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" variant="patient" showText={true} />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => {
                const hasPermission = await notificationService.requestPermission();
                if (hasPermission) {
                  setNotificationsEnabled(true);
                  toast.success('Notifications enabled!');
                } else {
                  toast.error('Notification permission denied');
                }
              }}
              title={notificationsEnabled ? 'Notifications enabled' : 'Enable notifications'}
            >
              {notificationsEnabled ? (
                <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <BellOff className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              )}
            </Button>
            <div className="text-right mr-2">
              <p className="text-sm font-semibold dark:text-gray-100">{profile?.name}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{profile?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - SOS Button & Profile */}
          <div className="space-y-6">
            {/* SOS Emergency Button */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100 dark:bg-gray-900/90 dark:border-pink-900/40">
              <CardContent className="p-8">
                <div className="text-center">
                  <h2 className="text-2xl font-bold mb-2 dark:text-gray-100">Emergency SOS</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">Press button in case of emergency</p>
                  
                  <button
                    onClick={handleSOSClick}
                    className="w-48 h-48 rounded-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 shadow-2xl transform hover:scale-105 transition-all duration-200 mx-auto flex items-center justify-center group relative overflow-hidden"
                    disabled={!!activeEmergency}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-ping rounded-full"></div>
                    <AlertCircle className="w-24 h-24 text-white relative z-10" />
                  </button>

                  {activeEmergency && (
                    <div className="mt-6">
                      <Badge className="bg-green-500 text-white">
                        Emergency Active
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Medical Profile */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100 dark:bg-gray-900/90 dark:border-pink-900/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                  Medical Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <Droplet className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Blood Group</p>
                    <p className="font-semibold dark:text-gray-100">{profile?.bloodGroup || 'Not set'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Pill className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Allergies</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile?.allergies && profile.allergies.length > 0 ? (
                        profile.allergies.map((allergy: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {allergy}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-sm dark:text-gray-300">None</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Medical Conditions</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile?.medicalConditions && profile.medicalConditions.length > 0 ? (
                        profile.medicalConditions.map((condition: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {condition}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-sm dark:text-gray-300">None</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Contact</p>
                    <p className="font-semibold dark:text-gray-100">{profile?.phone || 'Not set'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Contacts Manager */}
            <EmergencyContactsManager />
          </div>

          {/* Middle Column - Active Emergency & Map */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Emergency Status */}
            {activeEmergency && (
              <Card className="backdrop-blur-sm bg-gradient-to-r from-pink-500/10 to-red-500/10 shadow-xl border-pink-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    Active Emergency
                  </CardTitle>
                  <CardDescription>Help is on the way!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Emergency Type</p>
                      <p className="font-semibold dark:text-gray-100">{activeEmergency.emergencyType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Severity</p>
                      <Badge className={
                        activeEmergency.severity === 'critical' ? 'bg-red-500' :
                        activeEmergency.severity === 'high' ? 'bg-orange-500' :
                        'bg-yellow-500'
                      }>
                        {activeEmergency.severity}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Status</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getStatusColor(activeEmergency.status)}>
                        {getStatusLabel(activeEmergency.status)}
                      </Badge>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(activeEmergency.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <Progress value={getProgressValue(activeEmergency.status)} className="h-2" />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => navigate(`/tracking/${activeEmergency.emergencyId}`)}
                      className="bg-gradient-to-r from-pink-500 to-red-500"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      Track Ambulance
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/chat/${activeEmergency.emergencyId}`)}
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Chat
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Map */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100 dark:bg-gray-900/90 dark:border-pink-900/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                  Live Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96 rounded-lg overflow-hidden">
                  <EmergencyMap
                    center={userLocation}
                    markers={[
                      {
                        position: userLocation,
                        label: 'Your Location',
                        type: 'patient'
                      },
                      ...(activeEmergency?.ambulanceLocation ? [{
                        position: [
                          activeEmergency.ambulanceLocation.latitude,
                          activeEmergency.ambulanceLocation.longitude
                        ] as [number, number],
                        label: 'Ambulance',
                        type: 'ambulance' as const
                      }] : [])
                    ]}
                    showRadius={true}
                    showRoutes={!!activeEmergency?.ambulanceLocation}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Emergency History */}
            <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100 dark:bg-gray-900/90 dark:border-pink-900/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                  Emergency History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {emergencies.length === 0 ? (
                    <p className="text-gray-600 dark:text-gray-400 text-center py-4">No emergency history</p>
                  ) : (
                    emergencies.slice(0, 5).map((emergency) => (
                      <div
                        key={emergency.emergencyId}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(emergency.status)}`}></div>
                          <div>
                            <p className="font-semibold text-sm dark:text-gray-100">{emergency.emergencyType}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {new Date(emergency.createdAt).toLocaleDateString()} at{' '}
                              {new Date(emergency.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getStatusLabel(emergency.status)}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}