import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.49.2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "*",
  cors({
    origin: "*",
    // Supabase client sends `apikey` in addition to Authorization; allow it in CORS.
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-1a9f2f97/health", (c) => {
  return c.json({ status: "ok" });
});

// ============= AUTHENTICATION ROUTES =============

// Sign up route
app.post("/make-server-1a9f2f97/auth/signup", async (c) => {
  try {
    const { email, password, name, role, phone, bloodGroup, allergies, medicalConditions, hospitalName, hospitalAddress, capacity, icuBeds, ambulanceNumber, driverName } = await c.req.json();

    if (!email || !password || !name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (authError) {
      console.error(`Auth error during signup for ${email}:`, authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store additional user profile data
    const userId = authData.user?.id;
    if (userId) {
      const profileData: any = {
        userId,
        email,
        name,
        role,
        createdAt: new Date().toISOString(),
      };

      // Add role-specific data
      if (role === 'patient') {
        profileData.phone = phone || '';
        profileData.bloodGroup = bloodGroup || '';
        profileData.allergies = allergies || [];
        profileData.medicalConditions = medicalConditions || [];
      } else if (role === 'hospital') {
        profileData.hospitalName = hospitalName || '';
        profileData.hospitalAddress = hospitalAddress || '';
        profileData.capacity = capacity || 0;
        profileData.icuBeds = icuBeds || 0;
        profileData.latitude = 0;
        profileData.longitude = 0;
      } else if (role === 'ambulance') {
        profileData.ambulanceNumber = ambulanceNumber || '';
        profileData.driverName = driverName || '';
        profileData.phone = phone || '';
        profileData.available = true;
        profileData.latitude = 0;
        profileData.longitude = 0;
      }

      await kv.set(`profile:${userId}`, profileData);
    }

    return c.json({ success: true, userId });
  } catch (error) {
    console.error("Signup error:", error);
    return c.json({ error: "Signup failed" }, 500);
  }
});

// ============= EMERGENCY ROUTES =============

// Create emergency request
app.post("/make-server-1a9f2f97/emergency/create", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { latitude, longitude, emergencyType, severity, notes } = await c.req.json();

    // Get user profile
    const profile = await kv.get(`profile:${user.id}`);
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    // Create emergency ID
    const emergencyId = `emg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Find nearest available ambulance (simplified AI logic)
    const ambulances = await kv.getByPrefix('profile:');
    const availableAmbulances = ambulances
      .filter((a: any) => a.role === 'ambulance' && a.available)
      .map((a: any) => ({
        ...a,
        distance: Math.random() * 10 // Simplified distance calculation
      }))
      .sort((a: any, b: any) => a.distance - b.distance);

    const nearestAmbulance = availableAmbulances[0] || null;

    // Find suitable hospital (simplified AI logic)
    const hospitals = ambulances.filter((h: any) => h.role === 'hospital' && h.capacity > 0);
    const nearestHospital = hospitals[0] || null;

    const emergency = {
      emergencyId,
      patientId: user.id,
      patientName: profile.name,
      patientPhone: profile.phone,
      bloodGroup: profile.bloodGroup,
      allergies: profile.allergies,
      medicalConditions: profile.medicalConditions,
      latitude,
      longitude,
      emergencyType,
      severity,
      notes,
      status: 'pending', // pending, assigned, enroute, arrived, completed
      ambulanceId: null, // Don't auto-assign, let ambulance accept manually
      hospitalId: nearestHospital?.userId || null,
      createdAt: new Date().toISOString(),
      timeline: [
        { status: 'pending', timestamp: new Date().toISOString() }
      ]
    };

    await kv.set(`emergency:${emergencyId}`, emergency);
    await kv.set(`user-emergency:${user.id}:${emergencyId}`, emergencyId);

    return c.json({ success: true, emergency });
  } catch (error) {
    console.error("Emergency creation error:", error);
    return c.json({ error: "Failed to create emergency" }, 500);
  }
});

// Get user emergencies
app.get("/make-server-1a9f2f97/emergency/user", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const emergencyKeys = await kv.getByPrefix(`user-emergency:${user.id}:`);
    const emergencies = await Promise.all(
      emergencyKeys.map((key: string) => kv.get(`emergency:${key}`))
    );

    return c.json({ emergencies: emergencies.filter(Boolean) });
  } catch (error) {
    console.error("Get user emergencies error:", error);
    return c.json({ error: "Failed to get emergencies" }, 500);
  }
});

// Get all emergencies (for hospitals and ambulances)
app.get("/make-server-1a9f2f97/emergency/all", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const emergencies = await kv.getByPrefix('emergency:emg_');
    
    return c.json({ emergencies });
  } catch (error) {
    console.error("Get all emergencies error:", error);
    return c.json({ error: "Failed to get emergencies" }, 500);
  }
});

// Update emergency status
app.post("/make-server-1a9f2f97/emergency/update-status", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { emergencyId, status, ambulanceLocation } = await c.req.json();

    const emergency = await kv.get(`emergency:${emergencyId}`);
    
    if (!emergency) {
      return c.json({ error: 'Emergency not found' }, 404);
    }

    emergency.status = status;
    emergency.timeline.push({
      status,
      timestamp: new Date().toISOString()
    });

    if (ambulanceLocation) {
      emergency.ambulanceLocation = ambulanceLocation;
    }

    await kv.set(`emergency:${emergencyId}`, emergency);

    // If status is completed, set ambulance back to available
    if (status === 'completed' && emergency.ambulanceId) {
      const ambulanceProfile = await kv.get(`profile:${emergency.ambulanceId}`);
      if (ambulanceProfile) {
        ambulanceProfile.available = true;
        await kv.set(`profile:${emergency.ambulanceId}`, ambulanceProfile);
      }
    }

    return c.json({ success: true, emergency });
  } catch (error) {
    console.error("Update emergency status error:", error);
    return c.json({ error: "Failed to update status" }, 500);
  }
});

// Accept emergency (for ambulance)
app.post("/make-server-1a9f2f97/emergency/accept", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { emergencyId } = await c.req.json();

    const emergency = await kv.get(`emergency:${emergencyId}`);
    
    if (!emergency) {
      return c.json({ error: 'Emergency not found' }, 404);
    }

    emergency.status = 'assigned';
    emergency.ambulanceId = user.id;
    emergency.timeline.push({
      status: 'assigned',
      timestamp: new Date().toISOString()
    });

    await kv.set(`emergency:${emergencyId}`, emergency);

    // Update ambulance availability
    const profile = await kv.get(`profile:${user.id}`);
    if (profile) {
      profile.available = false;
      await kv.set(`profile:${user.id}`, profile);
    }

    return c.json({ success: true, emergency });
  } catch (error) {
    console.error("Accept emergency error:", error);
    return c.json({ error: "Failed to accept emergency" }, 500);
  }
});

// Get user profile
app.get("/make-server-1a9f2f97/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`profile:${user.id}`);
    
    return c.json({ profile });
  } catch (error) {
    console.error("Get profile error:", error);
    return c.json({ error: "Failed to get profile" }, 500);
  }
});

// Update profile location (for ambulances)
app.post("/make-server-1a9f2f97/profile/location", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { latitude, longitude } = await c.req.json();

    const profile = await kv.get(`profile:${user.id}`);
    
    if (profile) {
      profile.latitude = latitude;
      profile.longitude = longitude;
      await kv.set(`profile:${user.id}`, profile);
    }

    return c.json({ success: true, profile });
  } catch (error) {
    console.error("Update location error:", error);
    return c.json({ error: "Failed to update location" }, 500);
  }
});

// Update profile (general updates)
app.post("/make-server-1a9f2f97/profile/update", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const updates = await c.req.json();

    const profile = await kv.get(`profile:${user.id}`);
    
    if (profile) {
      Object.assign(profile, updates);
      await kv.set(`profile:${user.id}`, profile);
    }

    return c.json({ success: true, profile });
  } catch (error) {
    console.error("Update profile error:", error);
    return c.json({ error: "Failed to update profile" }, 500);
  }
});

// Notify emergency contacts
app.post("/make-server-1a9f2f97/emergency/notify-contacts", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { emergencyId } = await c.req.json();

    const profile = await kv.get(`profile:${user.id}`);
    const emergency = await kv.get(`emergency:${emergencyId}`);

    if (!emergency) {
      return c.json({ error: 'Emergency not found' }, 404);
    }

    // In a real app, this would send SMS/Email via Twilio, SendGrid, etc.
    let notifiedCount = 0;
    
    if (profile?.emergencyContacts && Array.isArray(profile.emergencyContacts)) {
      const trackingUrl = `https://your-app-url.com/public-tracking/${emergencyId}`;
      
      for (const contact of profile.emergencyContacts) {
        const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await kv.set(`notification:${notificationId}`, {
          notificationId,
          emergencyId,
          contactName: contact.name,
          contactPhone: contact.phone,
          contactEmail: contact.email,
          message: `🚨 Emergency Alert! ${emergency.patientName} has triggered SOS. Track their location: ${trackingUrl}`,
          timestamp: new Date().toISOString(),
          sent: true
        });
        notifiedCount++;
      }
      
      console.log(`Notified ${notifiedCount} emergency contacts for emergency ${emergencyId}`);
    }

    return c.json({ success: true, notified: notifiedCount });
  } catch (error) {
    console.error("Notify contacts error:", error);
    return c.json({ error: "Failed to notify contacts" }, 500);
  }
});

// Get analytics data
app.get("/make-server-1a9f2f97/analytics", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const emergencies = await kv.getByPrefix('emergency:emg_');

    // Calculate analytics
    const totalEmergencies = emergencies.length;
    const completedEmergencies = emergencies.filter((e: any) => e.status === 'completed').length;
    const pendingEmergencies = emergencies.filter((e: any) => e.status === 'pending').length;
    const activeEmergencies = emergencies.filter((e: any) => ['assigned', 'enroute', 'arrived'].includes(e.status)).length;

    // Emergency types distribution
    const typeDistribution = emergencies.reduce((acc: any, e: any) => {
      acc[e.emergencyType] = (acc[e.emergencyType] || 0) + 1;
      return acc;
    }, {});

    // Daily emergencies
    const dailyEmergencies = emergencies.reduce((acc: any, e: any) => {
      const date = new Date(e.createdAt).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    return c.json({
      totalEmergencies,
      completedEmergencies,
      pendingEmergencies,
      activeEmergencies,
      typeDistribution,
      dailyEmergencies
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    return c.json({ error: "Failed to get analytics" }, 500);
  }
});

// Send message
app.post("/make-server-1a9f2f97/messages/send", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { emergencyId, message, type } = await c.req.json();

    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const profile = await kv.get(`profile:${user.id}`);

    const messageData = {
      messageId,
      emergencyId,
      senderId: user.id,
      senderName: profile?.name || 'Unknown',
      message,
      type: type || 'text',
      timestamp: new Date().toISOString()
    };

    await kv.set(`message:${messageId}`, messageData);
    await kv.set(`emergency-message:${emergencyId}:${messageId}`, messageId);

    return c.json({ success: true, message: messageData });
  } catch (error) {
    console.error("Send message error:", error);
    return c.json({ error: "Failed to send message" }, 500);
  }
});

// Get messages for emergency
app.get("/make-server-1a9f2f97/messages/:emergencyId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const emergencyId = c.req.param('emergencyId');
    const messageKeys = await kv.getByPrefix(`emergency-message:${emergencyId}:`);
    
    const messages = await Promise.all(
      messageKeys.map((key: string) => kv.get(`message:${key}`))
    );

    return c.json({ messages: messages.filter(Boolean) });
  } catch (error) {
    console.error("Get messages error:", error);
    return c.json({ error: "Failed to get messages" }, 500);
  }
});

Deno.serve(app.fetch);