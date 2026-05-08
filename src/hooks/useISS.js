import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { calculateDistance } from '../utils/haversine';

export const useISS = () => {
  const [issData, setIssData] = useState(null);
  const [trajectory, setTrajectory] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [astronauts, setAstronauts] = useState({ number: 0, people: [] });
  const [locationName, setLocationName] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(null);

  const fetchAstronauts = async () => {
    try {
      // Switched to an HTTPS API to prevent Mixed Content errors on deployment
      const res = await axios.get('https://www.howmanypeopleareinspacerightnow.com/peopleinspace.json');
      setAstronauts({
        number: res.data.number,
        people: res.data.people.map(p => ({ name: p.name }))
      });
    } catch (err) {
      console.error("Failed to fetch astronauts", err);
    }
  };

  const fetchLocationName = async (lat, lon) => {
    try {
      const res = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      if (res.data.city) {
        setLocationName(`${res.data.city}, ${res.data.countryName}`);
      } else if (res.data.countryName) {
        setLocationName(res.data.countryName);
      } else {
        setLocationName(res.data.locality || 'Ocean / Unmapped Area');
      }
    } catch (err) {
      console.error("Failed to fetch location name", err);
      setLocationName('Unknown Location');
    }
  };

  const fetchISSData = useCallback(async () => {
    try {
      setLoading(true);
      // Switched to an HTTPS API to prevent Mixed Content errors on deployment
      const res = await axios.get('https://api.wheretheiss.at/v1/satellites/25544');
      const { latitude, longitude, timestamp } = res.data;
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);
      
      const newPos = { lat, lon, timestamp };

      setIssData(newPos);
      
      // Update trajectory (last 15 positions)
      setTrajectory(prev => {
        const updated = [...prev, newPos];
        return updated.slice(-15);
      });

      // Calculate speed using Haversine formula as required by assignment
      setIssData(prevData => {
        if (prevData && prevData.timestamp !== timestamp) {
          const distanceKm = calculateDistance(prevData.lat, prevData.lon, lat, lon);
          const timeDiffHours = (timestamp - prevData.timestamp) / 3600; // time in hours
          const speedKmH = timeDiffHours > 0 ? (distanceKm / timeDiffHours) : 0;
          
          if (speedKmH > 0 && speedKmH < 40000) { // filter out anomalies
            setSpeedHistory(prev => {
              const updated = [...prev, { time: new Date(timestamp * 1000).toLocaleTimeString(), speed: speedKmH }];
              return updated.slice(-30);
            });
            newPos.speed = speedKmH;
          } else {
            newPos.speed = prevData.speed || 28000; // fallback to approx ISS speed
          }
        } else if (!prevData) {
            newPos.speed = 28000; // initial approx speed
            setSpeedHistory(prev => {
                const updated = [...prev, { time: new Date(timestamp * 1000).toLocaleTimeString(), speed: 28000 }];
                return updated.slice(-30);
            });
        } else {
            newPos.speed = prevData.speed;
        }
        return newPos;
      });

      fetchLocationName(lat, lon);
      setLastFetchTime(new Date());
      setError(null);
    } catch (err) {
      console.error("Failed to fetch ISS data", err);
      setError('Failed to fetch ISS location.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAstronauts();
    fetchISSData();

    const interval = setInterval(() => {
      fetchISSData();
    }, 15000); // 15 seconds

    return () => clearInterval(interval);
  }, [fetchISSData]);

  return { issData, trajectory, speedHistory, astronauts, locationName, loading, error, refetch: fetchISSData };
};
