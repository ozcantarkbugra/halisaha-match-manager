import React, { useEffect, useRef, useState } from 'react';

const MapPicker = ({ onLocationSelect, initialCoords, autoOpen = false, showButton = true }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [coords, setCoords] = useState(initialCoords || { lat: 41.0082, lng: 28.9784 }); // İstanbul default

  useEffect(() => {
    if (isOpen && !mapInstanceRef.current && mapRef.current) {
      console.log('🗺️ Harita yükleniyor...');
      
      // Leaflet CSS ve JS'nin zaten yüklenip yüklenmediğini kontrol et
      const leafletLoaded = window.L && document.querySelector('link[href*="leaflet"]');
      
      const initMap = () => {
        const L = window.L;
        if (!L) {
          console.error('❌ Leaflet yüklenemedi');
          return;
        }
        
        if (!mapRef.current) {
          console.error('❌ Map ref bulunamadı');
          return;
        }
        
        if (mapInstanceRef.current) {
          console.log('⚠️ Harita zaten oluşturulmuş');
          return;
        }
        
        try {
          console.log('✅ Harita oluşturuluyor:', coords);
          
          // Container'ın boyutunu kontrol et
          if (mapRef.current.offsetHeight === 0 || mapRef.current.offsetWidth === 0) {
            console.warn('⚠️ Harita container boyutu 0, bekleniyor...');
            setTimeout(initMap, 200);
            return;
          }
          
          // Haritayı oluştur
          const map = L.map(mapRef.current, {
            zoomControl: true,
            attributionControl: true,
            preferCanvas: false
          }).setView([coords.lat, coords.lng], 13);
          
          // Marker icon'larını düzelt (Leaflet'in default icon sorunu)
          delete L.Icon.Default.prototype._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          });
          
          // OpenStreetMap tile layer ekle
          const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
            errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
          });
          
          tileLayer.addTo(map);
          
          // Harita tamamen yüklendiğinde invalidateSize çağır
          map.whenReady(() => {
            console.log('✅ Harita hazır');
            setTimeout(() => {
              map.invalidateSize();
              console.log('✅ Harita boyutu güncellendi');
            }, 100);
          });

          // Marker ekle
          const marker = L.marker([coords.lat, coords.lng], { draggable: true }).addTo(map);
          markerRef.current = marker;

          // Marker sürüklendiğinde koordinatları güncelle
          marker.on('dragend', (e) => {
            const { lat, lng } = e.target.getLatLng();
            console.log('📍 Marker taşındı:', lat, lng);
            setCoords({ lat, lng });
            if (onLocationSelect) {
              onLocationSelect({ lat, lng });
            }
          });

          // Haritaya tıklandığında marker'ı taşı
          map.on('click', (e) => {
            const { lat, lng } = e.latlng;
            console.log('📍 Haritaya tıklandı:', lat, lng);
            marker.setLatLng([lat, lng]);
            setCoords({ lat, lng });
            if (onLocationSelect) {
              onLocationSelect({ lat, lng });
            }
          });

          mapInstanceRef.current = map;
          console.log('✅ Harita başarıyla oluşturuldu');
        } catch (error) {
          console.error('❌ Harita oluşturma hatası:', error);
        }
      };
      
      if (leafletLoaded && window.L) {
        // Leaflet zaten yüklenmiş
        console.log('✅ Leaflet zaten yüklü');
        setTimeout(initMap, 100);
      } else {
        // Leaflet CSS'yi yükle
        if (!document.querySelector('link[href*="leaflet"]')) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoGS5sFlVw8AciQ=';
          link.crossOrigin = 'anonymous';
          document.head.appendChild(link);
          console.log('📦 Leaflet CSS yüklendi');
        }

        // Leaflet JS'yi yükle
        if (!document.querySelector('script[src*="leaflet"]')) {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
          script.crossOrigin = 'anonymous';
          script.onload = () => {
            console.log('📦 Leaflet JS yüklendi');
            setTimeout(initMap, 100);
          };
          script.onerror = () => {
            console.error('❌ Leaflet JS yüklenemedi');
          };
          document.body.appendChild(script);
        } else {
          // Script zaten var, sadece bekle
          const checkLeaflet = setInterval(() => {
            if (window.L) {
              clearInterval(checkLeaflet);
              initMap();
            }
          }, 100);
          
          setTimeout(() => clearInterval(checkLeaflet), 5000);
        }
      }

      return () => {
        if (mapInstanceRef.current) {
          console.log('🗑️ Harita temizleniyor');
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }
        if (markerRef.current) {
          markerRef.current = null;
        }
      };
    }
  }, [isOpen, coords.lat, coords.lng, onLocationSelect]);

  useEffect(() => {
    if (initialCoords && initialCoords.lat && initialCoords.lng) {
      setCoords(initialCoords);
      if (mapInstanceRef.current && markerRef.current) {
        mapInstanceRef.current.setView([initialCoords.lat, initialCoords.lng], 15);
        markerRef.current.setLatLng([initialCoords.lat, initialCoords.lng]);
        // Harita boyutunu güncelle
        setTimeout(() => {
          mapInstanceRef.current.invalidateSize();
        }, 100);
      }
    }
  }, [initialCoords]);

  // Auto-open kontrolü - koordinatlar geldiğinde otomatik aç
  useEffect(() => {
    if (initialCoords && initialCoords.lat && initialCoords.lng) {
      setIsOpen(true);
    }
  }, [initialCoords]);

  return (
    <div>
      {showButton && (
        <button type="button" onClick={() => setIsOpen(!isOpen)} style={{ fontSize: 14, color: 'var(--mantine-color-blue-6)', marginBottom: 8, background: 'none', border: 'none', cursor: 'pointer' }}>
          🗺️ Haritadan koordinat seç
        </button>
      )}
      {isOpen && (
        <div style={{ marginTop: 8, border: '1px solid var(--mantine-color-default-border)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ backgroundColor: 'var(--mantine-color-gray-1)', padding: '8px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--mantine-color-dark-6)' }}>Haritadan Konum Seçin</span>
            <button type="button" onClick={() => setIsOpen(false)} style={{ color: 'var(--mantine-color-gray-6)', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
          </div>
          <div ref={mapRef} style={{ height: 400, width: '100%', zIndex: 1, minHeight: 400, position: 'relative', backgroundColor: 'var(--mantine-color-gray-1)' }} />
          <div style={{ backgroundColor: 'var(--mantine-color-gray-0)', padding: '8px 16px', fontSize: 12, color: 'var(--mantine-color-dimmed)' }}>
            Haritaya tıklayın veya marker'ı sürükleyin. Seçilen koordinatlar otomatik olarak doldurulacaktır.
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPicker;
