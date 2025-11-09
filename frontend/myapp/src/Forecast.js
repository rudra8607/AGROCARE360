import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Badge, Alert, Button, Spinner } from 'react-bootstrap';

const Forecast = () => {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [location, setLocation] = useState('Your Location');
  const [coordinates, setCoordinates] = useState(null);
  const [manualCity, setManualCity] = useState('');

  useEffect(() => {
    // Get current location first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async position => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setCoordinates({ lat, lon });
          
          // Get city name from coordinates (reverse geocoding)
          try {
            const response = await axios.get(
              `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=5a150af5d2d8d22ab327c3958cbf65f9`
            );
            if (response.data && response.data[0]) {
              setLocation(response.data[0].name || 'Your Location');
            }
          } catch (err) {
            console.log('Could not get city name, using coordinates');
          }
          
          // Fetch weather forecast
          fetchForecast(lat, lon);
        },
        error => {
          console.error('Geolocation error:', error);
          setError('Unable to get your location. Please enable location services.');
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation not supported by your browser');
      setLoading(false);
    }
  }, []);

  const fetchForecast = async (lat, lon) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8000/core/forecast/?lat=${lat}&lon=${lon}`);
      console.log('🌤️ API Response:', response.data);
      if (response.data.daily) {
        console.log('📅 Daily forecast data:', response.data.daily);
        setForecast(response.data.daily);
      } else {
        console.log('⚠️ No daily data in response');
        setError('No forecast data available');
      }
    } catch (err) {
      console.error('❌ API Error:', err);
      setError('Error fetching forecast data');
    } finally {
      setLoading(false);
    }
  };

  // Fallback: use a default location if user denies location access
  const useDefaultLocation = async () => {
    const defaultLat = 28.6139; // New Delhi
    const defaultLon = 77.2090;
    setCoordinates({ lat: defaultLat, lon: defaultLon });
    setLocation('New Delhi');
    await fetchForecast(defaultLat, defaultLon);
    setError('');
  };

  // Fallback: allow user to enter a city name and geocode it to lat/lon
  const fetchByCity = async () => {
    if (!manualCity.trim()) return;
    try {
      setLoading(true);
      const res = await axios.get(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(manualCity.trim())}&limit=1&appid=5a150af5d2d8d22ab327c3958cbf65f9`
      );
      if (Array.isArray(res.data) && res.data[0]) {
        const { lat, lon, name } = res.data[0];
        setCoordinates({ lat, lon });
        setLocation(name || manualCity.trim());
        await fetchForecast(lat, lon);
        setError('');
      } else {
        setError('City not found. Please try another.');
      }
    } catch (e) {
      console.error('City geocoding failed:', e);
      setError('Could not fetch location for the given city.');
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (description) => {
    if (!description) return '🌤️';
    
    const icons = {
      'clear sky': '☀️',
      'few clouds': '🌤️',
      'scattered clouds': '⛅',
      'broken clouds': '☁️',
      'shower rain': '🌦️',
      'rain': '🌧️',
      'thunderstorm': '⛈️',
      'snow': '❄️',
      'mist': '🌫️',
      'fog': '🌫️',
      'haze': '🌫️'
    };
    return icons[description.toLowerCase()] || '🌤️';
  };

  const getTemperatureColor = (temp) => {
    if (!temp || isNaN(temp)) return 'secondary';
    if (temp < 10) return 'info'; // Cold - Blue
    if (temp > 35) return 'danger'; // Hot - Red
    if (temp >= 20 && temp <= 30) return 'success'; // Optimal - Green
    return 'warning'; // Moderate - Orange
  };

  const getHumidityColor = (humidity) => {
    if (!humidity || isNaN(humidity)) return 'secondary';
    if (humidity > 80) return 'danger'; // High - Red
    if (humidity < 40) return 'warning'; // Low - Orange
    return 'success'; // Normal - Green
  };

  const getWindColor = (windSpeed) => {
    if (!windSpeed || isNaN(windSpeed)) return 'secondary';
    if (windSpeed > 10) return 'danger'; // Strong - Red
    if (windSpeed > 5) return 'warning'; // Moderate - Orange
    return 'success'; // Light - Green
  };

  const safeGet = (obj, path, defaultValue = 'N/A') => {
    try {
      return path.split('.').reduce((current, key) => current && current[key], obj) ?? defaultValue;
    } catch (error) {
      return defaultValue;
    }
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="success" size="lg" />
        <p className="mt-3 text-success">Fetching 30-day weather forecast for farmers...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>⚠️ Weather Data Unavailable</Alert.Heading>
          <p>{error}</p>
          <div className="d-flex flex-column align-items-center gap-2">
            {coordinates && (
              <Button 
                variant="outline-danger"
                onClick={() => fetchForecast(coordinates.lat, coordinates.lon)}
              >
                Retry with previous coordinates
              </Button>
            )}
            <div className="d-flex gap-2 w-100 justify-content-center">
              <input
                type="text"
                className="form-control w-auto"
                placeholder="Enter city (e.g., Pune)"
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                style={{ maxWidth: 260 }}
              />
              <Button variant="success" onClick={fetchByCity}>Search</Button>
            </div>
            <Button variant="outline-success" onClick={useDefaultLocation}>
              Use Default Location (New Delhi)
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  if (!forecast || forecast.length === 0) {
    return (
      <Container className="py-5">
        <Alert variant="warning" className="text-center">
          <Alert.Heading>📊 No Forecast Data</Alert.Heading>
          <p>No weather forecast data is currently available.</p>
          {coordinates && (
            <Button 
              variant="outline-warning" 
              onClick={() => fetchForecast(coordinates.lat, coordinates.lon)}
            >
              Refresh
            </Button>
          )}
        </Alert>
      </Container>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      {/* Header Section */}
      <div className="bg-success text-white py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h1 className="display-4 fw-bold mb-3">🌾 Agricultural Weather Forecast</h1>
              <p className="lead mb-4">Essential weather insights for smart farming decisions</p>
              <div className="bg-white bg-opacity-25 rounded-pill d-inline-block px-4 py-2">
                <span className="me-2">📍</span>
                <span className="fw-semibold">{location}</span>
                {coordinates && (
                  <span className="ms-2 text-white-50">
                    ({coordinates.lat.toFixed(4)}, {coordinates.lon.toFixed(4)})
                  </span>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Weather Summary Cards */}
      <Container className="py-5">
        <Row className="g-4 mb-5">
          <Col md={3}>
            <Card className="h-100 border-success border-opacity-25 bg-success bg-opacity-10">
              <Card.Body className="text-center">
                <div className="display-6 mb-3">🌡️</div>
                <Card.Title className="text-success">Temperature Range</Card.Title>
                <p className="mb-1 text-muted">
                  Min: {Math.min(...forecast.map(f => safeGet(f, 'temp.min', 0)).filter(v => v !== 'N/A'))}°C
                </p>
                <p className="mb-0 text-muted">
                  Max: {Math.max(...forecast.map(f => safeGet(f, 'temp.max', 0)).filter(v => v !== 'N/A'))}°C
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 border-info border-opacity-25 bg-info bg-opacity-10">
              <Card.Body className="text-center">
                <div className="display-6 mb-3">💧</div>
                <Card.Title className="text-info">Humidity</Card.Title>
                <p className="mb-0 text-muted">
                  Avg: {Math.round(forecast.reduce((sum, f) => sum + (safeGet(f, 'humidity', 0) || 0), 0) / forecast.length)}%
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 border-warning border-opacity-25 bg-warning bg-opacity-10">
              <Card.Body className="text-center">
                <div className="display-6 mb-3">🌬️</div>
                <Card.Title className="text-warning">Wind</Card.Title>
                <p className="mb-0 text-muted">
                  Avg: {(forecast.reduce((sum, f) => sum + (safeGet(f, 'wind_speed', 0) || 0), 0) / forecast.length).toFixed(1)} m/s
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="h-100 border-primary border-opacity-25 bg-primary bg-opacity-10">
              <Card.Body className="text-center">
                <div className="display-6 mb-3">🌧️</div>
                <Card.Title className="text-primary">Rain Chance</Card.Title>
                <p className="mb-0 text-muted">
                  High: {Math.max(...forecast.map(f => safeGet(f, 'pop', 0)).filter(v => v !== 'N/A'))}%
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Daily Forecast Grid */}
        <div className="mb-5">
          <h2 className="text-center mb-4 text-success">📅 30-Day Weather Forecast</h2>
          <Row className="g-4">
            {forecast.map((day, index) => {
              // Debug logging
              console.log(`🌤️ Processing day ${index}:`, day);
              
              // Safe data extraction with fallbacks
              const weatherDescription = safeGet(day, 'weather.0.description', 'Clear sky');
              const tempDay = safeGet(day, 'temp.day', 0);
              const tempMin = safeGet(day, 'temp.min', 0);
              const tempMax = safeGet(day, 'temp.max', 0);
              const tempNight = safeGet(day, 'temp.night', 0);
              const humidity = safeGet(day, 'humidity', 0);
              const windSpeed = safeGet(day, 'wind_speed', 0);
              const clouds = safeGet(day, 'clouds', 0);
              const pop = safeGet(day, 'pop', 0);
              const pressure = safeGet(day, 'pressure', 0);
              const visibility = safeGet(day, 'visibility', 10000);
              const uvi = safeGet(day, 'uvi', 0);
              const agriculturalInsights = safeGet(day, 'agricultural_insights', []);

              console.log(`📊 Day ${index} extracted data:`, {
                weatherDescription,
                tempDay,
                humidity,
                windSpeed,
                agriculturalInsights
              });

              return (
                <Col key={index} lg={4} md={6}>
                  <Card className="h-100 border-success border-opacity-25 shadow-sm">
                    {/* Date Header */}
                    <Card.Header className="bg-success text-white text-center">
                      <h5 className="mb-2">
                        {day.dt ? new Date(day.dt * 1000).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        }) : 'Date N/A'}
                      </h5>
                      <div className="display-6 mb-2">
                        {getWeatherIcon(weatherDescription)}
                      </div>
                      <p className="mb-0 text-capitalize">{weatherDescription}</p>
                    </Card.Header>

                    <Card.Body className="bg-light">
                      {/* Temperature Section */}
                      <div className="text-center mb-3">
                        <div className={`display-6 fw-bold text-${getTemperatureColor(tempDay)}`}>
                          {tempDay}°C
                        </div>
                        <div className="row g-2 mt-2">
                          <div className="col-4">
                            <small className="text-muted">Min: {tempMin}°C</small>
                          </div>
                          <div className="col-4">
                            <small className="text-muted">Max: {tempMax}°C</small>
                          </div>
                          <div className="col-4">
                            <small className="text-muted">Night: {tempNight}°C</small>
                          </div>
                        </div>
                      </div>

                      {/* Weather Details */}
                      <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">💧 Humidity:</span>
                          <Badge bg={getHumidityColor(humidity)}>{humidity}%</Badge>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">🌬️ Wind:</span>
                          <Badge bg={getWindColor(windSpeed)}>{windSpeed} m/s</Badge>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">☁️ Clouds:</span>
                          <span className="text-muted">{clouds}%</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">🌧️ Rain:</span>
                          <span className="text-muted">{pop}%</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">🌡️ Pressure:</span>
                          <span className="text-muted">{pressure} hPa</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="text-muted">👁️ Visibility:</span>
                          <span className="text-muted">{(visibility / 1000).toFixed(1)} km</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="text-muted">☀️ UV Index:</span>
                          <span className="text-muted">{uvi}</span>
                        </div>
                      </div>

                      {/* Agricultural Insights */}
                      <div className="bg-success bg-opacity-10 rounded p-3 border border-success border-opacity-25">
                        <h6 className="text-success mb-2">🌱 Farming Tips</h6>
                        {Array.isArray(agriculturalInsights) && agriculturalInsights.length > 0 ? (
                          agriculturalInsights.map((insight, idx) => (
                            <div key={idx} className="small text-success mb-1">
                              {insight}
                            </div>
                          ))
                        ) : (
                          <div className="small text-success">
                            🌾 Monitor weather conditions for optimal farming decisions
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </div>

        {/* Farming Recommendations */}
        <div className="mb-5">
          <h2 className="text-center mb-4 text-success">🚜 Farming Recommendations</h2>
          <Row className="g-4">
            <Col md={6} lg={3}>
              <Card className="h-100 border-success border-opacity-25 bg-success bg-opacity-5">
                <Card.Body className="text-center">
                  <div className="display-4 mb-3 text-success">🌾</div>
                  <Card.Title className="text-success">Crop Management</Card.Title>
                  <ul className="list-unstyled text-start">
                    <li className="mb-2 text-muted">🌱 Monitor soil moisture levels daily</li>
                    <li className="mb-2 text-muted">💧 Adjust irrigation based on precipitation forecasts</li>
                    <li className="mb-0 text-muted">🛡️ Protect crops during extreme weather events</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3}>
              <Card className="h-100 border-info border-opacity-25 bg-info bg-opacity-5">
                <Card.Body className="text-center">
                  <div className="display-4 mb-3 text-info">🌱</div>
                  <Card.Title className="text-info">Planting Schedule</Card.Title>
                  <ul className="list-unstyled text-start">
                    <li className="mb-2 text-muted">📅 Plan planting around optimal temperature windows</li>
                    <li className="mb-2 text-muted">🦠 Consider humidity for disease prevention</li>
                    <li className="mb-0 text-muted">🌬️ Monitor wind conditions for spraying operations</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3}>
              <Card className="h-100 border-warning border-opacity-25 bg-warning bg-opacity-5">
                <Card.Body className="text-center">
                  <div className="display-4 mb-3 text-warning">💧</div>
                  <Card.Title className="text-warning">Irrigation Planning</Card.Title>
                  <ul className="list-unstyled text-start">
                    <li className="mb-2 text-muted">🌧️ Reduce irrigation when rain is forecasted</li>
                    <li className="mb-2 text-muted">☀️ Increase frequency during dry spells</li>
                    <li className="mb-0 text-muted">📊 Monitor soil moisture sensors</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} lg={3}>
              <Card className="h-100 border-primary border-opacity-25 bg-primary bg-opacity-5">
                <Card.Body className="text-center">
                  <div className="display-4 mb-3 text-primary">🛡️</div>
                  <Card.Title className="text-primary">Protection Measures</Card.Title>
                  <ul className="list-unstyled text-start">
                    <li className="mb-2 text-muted">🌳 Use windbreaks for tall crops</li>
                    <li className="mb-2 text-muted">🧪 Apply fungicides during high humidity</li>
                    <li className="mb-0 text-muted">🌞 Provide shade during high UV periods</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </div>
      </Container>

      {/* Footer */}
      <footer className="bg-success text-white text-center py-4">
        <Container>
          <p className="mb-1">🌾 Data provided by OpenWeatherMap API | Designed for Agricultural Excellence</p>
          <p className="mb-0 small">Last updated: {new Date().toLocaleString()}</p>
        </Container>
      </footer>
    </div>
  );
};

export default Forecast;