import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Heart, 
  ArrowLeft,
  TrendingUp,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  Calendar,
  Target
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { api } from '../utils/api';
import { ThemeToggle } from '../components/ThemeToggle';

export function Analytics() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/');
      return;
    }

    try {
      const result = await api.getAnalytics(token);
      setAnalytics(result);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const emergencyTypeData = Object.entries(analytics?.typeDistribution || {}).map(([name, value]) => ({
    name: name.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
    value
  }));

  const dailyData = Object.entries(analytics?.dailyEmergencies || {}).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    emergencies: count
  }));

  const COLORS = ['#ec4899', '#ef4444', '#f97316', '#eab308', '#8b5cf6', '#3b82f6'];

  const statusData = [
    { name: 'Completed', value: analytics?.completedEmergencies || 0, color: '#10b981' },
    { name: 'Active', value: analytics?.activeEmergencies || 0, color: '#3b82f6' },
    { name: 'Pending', value: analytics?.pendingEmergencies || 0, color: '#eab308' },
  ];

  const responseTimeData = [
    { time: '0-5 min', count: 15 },
    { time: '5-10 min', count: 25 },
    { time: '10-15 min', count: 18 },
    { time: '15-20 min', count: 12 },
    { time: '20+ min', count: 8 },
  ];

  // Monthly Emergency Patterns
  const monthlyData = [
    { month: 'Jan', emergencies: 45, completed: 42, avgResponse: 11 },
    { month: 'Feb', emergencies: 52, completed: 48, avgResponse: 12 },
    { month: 'Mar', emergencies: 48, completed: 45, avgResponse: 10 },
    { month: 'Apr', emergencies: 61, completed: 58, avgResponse: 9 },
    { month: 'May', emergencies: 55, completed: 52, avgResponse: 11 },
    { month: 'Jun', emergencies: 67, completed: 64, avgResponse: 12 },
  ];

  // Success Rate Trends
  const successRateData = [
    { week: 'Week 1', rate: 92.5 },
    { week: 'Week 2', rate: 93.8 },
    { week: 'Week 3', rate: 94.2 },
    { week: 'Week 4', rate: 94.5 },
  ];

  // Performance by Time of Day
  const timeOfDayData = [
    { time: '00-06', emergencies: 12, avgResponse: 8 },
    { time: '06-12', emergencies: 28, avgResponse: 14 },
    { time: '12-18', emergencies: 35, avgResponse: 15 },
    { time: '18-24', emergencies: 25, avgResponse: 11 },
  ];

  // Hospital Performance Comparison
  const hospitalPerformanceData = [
    { hospital: 'City General', responseTime: 10, successRate: 95, capacity: 85 },
    { hospital: 'Medical Center', responseTime: 12, successRate: 94, capacity: 78 },
    { hospital: 'Regional Hospital', responseTime: 14, successRate: 92, capacity: 72 },
    { hospital: 'Community Health', responseTime: 11, successRate: 93, capacity: 80 },
  ];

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
                Analytics Dashboard
              </h1>
              <p className="text-xs text-gray-600">Emergency response insights</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-pink-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Emergencies</p>
                  <p className="text-3xl font-bold text-pink-600">{analytics?.totalEmergencies || 0}</p>
                  <p className="text-xs text-green-600 mt-1">↑ 12% from last month</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-pink-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-pink-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Completed</p>
                  <p className="text-3xl font-bold text-green-600">{analytics?.completedEmergencies || 0}</p>
                  <p className="text-xs text-green-600 mt-1">↑ 8% success rate</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-pink-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Active Cases</p>
                  <p className="text-3xl font-bold text-blue-600">{analytics?.activeEmergencies || 0}</p>
                  <p className="text-xs text-gray-600 mt-1">Currently in progress</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/80 shadow-lg border-pink-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg Response Time</p>
                  <p className="text-3xl font-bold text-purple-600">12m</p>
                  <p className="text-xs text-green-600 mt-1">↓ 15% faster</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Emergency Types Distribution */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle>Emergency Types Distribution</CardTitle>
              <CardDescription>Breakdown of emergency categories</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={emergencyTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {emergencyTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Status Overview */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle>Emergency Status Overview</CardTitle>
              <CardDescription>Current status distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Emergency Trend */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle>Daily Emergency Trend</CardTitle>
              <CardDescription>Emergency requests over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="emergencies" 
                    stroke="#ec4899" 
                    strokeWidth={2}
                    dot={{ fill: '#ec4899', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Response Time Distribution */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <CardTitle>Response Time Distribution</CardTitle>
              <CardDescription>Time taken to reach patients</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <Card className="backdrop-blur-sm bg-gradient-to-br from-pink-500 to-red-500 shadow-xl border-0 text-white">
            <CardContent className="p-6">
              <TrendingUp className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">Patient Survival Rate</p>
              <p className="text-4xl font-bold">94.5%</p>
              <p className="text-xs opacity-75 mt-2">↑ 2.3% improvement</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-gradient-to-br from-blue-500 to-purple-500 shadow-xl border-0 text-white">
            <CardContent className="p-6">
              <Users className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">Active Ambulances</p>
              <p className="text-4xl font-bold">24</p>
              <p className="text-xs opacity-75 mt-2">3 currently on duty</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-gradient-to-br from-green-500 to-emerald-500 shadow-xl border-0 text-white">
            <CardContent className="p-6">
              <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-sm opacity-90 mb-1">Hospital Capacity</p>
              <p className="text-4xl font-bold">78%</p>
              <p className="text-xs opacity-75 mt-2">22 beds available</p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Analytics - Monthly Patterns & Success Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Monthly Emergency Patterns */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-pink-600" />
                <CardTitle>Monthly Emergency Patterns</CardTitle>
              </div>
              <CardDescription>Emergencies and completion rates by month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="emergencies" 
                    stackId="1" 
                    stroke="#ec4899" 
                    fill="#ec4899" 
                    fillOpacity={0.6}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="completed" 
                    stackId="2" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Success Rate Trends */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                <CardTitle>Success Rate Trends</CardTitle>
              </div>
              <CardDescription>Weekly success rate improvements</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={successRateData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis domain={[90, 100]} />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.3}
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance by Time & Hospital Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Time of Day Performance */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <CardTitle>Performance by Time of Day</CardTitle>
              </div>
              <CardDescription>Emergency volume and response time by hour</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={timeOfDayData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="emergencies" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  <Bar yAxisId="right" dataKey="avgResponse" fill="#f97316" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Hospital Performance Radar */}
          <Card className="backdrop-blur-sm bg-white/80 shadow-xl border-pink-100">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <CardTitle>Hospital Performance Comparison</CardTitle>
              </div>
              <CardDescription>Multi-metric performance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={hospitalPerformanceData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="hospital" />
                  <PolarRadiusAxis />
                  <Radar name="Success Rate" dataKey="successRate" stroke="#10b981" fill="#10b981" fillOpacity={0.5} />
                  <Radar name="Capacity" dataKey="capacity" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
                  <Tooltip />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}