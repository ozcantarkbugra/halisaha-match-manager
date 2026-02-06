import React, { useEffect, useRef, useState } from 'react';

const GoogleMapPicker = ({ onLocationSelect, initialCoords, autoOpen = false, showButton = true }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [coords, setCoords] = useState(initialCoords || { lat: 41.0082, lng: 28.9784 });
  const googleMapsLoadedRef = useRef(false);

  // Google Maps API'yi yükle
  useEffect(() => {
    const googleMapsApiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
    
    if (googleMapsApiKey && !window.google && !googleMapsLoadedRef.current) {
      googleMapsLoadedRef.current = true;
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&libraries=places&language=tr&region=tr`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        console.log('✅ Google Maps API yüklendi (MapPicker)');
      };
      script.onerror = () => {
        console.error('❌ Google Maps API yüklenemedi');
        googleMapsLoadedRef.current = false;
      };
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (isOpen && !mapInstanceRef.current && mapRef.current && window.google && window.google.maps) {
      console.log('🗺️ Google Maps haritası oluşturuluyor...');
      
      const initMap = () => {
        try {
          const map = new window.google.maps.Map(mapRef.current, {
            center: { lat: coords.lat, lng: coords.lng },
            zoom: 13,
            mapTypeControl: true,
            streetViewControl: true,
            fullscreenControl: true,
          });

          // Marker oluştur
          const marker = new window.google.maps.Marker({
            position: { lat: coords.lat, lng: coords.lng },
            map: map,
            draggable: true,
            title: 'Konum seçin'
          });

          markerRef.current = marker;
          mapInstanceRef.current = map;

          // Marker sürüklendiğinde
          marker.addListener('dragend', (e) => {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            console.log('📍 Marker taşındı:', lat, lng);
            setCoords({ lat, lng });
            if (onLocationSelect) {
              onLocationSelect({ lat, lng });
            }
          });

          // Haritaya tıklandığında
          map.addListener('click', (e) => {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            console.log('📍 Haritaya tıklandı:', lat, lng);
            marker.setPosition({ lat, lng });
            setCoords({ lat, lng });
            if (onLocationSelect) {
              onLocationSelect({ lat, lng });
            }
          });

          console.log('✅ Google Maps haritası başarıyla oluşturuldu');
        } catch (error) {
          console.error('❌ Harita oluşturma hatası:', error);
        }
      };

      // Google Maps API yüklenene kadar bekle
      if (window.google && window.google.maps) {
        setTimeout(initMap, 100);
      } else {
        const checkGoogle = setInterval(() => {
          if (window.google && window.google.maps) {
            clearInterval(checkGoogle);
            initMap();
          }
        }, 100);
        setTimeout(() => clearInterval(checkGoogle), 5000);
      }

      return () => {
        if (mapInstanceRef.current) {
          console.log('🗑️ Harita temizleniyor');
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
        mapInstanceRef.current.setCenter({ lat: initialCoords.lat, lng: initialCoords.lng });
        markerRef.current.setPosition({ lat: initialCoords.lat, lng: initialCoords.lng });
      }
    }
  }, [initialCoords]);

  useEffect(() => {
    if (initialCoords && initialCoords.lat && initialCoords.lng) {
      setIsOpen(true);
    }
  }, [initialCoords]);

  return (
    <div>
      {showButton && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          style={{ fontSize: 14, color: 'var(--mantine-color-blue-6)', marginBottom: 8, background: 'none', border: 'none', cursor: 'pointer' }}
        >
          🗺️ Haritadan koordinat seç
        </button>
      )}
      
      {isOpen && (
        <div style={{ marginTop: 8, border: '1px solid var(--mantine-color-default-border)', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ backgroundColor: 'var(--mantine-color-gray-1)', padding: '8px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--mantine-color-dark-6)' }}>Haritadan Konum Seçin</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{ color: 'var(--mantine-color-gray-6)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
          <div 
            ref={mapRef} 
            style={{ 
              height: '400px', 
              width: '100%', 
              zIndex: 1,
              minHeight: '400px',
              position: 'relative'
            }}
            style={{ position: 'relative', backgroundColor: 'var(--mantine-color-gray-1)' }}
          />
          <div style={{ backgroundColor: 'var(--mantine-color-gray-0)', padding: '8px 16px', fontSize: 12, color: 'var(--mantine-color-dimmed)' }}>
            Haritaya tıklayın veya marker'ı sürükleyin. Seçilen koordinatlar otomatik olarak doldurulacaktır.
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleMapPicker;
