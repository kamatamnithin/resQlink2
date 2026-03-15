import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Loader2, Heart, Mail, Lock } from 'lucide-react';
import { auth } from '../utils/supabase';
import { toast } from 'sonner';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion } from 'motion/react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { Card3D } from '../components/Card3D';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await auth.signIn(email, password);
      
      if (error) {
        // Provide helpful message for email confirmation error
        if (error.message.includes('Email not confirmed')) {
          toast.error('Please confirm your email first. Check your inbox for the confirmation link, or disable email confirmation in Supabase settings for testing.');
        } else {
          toast.error('Login failed: ' + error.message);
        }
        setLoading(false);
        return;
      }

      if (data?.session?.access_token) {
        localStorage.setItem('accessToken', data.session.access_token);
        
        // Get user profile to determine role
        const { data: userData } = await auth.getUser(data.session.access_token);
        const role = userData?.user?.user_metadata?.role;
        
        toast.success('Login successful!');
        
        // Navigate based on role
        if (role === 'patient') {
          navigate('/patient');
        } else if (role === 'hospital') {
          navigate('/hospital');
        } else if (role === 'ambulance') {
          navigate('/ambulance');
        }
      }
    } catch (error: any) {
      toast.error('Login error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedBackground
      imageUrl="https://images.unsplash.com/photo-1747224317356-6dd1a4a078fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlJTIwZGlnaXRhbCUyMGludGVyZmFjZSUyMGZ1dHVyaXN0aWN8ZW58MXx8fHwxNzczNTQzNjEwfDA&ixlib=rb-4.1.0&q=80&w=1080"
      gradient="from-orange-50/95 via-white/90 to-red-50/95 dark:from-gray-900/95 dark:via-gray-800/95 dark:to-gray-900/95"
      particles={true}
    >
      <div className="min-h-screen flex items-center justify-center p-8">
        <motion.div 
          className="absolute top-4 right-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ThemeToggle />
        </motion.div>
        
        <div className="w-full max-w-md">
          <motion.div 
            className="text-center mb-8 cursor-pointer" 
            onClick={() => navigate('/')}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="inline-flex justify-center mb-4">
              <Logo size="lg" variant="patient" showText={false} />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              ResQLink
            </h1>
            <p className="text-gray-600 dark:text-gray-400">Emergency Response Platform</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card3D intensity={15}>
              <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 shadow-xl border-orange-100 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="text-2xl dark:text-gray-200">Welcome Back</CardTitle>
                  <CardDescription className="dark:text-gray-400">Sign in to your account to continue</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <motion.div 
                      className="space-y-2"
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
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
                    </motion.div>

                    <motion.div 
                      className="space-y-2"
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                    >
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="password"
                          type="password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10"
                          required
                        />
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                    >
                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 hover:scale-105 active:scale-95 transition-all"
                        disabled={loading}
                      >
                        {loading ? 'Signing in...' : 'Sign In'}
                      </Button>
                    </motion.div>
                  </form>

                  <motion.div 
                    className="mt-6 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Don't have an account?{' '}
                      <button
                        onClick={() => navigate('/signup')}
                        className="text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-semibold"
                      >
                        Sign Up
                      </button>
                    </p>
                  </motion.div>
                </CardContent>
              </Card>
            </Card3D>
          </motion.div>

          <motion.div 
            className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <p>Emergency? Call 911 immediately</p>
          </motion.div>
        </div>
      </div>
    </AnimatedBackground>
  );
}