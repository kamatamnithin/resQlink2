import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Heart, Ambulance, Hospital, MapPin, Clock, Shield, Zap, Activity, Users } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';

export function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-pink-100 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Logo size="sm" variant="default" showText={true} />
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button variant="ghost" onClick={() => navigate('/')}>
                Sign In
              </Button>
              <Button
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                onClick={() => navigate('/signup')}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-br from-orange-50 via-white to-red-50 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden opacity-10">
          <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-orange-500 to-red-500 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-red-500 to-orange-500 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Faster Response,{' '}
                <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Lives Saved
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                ResQLink connects patients, hospitals, and ambulances 
                in real-time to reduce emergency response time and save lives.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={() => navigate('/signup')}
                  size="lg"
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-lg px-8"
                >
                  Get Started Now
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  className="border-orange-300 text-orange-600 hover:bg-orange-50 text-lg px-8"
                >
                  Learn More
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12">
                <div>
                  <p className="text-3xl font-bold text-orange-600">60%</p>
                  <p className="text-sm text-gray-600">Faster Response</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-600">24/7</p>
                  <p className="text-sm text-gray-600">Support</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-600">100+</p>
                  <p className="text-sm text-gray-600">Hospitals</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1697952431905-9c8d169d9d2b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyZ2VuY3klMjBtZWRpY2FsJTIwYW1idWxhbmNlJTIwaG9zcGl0YWx8ZW58MXx8fHwxNzczNDYxNjA5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Emergency Medical Services"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
              </div>
              
              {/* Floating Cards */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Activity className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Real-time Tracking</p>
                    <p className="text-sm text-gray-500">Live GPS Updates</p>
                  </div>
                </div>
              </div>

              <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold">AI Predictions</p>
                    <p className="text-sm text-gray-500">Smart Matching</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              How <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">ResQLink</span> Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Three interconnected platforms working together to save lives in emergency situations
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Patient Platform */}
            <Card className="border-2 border-orange-200 hover:border-orange-400 transition-all hover:shadow-xl">
              <CardHeader>
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center mb-4">
                  <Heart className="w-7 h-7 text-white fill-white" />
                </div>
                <CardTitle className="text-2xl">For Patients</CardTitle>
                <CardDescription>Quick emergency assistance at your fingertips</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Zap className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">One-tap SOS emergency button</p>
                </div>
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Real-time ambulance tracking</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Activity className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Automatic medical data sharing</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">ETA updates and notifications</p>
                </div>
              </CardContent>
            </Card>

            {/* Hospital Platform */}
            <Card className="border-2 border-green-200 hover:border-green-400 transition-all hover:shadow-xl">
              <CardHeader>
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center mb-4">
                  <Hospital className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-2xl">For Hospitals</CardTitle>
                <CardDescription>Efficient emergency case management</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Activity className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Real-time emergency requests</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Users className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Bed capacity management</p>
                </div>
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Track incoming ambulances</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Shield className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Patient pre-arrival data</p>
                </div>
              </CardContent>
            </Card>

            {/* Ambulance Platform */}
            <Card className="border-2 border-blue-200 hover:border-blue-400 transition-all hover:shadow-xl">
              <CardHeader>
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                  <Ambulance className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-2xl">For Ambulances</CardTitle>
                <CardDescription>Smart routing and navigation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Zap className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Instant emergency assignments</p>
                </div>
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">GPS navigation to patient</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Hospital className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">AI-suggested hospitals</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Activity className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600">Patient vitals logging</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">
                Powered by <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Advanced Technology</span>
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Our intelligent algorithms predict the best hospital match based on patient condition, 
                location, bed availability, and specialist expertise.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Real-time GPS Tracking</h3>
                    <p className="text-gray-600">Track ambulances with OpenStreetMap integration</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Secure Data Sharing</h3>
                    <p className="text-gray-600">HIPAA-compliant patient information exchange</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Instant Notifications</h3>
                    <p className="text-gray-600">Real-time updates for all stakeholders</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1765233181361-a11f1e5b3c69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJhbWVkaWMlMjBlbWVyZ2VuY3klMjByZXNwb25zZSUyMHRlYW18ZW58MXx8fHwxNzczNDYxNjA5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Emergency Response Team"
                className="rounded-xl shadow-lg w-full h-64 object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1764885517847-79d62138cc58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3NwaXRhbCUyMGhlYWx0aGNhcmUlMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc3MzM5NjE0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Hospital Technology"
                className="rounded-xl shadow-lg w-full h-64 object-cover mt-8"
              />
              <img
                src="https://images.unsplash.com/photo-1764347923709-fc48487f2486?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxHUFMlMjBuYXZpZ2F0aW9uJTIwbWFwJTIwdHJhY2tpbmd8ZW58MXx8fHwxNzczNDYxNjEwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="GPS Tracking"
                className="rounded-xl shadow-lg w-full h-64 object-cover col-span-2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-orange-600 to-red-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Save Lives?</h2>
          <p className="text-xl mb-8 text-orange-100 max-w-2xl mx-auto">
            Join thousands of healthcare providers, ambulance services, and patients using ResQLink 
            to reduce emergency response times.
          </p>
          <Button 
            onClick={() => navigate('/signup')}
            size="lg"
            className="bg-white text-orange-600 hover:bg-gray-100 text-lg px-8"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-gray-900 text-gray-400">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center mb-4">
            <Logo size="sm" variant="default" showText={true} />
          </div>
          <p className="text-sm">
            © 2026 ResQLink. Emergency Response Platform.
          </p>
          <p className="text-xs mt-2">
            For life-threatening emergencies, always call 911 immediately.
          </p>
        </div>
      </footer>
    </div>
  );
}