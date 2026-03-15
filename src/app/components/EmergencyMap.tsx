import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface EmergencyMapProps {
  center?: [number, number];
  markers?: Array<{
    position: [number, number];
    label: string;
    type: 'patient' | 'ambulance' | 'hospital';
  }>;
  showRadius?: boolean;
  showRoutes?: boolean;
  showDistance?: boolean; // New prop to show distance
}

export function EmergencyMap({ 
  center = [40.7128, -74.0060], 
  markers = [],
  showRadius = false,
  showRoutes = false,
  showDistance = true 
}: EmergencyMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const routeLinesRef = useRef<L.Polyline[]>([]);
  const breadcrumbsRef = useRef<L.CircleMarker[]>([]);
  const distanceMarkerRef = useRef<L.Marker | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Calculate ETA (assumes average speed of 60 km/h in city)
  const calculateETA = (distanceKm: number): string => {
    const speedKmH = 60; // Average ambulance speed
    const timeHours = distanceKm / speedKmH;
    const timeMinutes = Math.round(timeHours * 60);
    
    if (timeMinutes < 1) return '< 1 min';
    if (timeMinutes < 60) return `${timeMinutes} mins`;
    const hours = Math.floor(timeMinutes / 60);
    const mins = timeMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  useEffect(() => {
    if (!isClient || !containerRef.current) return;

    // Initialize map only once
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current).setView(center, 13);

      // Add tile layer with multiple options
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);

      markersLayerRef.current = L.layerGroup().addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersLayerRef.current = null;
        circleRef.current = null;
        routeLinesRef.current.forEach(line => line.remove());
        routeLinesRef.current = [];
        breadcrumbsRef.current.forEach(crumb => crumb.remove());
        breadcrumbsRef.current = [];
        if (distanceMarkerRef.current) {
          distanceMarkerRef.current.remove();
          distanceMarkerRef.current = null;
        }
      }
    };
  }, [isClient]);

  // Update map view when center changes
  useEffect(() => {
    if (mapRef.current && isClient) {
      mapRef.current.setView(center, 13);
    }
  }, [center, isClient]);

  // Update markers with smooth animations
  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current || !isClient) return;

    // Clear existing markers
    markersLayerRef.current.clearLayers();

    // Create custom icons with enhanced visuals
    const createIcon = (type: string) => {
      const colors = {
        patient: '#ef4444',
        ambulance: '#3b82f6',
        hospital: '#10b981'
      };

      const svgs = {
        patient: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>',
        ambulance: '<path d="M18 18.5a1.5 1.5 0 0 1-1.5-1.5a1.5 1.5 0 0 1 1.5-1.5a1.5 1.5 0 0 1 1.5 1.5a1.5 1.5 0 0 1-1.5 1.5m1.5-9l1.96 2.5H17V9.5M6 18.5a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 6 15.5A1.5 1.5 0 0 1 7.5 17A1.5 1.5 0 0 1 6 18.5M20 8h-3V4H3c-1.11 0-2 .89-2 2v11h2a3 3 0 0 0 3 3a3 3 0 0 0 3-3h6a3 3 0 0 0 3 3a3 3 0 0 0 3-3h2v-5l-3-4Z"/>',
        hospital: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>'
      };

      // Add pulsing animation for patient marker
      const pulseAnimation = type === 'patient' 
        ? `<style>
            @keyframes pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.5; transform: scale(1.1); }
            }
            .pulse-marker {
              animation: pulse 2s ease-in-out infinite;
            }
          </style>`
        : '';

      return L.divIcon({
        className: 'custom-marker',
        html: `${pulseAnimation}<div class="${type === 'patient' ? 'pulse-marker' : ''}" style="background: ${colors[type as keyof typeof colors]}; width: 40px; height: 40px; border-radius: 50%; border: 4px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; transition: all 0.3s ease;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            ${svgs[type as keyof typeof svgs]}
          </svg>
        </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
      });
    };

    // Add markers with popups
    markers.forEach((marker) => {
      const leafletMarker = L.marker(marker.position, {
        icon: createIcon(marker.type)
      }).bindPopup(`
        <div style="font-family: system-ui; padding: 4px;">
          <strong style="color: ${
            marker.type === 'patient' ? '#ef4444' :
            marker.type === 'ambulance' ? '#3b82f6' :
            '#10b981'
          };">${marker.label}</strong>
          <div style="font-size: 12px; color: #666; margin-top: 4px;">
            ${marker.position[0].toFixed(6)}, ${marker.position[1].toFixed(6)}
          </div>
        </div>
      `);
      
      markersLayerRef.current?.addLayer(leafletMarker);
    });

    // Auto-fit bounds to show all markers
    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers.map(m => m.position));
      mapRef.current.fitBounds(bounds, { 
        padding: [80, 80],
        maxZoom: 15,
        animate: true,
        duration: 0.5
      });
    }
  }, [markers, isClient]);

  // Update radius circle
  useEffect(() => {
    if (!mapRef.current || !isClient) return;

    // Remove existing circle
    if (circleRef.current) {
      mapRef.current.removeLayer(circleRef.current);
      circleRef.current = null;
    }

    // Add new circle if needed
    if (showRadius) {
      circleRef.current = L.circle(center, {
        radius: 2000,
        color: '#ec4899',
        fillColor: '#ec4899',
        fillOpacity: 0.1,
        weight: 2,
        dashArray: '10, 10'
      }).addTo(mapRef.current);
    }
  }, [showRadius, center, isClient]);

  // Update route lines and distance/ETA display
  useEffect(() => {
    if (!mapRef.current || !isClient) return;

    // Remove existing route lines and breadcrumbs
    routeLinesRef.current.forEach(line => line.remove());
    routeLinesRef.current = [];
    breadcrumbsRef.current.forEach(crumb => crumb.remove());
    breadcrumbsRef.current = [];
    if (distanceMarkerRef.current) {
      distanceMarkerRef.current.remove();
      distanceMarkerRef.current = null;
    }

    // Add new route lines if needed
    if (showRoutes && markers.length > 0) {
      // Find ambulance, patient, and hospital positions
      const ambulance = markers.find(m => m.type === 'ambulance');
      const patient = markers.find(m => m.type === 'patient');
      const hospital = markers.find(m => m.type === 'hospital');

      // Draw line from ambulance to patient (red dashed line)
      if (ambulance && patient) {
        const distance = calculateDistance(
          ambulance.position[0], ambulance.position[1],
          patient.position[0], patient.position[1]
        );
        const eta = calculateETA(distance);

        const ambulanceToPatientLine = L.polyline(
          [ambulance.position, patient.position],
          {
            color: '#ef4444',
            weight: 4,
            opacity: 0.8,
            dashArray: '10, 10',
            smoothFactor: 1,
            className: 'route-line'
          }
        ).addTo(mapRef.current);
        
        routeLinesRef.current.push(ambulanceToPatientLine);

        // Add distance/ETA label in the middle of the route
        if (showDistance) {
          const midLat = (ambulance.position[0] + patient.position[0]) / 2;
          const midLng = (ambulance.position[1] + patient.position[1]) / 2;

          const distanceIcon = L.divIcon({
            className: 'distance-marker',
            html: `
              <div style="
                background: white;
                padding: 8px 12px;
                border-radius: 20px;
                border: 2px solid #ef4444;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                font-weight: 600;
                font-size: 13px;
                color: #ef4444;
                white-space: nowrap;
                font-family: system-ui;
              ">
                📍 ${distance.toFixed(2)} km • ⏱️ ${eta}
              </div>
            `,
            iconSize: [120, 30],
            iconAnchor: [60, 15]
          });

          distanceMarkerRef.current = L.marker([midLat, midLng], {
            icon: distanceIcon,
            interactive: false
          }).addTo(mapRef.current);
        }

        // Add breadcrumb trail (small dots along the route)
        const steps = 8;
        for (let i = 1; i < steps; i++) {
          const lat = ambulance.position[0] + (patient.position[0] - ambulance.position[0]) * (i / steps);
          const lng = ambulance.position[1] + (patient.position[1] - ambulance.position[1]) * (i / steps);
          
          const breadcrumb = L.circleMarker([lat, lng], {
            radius: 3,
            fillColor: '#ef4444',
            fillOpacity: 0.5,
            stroke: false
          }).addTo(mapRef.current);
          
          breadcrumbsRef.current.push(breadcrumb);
        }
      }

      // Draw line from patient to hospital (green solid line)
      if (patient && hospital) {
        const patientToHospitalLine = L.polyline(
          [patient.position, hospital.position],
          {
            color: '#10b981',
            weight: 4,
            opacity: 0.6,
            smoothFactor: 1,
            dashArray: '5, 10'
          }
        ).addTo(mapRef.current);
        
        routeLinesRef.current.push(patientToHospitalLine);
      }

      // Draw line from ambulance to hospital (blue dotted line for reference)
      if (ambulance && hospital) {
        const ambulanceToHospitalLine = L.polyline(
          [ambulance.position, hospital.position],
          {
            color: '#10b981',
            weight: 3,
            opacity: 0.4,
            smoothFactor: 1,
            dashArray: '2, 8'
          }
        ).addTo(mapRef.current);
        
        routeLinesRef.current.push(ambulanceToHospitalLine);
      }
    }
  }, [showRoutes, markers, isClient, showDistance]);

  if (!isClient) {
    return (
      <div className="w-full h-full rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full rounded-lg overflow-hidden"
      style={{ minHeight: '300px' }}
    />
  );
}