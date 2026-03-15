import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { 
  Heart, 
  Building2, 
  Bed, 
  Activity, 
  LogOut,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Ambulance,
  MapPin,
  Plus,
  Minus,
  Save
} from 'lucide-react';
import { auth } from '../utils/supabase';
import { api } from '../utils/api';
import { toast } from 'sonner';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';

export function HospitalDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [editingCapacity, setEditingCapacity] = useState(false);
  const [tempCapacity, setTempCapacity] = useState<number>(0);
  const [tempIcuBeds, setTempIcuBeds] = useState<number>(0);
  const [tempAvailableBeds, setTempAvailableBeds] = useState<number>(0);
  const [tempAvailableIcu, setTempAvailableIcu] = useState<number>(0);

  useEffect(() => {
    loadProfile();
    loadEmergencies();
    loadAnalytics();

    // Poll for updates every 5 seconds
    const interval = setInterval(() => {
      loadEmergencies();
      loadAnalytics();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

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
        const initialProfile = {
          name: userData.user.user_metadata.name,
          email: userData.user.email,
          hospitalName: userData.user.user_metadata.hospitalName,
          role: userData.user.user_metadata.role,
        };
        setProfile(initialProfile);
      }
      
      // Optionally try to get extended profile from API
      const result = await api.getProfile(token);
      if (result.profile && !result.error) {
        setProfile(result.profile);
        // Set temp values for editing
        setTempCapacity(result.profile.capacity || 0);
        setTempIcuBeds(result.profile.icuBeds || 0);
        setTempAvailableBeds(result.profile.availableBeds || 0);
        setTempAvailableIcu(result.profile.availableIcu || 0);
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
      }
    } catch (error) {
      // Silently handle error
    }
  };

  const loadAnalytics = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const result = await api.getAnalytics(token);
      if (!result.error) {
        setAnalytics(result);
      }
    } catch (error) {
      // Silently handle error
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
      case 'transporting': return 'bg-orange-500';
      case 'delivered': return 'bg-teal-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const pendingEmergencies = emergencies.filter(e => e.status === 'pending');
  const activeEmergencies = emergencies.filter(e => ['assigned', 'enroute', 'arrived', 'transporting', 'delivered'].includes(e.status));
  const completedEmergencies = emergencies.filter(e => e.status === 'completed');

  const handleUpdateCapacity = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      // Update profile with new capacity data
      const result = await api.updateProfile(token, {
        capacity: tempCapacity,
        icuBeds: tempIcuBeds,
        availableBeds: tempAvailableBeds,
        availableIcu: tempAvailableIcu,
      });

      if (result.error) {
        toast.error('Failed to update capacity: ' + result.error);
      } else {
        toast.success('Bed capacity updated successfully!');
        setEditingCapacity(false);
        loadProfile();
      }
    } catch (error: any) {
      toast.error('Error updating capacity: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-10 dark:bg-gray-950/90 dark:border-green-900/30">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="sm" variant="hospital" showText={true} />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/analytics')}
            >
              <TrendingUp className="w-4 h-4" />
            </Button>
            <div className="text-right">
              <p className="text-sm font-semibold dark:text-gray-100">{profile?.hospitalName}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{profile?.name}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-green-100 dark:bg-gray-900/90 dark:border-green-900/40">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Beds</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{profile?.capacity || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Available: {profile?.availableBeds || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Bed className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-green-100 dark:bg-gray-900/90 dark:border-green-900/40">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">ICU Beds</p>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{profile?.icuBeds || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Available: {profile?.availableIcu || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-green-100 dark:bg-gray-900/90 dark:border-green-900/40">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Active Cases</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{activeEmergencies.length}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Ambulance className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-green-100 dark:bg-gray-900/90 dark:border-green-900/40">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Cases</p>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{analytics?.totalEmergencies || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bed Capacity Management */}
        <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-green-100 mb-8 dark:bg-gray-900/90 dark:border-green-900/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Bed className="w-5 h-5 text-green-600 dark:text-green-400" />
                  Bed Capacity Management
                </CardTitle>
                <CardDescription className="dark:text-gray-400">Update available bed capacity in real-time</CardDescription>
              </div>
              {!editingCapacity ? (
                <Button
                  onClick={() => setEditingCapacity(true)}
                  className="bg-gradient-to-r from-green-500 to-teal-500"
                >
                  Edit Capacity
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingCapacity(false);
                      setTempCapacity(profile?.capacity || 0);
                      setTempIcuBeds(profile?.icuBeds || 0);
                      setTempAvailableBeds(profile?.availableBeds || 0);
                      setTempAvailableIcu(profile?.availableIcu || 0);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateCapacity}
                    className="bg-gradient-to-r from-green-500 to-teal-500"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* General Beds */}
              <div className="space-y-4 p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
                <h3 className="font-semibold text-lg dark:text-gray-200">General Beds</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="dark:text-gray-300">Total Capacity</Label>
                    {editingCapacity ? (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempCapacity(Math.max(0, tempCapacity - 10))}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          value={tempCapacity}
                          onChange={(e) => setTempCapacity(parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempCapacity(tempCapacity + 10)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">{profile?.capacity || 0}</p>
                    )}
                  </div>
                  <div>
                    <Label className="dark:text-gray-300">Currently Available</Label>
                    {editingCapacity ? (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempAvailableBeds(Math.max(0, tempAvailableBeds - 1))}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          value={tempAvailableBeds}
                          onChange={(e) => setTempAvailableBeds(parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempAvailableBeds(Math.min(tempCapacity, tempAvailableBeds + 1))}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">{profile?.availableBeds || 0}</p>
                    )}
                  </div>
                  {!editingCapacity && (
                    <div className="pt-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="dark:text-gray-400">Occupancy</span>
                        <span className="font-semibold dark:text-gray-200">
                          {profile?.capacity ? Math.round(((profile.capacity - (profile.availableBeds || 0)) / profile.capacity) * 100) : 0}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-teal-500 transition-all"
                          style={{
                            width: `${profile?.capacity ? ((profile.capacity - (profile.availableBeds || 0)) / profile.capacity) * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ICU Beds */}
              <div className="space-y-4 p-4 bg-teal-50 dark:bg-teal-900/10 rounded-lg">
                <h3 className="font-semibold text-lg dark:text-gray-200">ICU Beds</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="dark:text-gray-300">Total ICU Capacity</Label>
                    {editingCapacity ? (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempIcuBeds(Math.max(0, tempIcuBeds - 5))}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          value={tempIcuBeds}
                          onChange={(e) => setTempIcuBeds(parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempIcuBeds(tempIcuBeds + 5)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-2">{profile?.icuBeds || 0}</p>
                    )}
                  </div>
                  <div>
                    <Label className="dark:text-gray-300">Currently Available</Label>
                    {editingCapacity ? (
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempAvailableIcu(Math.max(0, tempAvailableIcu - 1))}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          value={tempAvailableIcu}
                          onChange={(e) => setTempAvailableIcu(parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setTempAvailableIcu(Math.min(tempIcuBeds, tempAvailableIcu + 1))}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-2">{profile?.availableIcu || 0}</p>
                    )}
                  </div>
                  {!editingCapacity && (
                    <div className="pt-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="dark:text-gray-400">Occupancy</span>
                        <span className="font-semibold dark:text-gray-200">
                          {profile?.icuBeds ? Math.round(((profile.icuBeds - (profile.availableIcu || 0)) / profile.icuBeds) * 100) : 0}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all"
                          style={{
                            width: `${profile?.icuBeds ? ((profile.icuBeds - (profile.availableIcu || 0)) / profile.icuBeds) * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hospital Info Card */}
        <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-green-100 mb-8 dark:bg-gray-800/80 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="dark:text-gray-200">Hospital Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Hospital Name</p>
                <p className="font-semibold text-lg dark:text-gray-200">{profile?.hospitalName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Address</p>
                <p className="font-semibold dark:text-gray-200">{profile?.hospitalAddress}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Contact Person</p>
                <p className="font-semibold dark:text-gray-200">{profile?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                <p className="font-semibold dark:text-gray-200">{profile?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Requests */}
        <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-green-100 dark:bg-gray-800/80 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              <span className="dark:text-gray-200">Emergency Requests</span>
            </CardTitle>
            <CardDescription className="dark:text-gray-400">Monitor and manage incoming emergency cases</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="pending">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="pending">
                  Pending ({pendingEmergencies.length})
                </TabsTrigger>
                <TabsTrigger value="active">
                  Active ({activeEmergencies.length})
                </TabsTrigger>
                <TabsTrigger value="completed">
                  Completed ({completedEmergencies.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-3">
                {pendingEmergencies.length === 0 ? (
                  <p className="text-center text-gray-600 dark:text-gray-400 py-8">No pending emergencies</p>
                ) : (
                  pendingEmergencies.map((emergency) => (
                    <div
                      key={emergency.emergencyId}
                      className="p-4 rounded-lg border border-pink-100 dark:border-pink-900/30 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className="bg-yellow-500">Pending</Badge>
                            <Badge variant="outline" className={
                              emergency.severity === 'critical' ? 'border-red-500 text-red-500' :
                              emergency.severity === 'high' ? 'border-orange-500 text-orange-500' :
                              'border-yellow-500 text-yellow-500'
                            }>
                              {emergency.severity}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-lg dark:text-gray-200">{emergency.emergencyType}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{emergency.notes}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Patient</p>
                          <p className="font-semibold dark:text-gray-200">{emergency.patientName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Blood Group</p>
                          <p className="font-semibold dark:text-gray-200">{emergency.bloodGroup}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Contact</p>
                          <p className="font-semibold dark:text-gray-200">{emergency.patientPhone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Time</p>
                          <p className="font-semibold dark:text-gray-200">{new Date(emergency.createdAt).toLocaleTimeString()}</p>
                        </div>
                      </div>

                      {emergency.allergies && emergency.allergies.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Allergies</p>
                          <div className="flex flex-wrap gap-1">
                            {emergency.allergies.map((allergy: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-xs bg-red-50 dark:bg-red-900/20">
                                {allergy}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {emergency.medicalConditions && emergency.medicalConditions.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Medical Conditions</p>
                          <div className="flex flex-wrap gap-1">
                            {emergency.medicalConditions.map((condition: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-xs bg-blue-50 dark:bg-blue-900/20">
                                {condition}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Button
                        size="sm"
                        onClick={() => navigate(`/tracking/${emergency.emergencyId}`)}
                        className="bg-gradient-to-r from-pink-500 to-red-500"
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        View on Map
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="active" className="space-y-3">
                {activeEmergencies.length === 0 ? (
                  <p className="text-center text-gray-600 dark:text-gray-400 py-8">No active emergencies</p>
                ) : (
                  activeEmergencies.map((emergency) => (
                    <div
                      key={emergency.emergencyId}
                      className="p-4 rounded-lg border border-pink-100 dark:border-pink-900/30 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/10 dark:to-purple-900/10 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getStatusColor(emergency.status)}>
                              {getStatusLabel(emergency.status)}
                            </Badge>
                            <Badge variant="outline">{emergency.severity}</Badge>
                            <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                              <Clock className="w-3 h-3" />
                              {new Date(emergency.createdAt).toLocaleTimeString()}
                            </div>
                          </div>
                          <h3 className="font-semibold text-lg dark:text-gray-200">{emergency.emergencyType}</h3>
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
                          <p className="text-xs text-gray-600 dark:text-gray-400">ETA</p>
                          <p className="font-semibold text-green-600 dark:text-green-400">15-20 min</p>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => navigate(`/tracking/${emergency.emergencyId}`)}
                        className="bg-gradient-to-r from-pink-500 to-red-500"
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        Track Ambulance
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="completed" className="space-y-3">
                {completedEmergencies.length === 0 ? (
                  <p className="text-center text-gray-600 dark:text-gray-400 py-8">No completed emergencies</p>
                ) : (
                  completedEmergencies.slice(0, 10).map((emergency) => (
                    <div
                      key={emergency.emergencyId}
                      className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className="bg-gray-500">Completed</Badge>
                            <h3 className="font-semibold dark:text-gray-200">{emergency.emergencyType}</h3>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{emergency.patientName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(emergency.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            {new Date(emergency.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}