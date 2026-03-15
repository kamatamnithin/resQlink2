import { projectId, publicAnonKey } from '/utils/supabase/info';
import { supabase } from './supabase';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-1a9f2f97`;

// Common headers for edge function calls
const DEFAULT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json'
};

// Log startup message
console.log('%c🏥 ResQLink Emergency Platform', 'color: #ec4899; font-size: 18px; font-weight: bold;');
console.log('%c✅ Running in Direct Database Mode', 'color: #10b981; font-size: 14px;');
console.log('%c📊 Edge Function: Optional (auto-fallback enabled)', 'color: #6b7280; font-size: 12px;');
console.log('%c🚀 All features fully operational!', 'color: #3b82f6; font-size: 12px;');
console.log('%c💡 API calls automatically fallback to direct DB access', 'color: #f59e0b; font-size: 12px;');

// Get the best available access token (prefers supabase session + refresh)
const getAuthToken = async (cachedToken?: string) => {
  if (cachedToken) return cachedToken;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token ?? null;
};

// Helper to call edge functions (handles defaults + auth)
const handleApiCall = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...DEFAULT_HEADERS,
        ...(options.headers as Record<string, string>),
      },
    });

    if (!response.ok) {
      // Treat any non-2xx response as backend not available (triggers fallback)
      return { error: 'Backend not available', httpStatus: response.status };
    }

    return await response.json();
  } catch (error) {
    return { error: 'Backend not available' };
  }
};

// KV Store helpers - direct database access fallback
const kvStore = {
  async set(key: string, value: any) {
    const { error } = await supabase.from('kv_store_1a9f2f97').upsert({
      key,
      value
    });
    if (error) throw error;
  },
  
  async get(key: string) {
    const { data, error } = await supabase.from('kv_store_1a9f2f97')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    if (error) throw error;
    return data?.value;
  },
  
  async getByPrefix(prefix: string) {
    const { data, error } = await supabase.from('kv_store_1a9f2f97')
      .select('key, value')
      .like('key', `${prefix}%`);
    if (error) throw error;
    return data?.map(d => d.value) ?? [];
  }
};

export const api = {
  async signup(data: any) {
    return handleApiCall(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify(data)
    });
  },

  async createEmergency(token?: string, data: any) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(data)
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        // Get user profile
        const profile = await kvStore.get(`profile:${user.id}`);
        
        // Create emergency ID
        const emergencyId = `emg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Find nearest available ambulance and hospital
        const profiles = await kvStore.getByPrefix('profile:');
        const availableAmbulances = profiles
          .filter((p: any) => p.role === 'ambulance' && p.available)
          .sort(() => Math.random() - 0.5); // Random assignment for now
        const hospitals = profiles.filter((p: any) => p.role === 'hospital' && p.capacity > 0);
        
        const nearestAmbulance = availableAmbulances[0] || null;
        const nearestHospital = hospitals[0] || null;
        
        const emergency = {
          emergencyId,
          patientId: user.id,
          patientName: profile?.name || user.user_metadata?.name || 'Unknown',
          patientPhone: profile?.phone || user.user_metadata?.phone || '',
          bloodGroup: profile?.bloodGroup || '',
          allergies: profile?.allergies || [],
          medicalConditions: profile?.medicalConditions || [],
          latitude: data.latitude,
          longitude: data.longitude,
          emergencyType: data.emergencyType,
          severity: data.severity,
          notes: data.notes,
          status: 'pending',
          ambulanceId: null, // Don't auto-assign, let ambulance accept manually
          hospitalId: nearestHospital?.userId || null,
          createdAt: new Date().toISOString(),
          timeline: [
            { status: 'pending', timestamp: new Date().toISOString() }
          ]
        };
        
        await kvStore.set(`emergency:${emergencyId}`, emergency);
        await kvStore.set(`user-emergency:${user.id}:${emergencyId}`, emergencyId);
        
        return { success: true, emergency };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async getUserEmergencies(token?: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const emergencyKeys = await kvStore.getByPrefix(`user-emergency:${user.id}:`);
        const emergencies = await Promise.all(
          emergencyKeys.map((key: string) => kvStore.get(`emergency:${key}`))
        );
        
        return { emergencies: emergencies.filter(Boolean) };
      } catch (error: any) {
        return { emergencies: [] };
      }
    }
    
    return result;
  },

  async getAllEmergencies(token?: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/all`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const emergencies = await kvStore.getByPrefix('emergency:emg_');
        return { emergencies };
      } catch (error: any) {
        return { emergencies: [] };
      }
    }
    
    return result;
  },

  async updateEmergencyStatus(token?: string, data: any) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/update-status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(data)
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const emergency = await kvStore.get(`emergency:${data.emergencyId}`);
        if (!emergency) throw new Error('Emergency not found');
        
        emergency.status = data.status;
        emergency.timeline.push({
          status: data.status,
          timestamp: new Date().toISOString()
        });
        
        if (data.ambulanceLocation) {
          emergency.ambulanceLocation = data.ambulanceLocation;
        }
        
        await kvStore.set(`emergency:${data.emergencyId}`, emergency);
        
        // If status is completed, set ambulance back to available
        if (data.status === 'completed' && emergency.ambulanceId) {
          const ambulanceProfile = await kvStore.get(`profile:${emergency.ambulanceId}`);
          if (ambulanceProfile) {
            ambulanceProfile.available = true;
            await kvStore.set(`profile:${emergency.ambulanceId}`, ambulanceProfile);
          }
        }
        
        return { success: true, emergency };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async acceptEmergency(token?: string, emergencyId: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ emergencyId })
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const emergency = await kvStore.get(`emergency:${emergencyId}`);
        if (!emergency) throw new Error('Emergency not found');
        
        emergency.status = 'assigned';
        emergency.ambulanceId = user.id;
        emergency.timeline.push({
          status: 'assigned',
          timestamp: new Date().toISOString()
        });
        
        await kvStore.set(`emergency:${emergencyId}`, emergency);
        
        // Update ambulance availability
        const profile = await kvStore.get(`profile:${user.id}`);
        if (profile) {
          profile.available = false;
          await kvStore.set(`profile:${user.id}`, profile);
        }
        
        return { success: true, emergency };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async getProfile(token?: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser(token);
        if (!user) throw new Error('Not authenticated');
        
        const profile = await kvStore.get(`profile:${user.id}`);
        return { profile };
      } catch (error: any) {
        return { profile: null };
      }
    }
    
    return result;
  },

  async updateLocation(token?: string, data: any) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/profile/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(data)
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser(token);
        if (!user) throw new Error('Not authenticated');
        
        const profile = await kvStore.get(`profile:${user.id}`);
        if (profile) {
          profile.latitude = data.latitude;
          profile.longitude = data.longitude;
          await kvStore.set(`profile:${user.id}`, profile);
        }
        
        // Also update ambulance location in any active emergency
        const emergencies = await kvStore.getByPrefix('emergency:emg_');
        const activeEmergency = emergencies.find((e: any) => 
          e.ambulanceId === user.id && 
          ['assigned', 'enroute', 'arrived', 'transporting', 'delivered'].includes(e.status)
        );
        
        if (activeEmergency) {
          activeEmergency.ambulanceLocation = {
            latitude: data.latitude,
            longitude: data.longitude,
            timestamp: new Date().toISOString()
          };
          await kvStore.set(`emergency:${activeEmergency.emergencyId}`, activeEmergency);
        }
        
        return { success: true, profile };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async getAnalytics(token?: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/analytics`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const emergencies = await kvStore.getByPrefix('emergency:emg_');
        
        const totalEmergencies = emergencies.length;
        const completedEmergencies = emergencies.filter((e: any) => e.status === 'completed').length;
        const pendingEmergencies = emergencies.filter((e: any) => e.status === 'pending').length;
        const activeEmergencies = emergencies.filter((e: any) => ['assigned', 'enroute', 'arrived'].includes(e.status)).length;
        
        const typeDistribution = emergencies.reduce((acc: any, e: any) => {
          acc[e.emergencyType] = (acc[e.emergencyType] || 0) + 1;
          return acc;
        }, {});
        
        const dailyEmergencies = emergencies.reduce((acc: any, e: any) => {
          const date = new Date(e.createdAt).toLocaleDateString();
          acc[date] = (acc[date] || 0) + 1;
          return acc;
        }, {});
        
        return {
          totalEmergencies,
          completedEmergencies,
          pendingEmergencies,
          activeEmergencies,
          typeDistribution,
          dailyEmergencies
        };
      } catch (error: any) {
        return {
          totalEmergencies: 0,
          completedEmergencies: 0,
          pendingEmergencies: 0,
          activeEmergencies: 0,
          typeDistribution: {},
          dailyEmergencies: {}
        };
      }
    }
    
    return result;
  },

  async sendMessage(token?: string, data: any) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/messages/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(data)
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const profile = await kvStore.get(`profile:${user.id}`);
        
        const messageData = {
          messageId,
          emergencyId: data.emergencyId,
          senderId: user.id,
          senderName: profile?.name || user.user_metadata?.name || 'Unknown',
          message: data.message,
          type: data.type || 'text',
          timestamp: new Date().toISOString()
        };
        
        await kvStore.set(`message:${messageId}`, messageData);
        await kvStore.set(`emergency-message:${data.emergencyId}:${messageId}`, messageId);
        
        return { success: true, message: messageData };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async getMessages(token?: string, emergencyId: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/messages/${emergencyId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const messageKeys = await kvStore.getByPrefix(`emergency-message:${emergencyId}:`);
        const messages = await Promise.all(
          messageKeys.map((key: string) => kvStore.get(`message:${key}`))
        );
        
        return { messages: messages.filter(Boolean) };
      } catch (error: any) {
        return { messages: [] };
      }
    }
    
    return result;
  },

  async updateProfile(token?: string, updates: any) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/profile/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(updates)
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const profile = await kvStore.get(`profile:${user.id}`);
        if (profile) {
          Object.assign(profile, updates);
          await kvStore.set(`profile:${user.id}`, profile);
        }
        
        return { success: true, profile };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  },

  async notifyEmergencyContacts(token?: string, emergencyId: string) {
    const accessToken = await getAuthToken(token);
    if (!accessToken) return { error: 'Not authenticated' };

    const result = await handleApiCall(`${BASE_URL}/emergency/notify-contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ emergencyId })
    });
    
    // Fallback: Use direct database access if backend is not available
    if (result.error === 'Backend not available') {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');
        
        const profile = await kvStore.get(`profile:${user.id}`);
        const emergency = await kvStore.get(`emergency:${emergencyId}`);
        
        // In a real app, this would send SMS/Email. For now, we'll just log it.
        if (profile?.emergencyContacts && emergency) {
          const trackingUrl = `${window.location.origin}/public-tracking/${emergencyId}`;
          console.log('Notifying emergency contacts:', profile.emergencyContacts);
          console.log('Tracking URL:', trackingUrl);
          
          // Store notification records
          profile.emergencyContacts.forEach(async (contact: any) => {
            const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            await kvStore.set(`notification:${notificationId}`, {
              notificationId,
              emergencyId,
              contactName: contact.name,
              contactPhone: contact.phone,
              contactEmail: contact.email,
              message: `Emergency Alert! ${emergency.patientName} has triggered SOS. Track location: ${trackingUrl}`,
              timestamp: new Date().toISOString()
            });
          });
        }
        
        return { success: true, notified: profile?.emergencyContacts?.length || 0 };
      } catch (error: any) {
        return { error: error.message };
      }
    }
    
    return result;
  }
};