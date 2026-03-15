import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Heart, User, Building2, Ambulance, Mail, Lock, Phone, Droplet } from 'lucide-react';
import { auth, supabase } from '../utils/supabase';
import { toast } from 'sonner';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion } from 'motion/react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { Card3D } from '../components/Card3D';

export function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState<'patient' | 'hospital' | 'ambulance'>('patient');
  const [loading, setLoading] = useState(false);

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Hospital fields
  const [hospitalName, setHospitalName] = useState('');

  // Ambulance fields
  const [ambulanceNumber, setAmbulanceNumber] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const metadata: any = {
        name,
        role,
      };

      if (role === 'patient') {
        metadata.phone = phone;
      } else if (role === 'hospital') {
        metadata.hospitalName = hospitalName;
      } else if (role === 'ambulance') {
        metadata.ambulanceNumber = ambulanceNumber;
        metadata.phone = phone;
      }

      const { data, error } = await auth.signUp(email, password, metadata);

      if (error) {
        toast.error('Signup failed: ' + error.message);
        setLoading(false);
        return;
      }

      if (data?.user?.identities?.length === 0) {
        toast.error('This email is already registered. Please sign in instead.');
        setLoading(false);
        return;
      }

      // Store additional profile data in database
      if (data?.user) {
        try {
          const profileData: any = {
            userId: data.user.id,
            email,
            name,
            role,
            createdAt: new Date().toISOString(),
          };

          // Add role-specific data
          if (role === 'patient') {
            profileData.phone = phone || '';
            profileData.bloodGroup = '';
            profileData.allergies = [];
            profileData.medicalConditions = [];
          } else if (role === 'hospital') {
            profileData.hospitalName = hospitalName || '';
            profileData.hospitalAddress = '';
            profileData.capacity = 100;
            profileData.icuBeds = 20;
            profileData.latitude = 0;
            profileData.longitude = 0;
          } else if (role === 'ambulance') {
            profileData.ambulanceNumber = ambulanceNumber || '';
            profileData.driverName = name;
            profileData.phone = phone || '';
            profileData.available = true;
            profileData.latitude = 0;
            profileData.longitude = 0;
          }

          await supabase.from('kv_store_1a9f2f97').upsert({
            key: `profile:${data.user.id}`,
            value: profileData
          });
        } catch (profileError) {
          console.log('Profile creation failed, but auth succeeded');
        }
      }

      // Check if email confirmation is required
      if (data?.user && !data.user.confirmed_at) {
        toast.success('Account created! Please check your email to confirm your account before signing in.');
      } else {
        toast.success('Account created successfully! You can now sign in.');
      }
      
      navigate('/');
    } catch (error: any) {
      toast.error('Signup error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedBackground
      imageUrl="https://images.unsplash.com/photo-1758206523688-ad896d538cf6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwdGVjaG5vbG9neSUyMGJsdWUlMjBsaWdodHxlbnwxfHx8fDE3NzM1NDM2MTJ8MA&ixlib=rb-4.1.0&q=80&w=1080"
      gradient="from-orange-50/95 via-white/90 to-red-50/95 dark:from-gray-900/95 dark:via-gray-800/95 dark:to-gray-900/95"
      particles={true}
    >
      <div className="min-h-screen flex">
        {/* Left Side - Signup Form */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
          <motion.div 
            className="absolute top-4 right-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <ThemeToggle />
          </motion.div>
          
          <div className="w-full max-w-2xl py-8">
            <motion.div 
              className="text-center mb-8"
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 100 }}
            >
              <div className="inline-flex items-center justify-center mb-4">
                <Logo size="lg" variant="patient" showText={false} />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
                Join ResQLink
              </h1>
              <p className="text-gray-600 dark:text-gray-400">Create your account to get started</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card3D intensity={15}>
                <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 shadow-xl border-orange-100 dark:border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-2xl dark:text-gray-200">Sign Up</CardTitle>
                    <CardDescription className="dark:text-gray-400">Choose your role and fill in the details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs value={role} onValueChange={(val) => setRole(val as any)} className="mb-6">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="patient" className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          Patient
                        </TabsTrigger>
                        <TabsTrigger value="hospital" className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          Hospital
                        </TabsTrigger>
                        <TabsTrigger value="ambulance" className="flex items-center gap-2">
                          <Ambulance className="w-4 h-4" />
                          Ambulance
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>

                    <form onSubmit={handleSignup} className="space-y-4">
                      {/* Common Fields */}
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          placeholder="Enter your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="password"
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      {/* Patient Specific Fields */}
                      {role === 'patient' && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                              <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                id="phone"
                                type="tel"
                                placeholder="Enter your phone number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="pl-10"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {/* Hospital Specific Fields */}
                      {role === 'hospital' && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="hospitalName">Hospital Name</Label>
                            <Input
                              id="hospitalName"
                              placeholder="Enter hospital name"
                              value={hospitalName}
                              onChange={(e) => setHospitalName(e.target.value)}
                              required
                            />
                          </div>
                        </>
                      )}

                      {/* Ambulance Specific Fields */}
                      {role === 'ambulance' && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="ambulanceNumber">Ambulance Number</Label>
                            <Input
                              id="ambulanceNumber"
                              placeholder="e.g., AMB-001"
                              value={ambulanceNumber}
                              onChange={(e) => setAmbulanceNumber(e.target.value)}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="phone">Contact Number</Label>
                            <div className="relative">
                              <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                id="phone"
                                type="tel"
                                placeholder="Enter contact number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="pl-10"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                        disabled={loading}
                      >
                        {loading ? 'Creating Account...' : 'Create Account'}
                      </Button>
                    </form>

                    <div className="mt-6 text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Already have an account?{' '}
                        <button
                          onClick={() => navigate('/')}
                          className="text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-semibold"
                        >
                          Sign In
                        </button>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Card3D>
            </motion.div>
          </div>
        </div>

        {/* Right Side - Information */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-orange-500 to-red-600 items-center justify-center p-12">
          <div className="max-w-lg text-white">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1615177393114-bd2917a4f74a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N0b3IlMjBtZWRpY2FsJTIwcHJvZmVzc2lvbmFsJTIwc3RldGhvc2NvcGV8ZW58MXx8fHwxNzczMzMzMjEzfDA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Medical Professional"
              className="rounded-2xl shadow-2xl mb-8 w-full object-cover h-96"
            />
            <h2 className="text-3xl font-bold mb-4">Join the Emergency Network</h2>
            <p className="text-orange-100 text-lg mb-6">
              Whether you're a patient, hospital, or ambulance service, ResQLink helps coordinate
              emergency response efficiently.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold">For Patients</h3>
                  <p className="text-orange-100 text-sm">Quick emergency SOS, real-time ambulance tracking</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold">For Hospitals</h3>
                  <p className="text-orange-100 text-sm">Monitor incoming emergencies, manage capacity</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <Ambulance className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold">For Ambulances</h3>
                  <p className="text-orange-100 text-sm">Receive assignments, navigate efficiently</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AnimatedBackground>
  );
}