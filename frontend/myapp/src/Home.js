import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap'
import { Link } from 'react-router-dom'

const Home = () => {
  const [coords, setCoords] = useState(null)
  const [loadingLocation, setLoadingLocation] = useState(true)
  const [weatherData, setWeatherData] = useState(null)
  const [soilData, setSoilData] = useState(null)

  // Step 1: Get coordinates
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async position => {
          const latitude = position.coords.latitude.toFixed(4)
          const longitude = position.coords.longitude.toFixed(4)
          setCoords({ latitude, longitude })
          setLoadingLocation(false)
        },
        error => {
          console.error('Geolocation error:', error)
          setLoadingLocation(false)
        }
      )
    } else {
      alert('Geolocation not supported by your browser')
      setLoadingLocation(false)
    }
  }, [])

  // Step 2: Fetch Weather and Soil Data when coordinates are available
  useEffect(() => {
    if (coords) {
      fetchWeather(coords.latitude, coords.longitude)
      fetchSoil(coords.latitude, coords.longitude)
    }
  }, [coords])

  const fetchWeather = async (lat, lon) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/core/get-weather/?lat=${lat}&lon=${lon}`
      )
      setWeatherData(response.data)
    } catch (error) {
      console.error('Weather API Error:', error)
    }
  }

  const fetchSoil = async (lat, lon) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/core/get-soil/?lat=${lat}&lon=${lon}`
      )
      setSoilData(response.data)
    } catch (error) {
      console.error('Soil API Error:', error)
    }
  }

  return (
    <div>
      {/* Hero */}
      <div className='container-fluid bg-success bg-gradient text-white py-5'>
        <div className='container'>
          <div className='row align-items-center g-4'>
            <div className='col-lg-7'>
              <h1 className='display-5 fw-bold'>AgroCare360</h1>
              <p className='lead mb-4'>Empowering farmers with AI-driven weather, soil and market insights to grow better, sell smarter, and earn more.</p>
              <div className='d-flex gap-2'>
                <a href='#insights' className='btn btn-light text-success fw-semibold'>View Insights</a>
                <Link to='/register' className='btn btn-outline-light'>Create Account</Link>
              </div>
            </div>
            <div className='col-lg-5'>
              <img src={process.env.PUBLIC_URL + '/Agro.jpeg'} alt='Farming' className='img-fluid rounded shadow-sm' />
            </div>
          </div>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className='container py-5'>
        <div className='row text-center g-4'>
          <div className='col-6 col-lg-3'>
            <div className='card h-100 shadow-sm border-0'>
              <div className='card-body'>
                <div className='display-6 text-success mb-2'>🌤️</div>
                <h5 className='card-title'>Local Weather</h5>
                <p className='text-muted mb-0'>Accurate forecasts to plan irrigation and field work.</p>
              </div>
            </div>
          </div>
          <div className='col-6 col-lg-3'>
            <div className='card h-100 shadow-sm border-0'>
              <div className='card-body'>
                <div className='display-6 text-success mb-2'>🧪</div>
                <h5 className='card-title'>Soil Insights</h5>
                <p className='text-muted mb-0'>Know soil pH and nutrients for better fertilization.</p>
              </div>
            </div>
          </div>
          <div className='col-6 col-lg-3'>
            <div className='card h-100 shadow-sm border-0'>
              <div className='card-body'>
                <div className='display-6 text-success mb-2'>📈</div>
                <h5 className='card-title'>Mandi Prices</h5>
                <p className='text-muted mb-0'>Track APMC prices to sell at the right time.</p>
              </div>
            </div>
          </div>
          <div className='col-6 col-lg-3'>
            <div className='card h-100 shadow-sm border-0'>
              <div className='card-body'>
                <div className='display-6 text-success mb-2'>📚</div>
                <h5 className='card-title'>Training & Schemes</h5>
                <p className='text-muted mb-0'>Learn best practices and claim government benefits.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insights Section */}
      <div id='insights' className='container pb-5'>
        <h3 className='text-center mb-4'>Your Location-Based Insights</h3>
        <Row className='justify-content-center'>
          <Col md={6} lg={4}>
            <Card className='text-center shadow-sm border-0 h-100'>
              <Card.Body>
                <Card.Title>📍 Location</Card.Title>
                {loadingLocation ? (
                  <Spinner animation='border' variant='success' />
                ) : coords ? (
                  <p className='mb-0'>
                    Latitude: {coords.latitude}
                    <br />
                    Longitude: {coords.longitude}
                  </p>
                ) : (
                  <p className='mb-0'>Unable to fetch location.</p>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={4} className='mt-4 mt-md-0'>
            <Card className='shadow-sm border-0 h-100'>
              <Card.Body>
                <Card.Title>🌤️ Current Weather</Card.Title>
                {weatherData ? (
                  <>
                    <p className='mb-1'><strong>Location:</strong> {weatherData.city?.name}</p>
                    <p className='mb-1'><strong>Temp:</strong> {weatherData.list[0].main.temp}°C</p>
                    <p className='mb-0'><strong>Condition:</strong> {weatherData.list[0].weather[0].description}</p>
                  </>
                ) : (
                  <p className='mb-0'>Fetching weather data...</p>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={4} className='mt-4 mt-lg-0'>
            <Card className='shadow-sm border-0 h-100'>
              <Card.Body>
                <Card.Title>🧪 Soil Insights</Card.Title>
                {soilData ? (
                  <>
                    <p className='mb-1'><strong>Depth:</strong> {soilData.depths?.[0]?.label || 'Available soon'}</p>
                    <p className='mb-1'><strong>pH Level:</strong> {soilData.properties?.phh2o?.values[0]?.value || 'N/A'}</p>
                    <p className='mb-0'><strong>Organic Carbon:</strong> {soilData.properties?.ocd?.values[0]?.value || 'N/A'} g/kg</p>
                  </>
                ) : (
                  <p className='mb-0'>Fetching soil data...</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Quick Links */}
      <div className='container pb-5'>
        <div className='row g-4'>
          <div className='col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 h-100'>
              <div className='card-body d-flex flex-column'>
                <h5 className='card-title'>📈 APMC Mandi Prices</h5>
                <p className='flex-grow-1 text-muted'>Stay updated with latest mandi prices across regions.</p>
                <Link to='/apmc-prices' className='btn btn-success'>View All</Link>
              </div>
            </div>
          </div>
          <div className='col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 h-100'>
              <div className='card-body d-flex flex-column'>
                <h5 className='card-title'>🏛️ Government Schemes</h5>
                <p className='flex-grow-1 text-muted'>Discover subsidies and schemes you are eligible for.</p>
                <Link to='/gov-schemes' className='btn btn-success'>View All</Link>
              </div>
            </div>
          </div>
          <div className='col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 h-100'>
              <div className='card-body d-flex flex-column'>
                <h5 className='card-title'>📅 30-Day Forecast</h5>
                <p className='flex-grow-1 text-muted'>Plan sowing, irrigation and harvest with confidence.</p>
                <Link to='/forecast' className='btn btn-success'>View All</Link>
              </div>
            </div>
          </div>
          <div className='col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 h-100'>
              <div className='card-body d-flex flex-column'>
                <h5 className='card-title'>🎓 Training Programs</h5>
                <p className='flex-grow-1 text-muted'>Upskill yourself with the latest agricultural practices.</p>
                <Link to='/training' className='btn btn-success'>View All</Link>
              </div>
            </div>
          </div>
          <div className='col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 h-100'>
              <div className='card-body d-flex flex-column'>
                <h5 className='card-title'>📰 Agricultural News</h5>
                <p className='flex-grow-1 text-muted'>Latest developments and updates from the agri world.</p>
                <Link to='/agricultural-news' className='btn btn-success'>View All</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Band */}
      <div className='container-fluid bg-light py-4'>
        <div className='container'>
          <div className='row text-center g-4'>
            <div className='col-6 col-md-3'>
              <h3 className='text-success mb-0'>50k+</h3>
              <small className='text-muted'>Farmers served</small>
            </div>
            <div className='col-6 col-md-3'>
              <h3 className='text-success mb-0'>1M+</h3>
              <small className='text-muted'>Data points</small>
            </div>
            <div className='col-6 col-md-3'>
              <h3 className='text-success mb-0'>500+</h3>
              <small className='text-muted'>Markets tracked</small>
            </div>
            <div className='col-6 col-md-3'>
              <h3 className='text-success mb-0'>24x7</h3>
              <small className='text-muted'>Support</small>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className='container py-5'>
        <h3 className='text-center mb-4'>What farmers say</h3>
        <div className='row g-4'>
          <div className='col-md-4'>
            <div className='card border-0 shadow-sm h-100'>
              <div className='card-body'>
                <p className='mb-2'>“AgroCare360 helped me plan irrigation and saved water.”</p>
                <small className='text-muted'>— Ramesh, Maharashtra</small>
              </div>
            </div>
          </div>
          <div className='col-md-4'>
            <div className='card border-0 shadow-sm h-100'>
              <div className='card-body'>
                <p className='mb-2'>“I sold my crop at better prices tracking APMC trends.”</p>
                <small className='text-muted'>— Kavita, Gujarat</small>
              </div>
            </div>
          </div>
          <div className='col-md-4'>
            <div className='card border-0 shadow-sm h-100'>
              <div className='card-body'>
                <p className='mb-2'>“The training section is very useful for new techniques.”</p>
                <small className='text-muted'>— Abdul, Telangana</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className='container pb-5'>
        <div className='row justify-content-center'>
          <div className='col-lg-8'>
            <div className='card border-0 shadow-sm'>
              <div className='card-body p-4'>
                <div className='row align-items-center g-3'>
                  <div className='col-md'>
                    <h5 className='mb-1'>Get weekly agri insights</h5>
                    <small className='text-muted'>Subscribe to our newsletter for tips and updates.</small>
                  </div>
                  <div className='col-md-6'>
                    <div className='input-group'>
                      <input type='email' className='form-control' placeholder='Enter your email' />
                      <button className='btn btn-success' type='button'>Subscribe</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className='bg-dark text-white text-center p-3'>
        <p className='mb-0'>&copy; {new Date().getFullYear()} AgroCare360</p>
      </footer>
    </div>
  )
}

export default Home
