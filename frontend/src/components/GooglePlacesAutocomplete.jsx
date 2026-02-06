import React, { useState, useEffect, useRef } from 'react';

const GooglePlacesAutocomplete = ({ onPlaceSelect, value, onChange, placeholder }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const googleMapsLoadedRef = useRef(false);

  // Google Maps API'yi dinamik olarak yükle
  useEffect(() => {
    const googleMapsApiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
    console.log('🔑 API Key kontrolü:', googleMapsApiKey ? 'Var' : 'Yok');
    
    if (googleMapsApiKey && !window.google && !googleMapsLoadedRef.current) {
      googleMapsLoadedRef.current = true;
      console.log('📦 Google Maps API script yükleniyor...');
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&libraries=places,geocoding&language=tr&region=tr`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        console.log('✅ Google Maps API yüklendi');
        console.log('🌍 window.google:', window.google ? 'Var' : 'Yok');
      };
      script.onerror = (error) => {
        console.error('❌ Google Maps API yüklenemedi:', error);
        googleMapsLoadedRef.current = false;
      };
      document.head.appendChild(script);
    } else if (window.google) {
      console.log('✅ Google Maps API zaten yüklü');
    }
  }, []);

  // Rastgele User-Agent oluştur
  const generateRandomUserAgent = () => {
    const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];
    const os = ['Windows', 'Macintosh', 'Linux'];
    const versions = ['120', '121', '122', '119', '118'];
    
    const randomBrowser = browsers[Math.floor(Math.random() * browsers.length)];
    const randomOS = os[Math.floor(Math.random() * os.length)];
    const randomVersion = versions[Math.floor(Math.random() * versions.length)];
    
    // ISO-8859-1 uyumlu User-Agent oluştur
    if (randomBrowser === 'Chrome') {
      return `Mozilla/5.0 (${randomOS === 'Windows' ? 'Windows NT 10.0' : randomOS === 'Macintosh' ? 'Macintosh; Intel Mac OS X 10_15_7' : 'X11; Linux x86_64'}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${randomVersion}.0.0.0 Safari/537.36`;
    } else if (randomBrowser === 'Firefox') {
      return `Mozilla/5.0 (${randomOS === 'Windows' ? 'Windows NT 10.0' : randomOS === 'Macintosh' ? 'Macintosh; Intel Mac OS X 10.15' : 'X11; Linux x86_64'}; rv:${randomVersion}.0) Gecko/20100101 Firefox/${randomVersion}.0`;
    } else if (randomBrowser === 'Safari') {
      return `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${randomVersion}.0 Safari/605.1.15`;
    } else {
      return `Mozilla/5.0 (${randomOS === 'Windows' ? 'Windows NT 10.0' : 'Macintosh; Intel Mac OS X 10_15_7'}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${randomVersion}.0.0.0 Safari/537.36 Edg/${randomVersion}.0.0.0`;
    }
  };

  // Google Places API için autocomplete
  const searchPlaces = async (query) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    console.log('🔍 Konum aranıyor:', query);
    setLoading(true);
    try {
      // Google Maps API key - hem Places hem Geocoding için kullanılır
      const googleMapsApiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
      
      // Her istek için yeni User-Agent oluştur
      const userAgent = generateRandomUserAgent();
      console.log('🌐 User-Agent:', userAgent);
      
      // Google Geocoding API kullan (ücretsiz - ayda 40,000 istek)
      // Önce Google Maps API'nin yüklenip yüklenmediğini kontrol et
      console.log('🔍 Google Maps API kontrolü:', {
        apiKey: googleMapsApiKey ? 'Var' : 'Yok',
        windowGoogle: window.google ? 'Var' : 'Yok',
        maps: window.google?.maps ? 'Var' : 'Yok',
        geocoder: window.google?.maps?.Geocoder ? 'Var' : 'Yok'
      });
      
      if (googleMapsApiKey && window.google && window.google.maps && window.google.maps.Geocoder) {
        try {
          console.log('🌍 Google Geocoding API kullanılıyor');
          const geocoder = new window.google.maps.Geocoder();
          
          geocoder.geocode(
            { 
              address: query,
              componentRestrictions: { country: 'tr' },
              region: 'tr'
            },
            async (results, status) => {
              if (status === 'OK' && results && results.length > 0) {
                const geocodeData = results.slice(0, 5).map((result) => ({
                  placeId: result.place_id,
                  description: result.formatted_address,
                  lat: result.geometry.location.lat(),
                  lng: result.geometry.location.lng(),
                  address: {
                    formatted: result.formatted_address,
                    types: result.types
                  },
                }));
                
                console.log('✅ Google Geocoding sonuçları:', geocodeData.length);
                setSuggestions(geocodeData);
                setShowSuggestions(true);
                setLoading(false);
              } else {
                console.log('⚠️ Google Geocoding sonuç bulamadı, OpenStreetMap deneniyor');
                await searchWithOpenStreetMap(query, userAgent);
              }
            }
          );
          
          // Geocoding async olduğu için burada return et
          return;
        } catch (geocodeError) {
          console.error('❌ Google Geocoding hatası:', geocodeError);
          await searchWithOpenStreetMap(query, userAgent);
        }
      } else {
        // Google API yoksa veya yüklenmemişse OpenStreetMap kullan
        console.log('⚠️ Google Maps API yüklenmemiş, OpenStreetMap kullanılıyor');
        await searchWithOpenStreetMap(query, userAgent);
      }
    } catch (error) {
      console.error('Konum arama hatası:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setLoading(false);
    }
  };
  
  // OpenStreetMap arama fonksiyonu
  const searchWithOpenStreetMap = async (query, userAgent) => {
    try {
      // "halı saha", "halısaha" gibi terimleri optimize et
      const optimizedQuery = query
        .replace(/halı\s*saha/gi, 'halısaha')
        .replace(/halısaha/gi, 'halısaha futbol sahası');
      
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(optimizedQuery)}&limit=10&addressdetails=1&countrycodes=tr&extratags=1`;
      console.log('📍 OpenStreetMap API isteği:', url);
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': userAgent,
          'Accept': 'application/json'
        }
      });
      
      console.log('📡 Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const osmData = await response.json();
      console.log('✅ OpenStreetMap sonuçları:', osmData?.length || 0, 'sonuç');
      
      if (osmData && osmData.length > 0) {
        const osmResults = osmData.map((item) => ({
          placeId: item.place_id || item.osm_id,
          description: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          address: item.address || {},
        }));
        
        console.log('📋 İşlenmiş öneriler:', osmResults.length);
        setSuggestions(osmResults);
        setShowSuggestions(true);
      } else {
        console.log('⚠️ Sonuç bulunamadı');
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (osmError) {
      console.error('❌ OpenStreetMap API hatası:', osmError);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setLoading(false);
    }
  };

  // Google Places API kullanarak daha detaylı arama (API key ile)
  const searchWithGooglePlaces = async (query) => {
    // Bu fonksiyon Google Places API key ile kullanılabilir
    // Şimdilik OpenStreetMap kullanıyoruz
    return searchPlaces(query);
  };

  const handleInputChange = (e) => {
    const query = e.target.value;
    
    // onChange callback'ini çağır (MatchForm'daki handleChange için)
    if (onChange) {
      const syntheticEvent = {
        target: {
          name: 'location',
          value: query
        }
      };
      onChange(syntheticEvent);
    }
    
    // Önceki debounce timer'ı temizle
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Eğer query 3 karakterden azsa önerileri temizle
    if (query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    // Debounce: Kullanıcı yazmayı bıraktıktan 300ms sonra arama yap (daha hızlı)
    debounceTimerRef.current = setTimeout(() => {
      if (query.length >= 3) {
        searchPlaces(query);
      }
    }, 300);
  };
  
  // Cleanup debounce timer
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSelectPlace = (place) => {
    setShowSuggestions(false);
    setSuggestions([]);
    
    // Input değerini güncelle
    if (inputRef.current) {
      inputRef.current.value = place.description;
    }
    
    // onChange event'ini tetikle (MatchForm'un state'ini güncellemek için)
    if (onChange) {
      const syntheticEvent = {
        target: {
          name: 'location',
          value: place.description
        }
      };
      onChange(syntheticEvent);
    }
    
    // Koordinatları callback ile gönder
    if (onPlaceSelect) {
      onPlaceSelect({
        location: place.description,
        lat: place.lat,
        lng: place.lng,
        placeId: place.placeId,
      });
    }
  };

  // Dışarı tıklandığında önerileri kapat
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          value={value || ''}
          onChange={handleInputChange}
          onFocus={() => {
            if (suggestions.length > 0) setShowSuggestions(true);
            if (value && value.length >= 3 && suggestions.length === 0) searchPlaces(value);
          }}
          placeholder={placeholder || 'Konum ara...'}
          required
          style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--mantine-color-default-border)', borderRadius: 4, outline: 'none' }}
        />
        {loading && (
          <div style={{ position: 'absolute', right: 12, top: 10 }}>
            <div style={{ width: 20, height: 20, border: '2px solid var(--mantine-color-green-6)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div ref={suggestionsRef} style={{ position: 'absolute', zIndex: 9999, width: '100%', marginTop: 4, backgroundColor: 'var(--mantine-color-white)', border: '1px solid var(--mantine-color-default-border)', borderRadius: 4, boxShadow: 'var(--mantine-shadow-lg)', maxHeight: 240, overflowY: 'auto', left: 0, right: 0 }}>
          {suggestions.map((place, index) => (
            <div key={place.placeId || index} onClick={() => handleSelectPlace(place)} style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid var(--mantine-color-gray-1)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ color: 'var(--mantine-color-dimmed)', marginTop: 2 }}>📍</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{place.description}</div>
                  {place.address?.city && (
                    <div style={{ fontSize: 12, color: 'var(--mantine-color-dimmed)', marginTop: 4 }}>
                      {place.address.city}{place.address.country ? ', ' + place.address.country : ''}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSuggestions && suggestions.length === 0 && !loading && value && value.length >= 3 && (
        <div style={{ position: 'absolute', zIndex: 9999, width: '100%', marginTop: 4, backgroundColor: 'var(--mantine-color-white)', border: '1px solid var(--mantine-color-default-border)', borderRadius: 4, boxShadow: 'var(--mantine-shadow-lg)', padding: 16, fontSize: 14, color: 'var(--mantine-color-dimmed)', left: 0, right: 0 }}>
          Sonuç bulunamadı
        </div>
      )}
    </div>
  );
};

export default GooglePlacesAutocomplete;
