import React, { useState, useEffect } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@fortawesome/fontawesome-free/css/all.min.css'

function Training () {
  const [trainings, settrainings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [filteredtrainings, setFilteredtrainings] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [selectedTraining, setSelectedTraining] = useState(null)
  const itemsPerPage = 6

  useEffect(() => {
    fetchtrainings()
  }, [])

  useEffect(() => {
    const filtered = trainings.filter(training => {
      const matchesSearch =
        training.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        training.description
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        training.duration?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        training.location?.toLowerCase().includes(searchTerm.toLowerCase())

      if (selectedType === 'all') return matchesSearch
      return matchesSearch && training.type === selectedType
    })

    setFilteredtrainings(filtered)
    setCurrentPage(1)
    setTotalPages(Math.ceil(filtered.length / itemsPerPage))
  }, [searchTerm, trainings, selectedType])

  const fetchtrainings = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('http://localhost:8000/core/get-trainings/')
      if (!response.ok) {
        throw new Error('Failed to fetch trainings data')
      }

      const data = await response.json()
      settrainings(data.trainings || [])
      setLastUpdated(data.last_updated)
    } catch (err) {
      setError('Failed to fetch trainings. Please try again later.')
      console.error('Error fetching trainings:', err)
    } finally {
      setLoading(false)
    }
  }

  const getCurrentItems = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredtrainings.slice(startIndex, startIndex + itemsPerPage)
  }

  const renderPagination = () => {
    const pages = []
    const maxVisible = 5
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    if (end - start < maxVisible) start = Math.max(1, end - maxVisible + 1)

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          className={`btn ${
            i === currentPage ? 'btn-success' : 'btn-outline-success'
          } mx-1`}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      )
    }

    return (
      <div className='d-flex justify-content-center align-items-center mt-4'>
        <button
          className='btn btn-outline-success mx-1'
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <i className='fas fa-chevron-left'></i>
        </button>
        {pages}
        <button
          className='btn btn-outline-success mx-1'
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <i className='fas fa-chevron-right'></i>
        </button>
      </div>
    )
  }

  const handleRegisterClick = training => {
    setSelectedTraining(training)
    setShowModal(true)
  }

  const handleConfirmRedirect = () => {
    if (selectedTraining) {
      // Generate NAARM registration URL based on training title
      const baseUrl = 'https://naarm.org.in/ongoing-training-programs/'
      window.open(baseUrl, '_blank', 'noopener,noreferrer')
    }
    setShowModal(false)
    setSelectedTraining(null)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedTraining(null)
  }

  if (loading) {
    return (
      <div className='min-vh-100 d-flex align-items-center justify-content-center'>
        <div className='text-center'>
          <div className='spinner-border text-success mb-3' role='status'>
            <span className='visually-hidden'>Loading...</span>
          </div>
          <p className='text-success'>Fetching latest training programs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='min-vh-100 d-flex align-items-center justify-content-center'>
        <div className='text-center'>
          <i
            className='fas fa-exclamation-triangle text-danger mb-3'
            style={{ fontSize: '3rem' }}
          ></i>
          <p className='text-danger mb-3'>{error}</p>
          <button className='btn btn-danger' onClick={fetchtrainings}>
            <i className='fas fa-redo me-2'></i> Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className='bg-light min-vh-100'>
      <style>{`
        .bg-gradient-success {
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
        }
        .card-hover:hover {
          transform: translateY(-5px);
          transition: transform 0.3s ease;
        }
      `}</style>

      {/* Header Section */}
      <section className='bg-gradient-success text-white py-5'>
        <div className='container'>
          <div className='text-center'>
            <h1 className='display-4 fw-bold mb-3'>
              <i className='fas fa-graduation-cap me-3'></i>
              Training Programs
            </h1>
            <p className='lead mb-2'>Discover training programs from NAARM</p>
            <p className='small fst-italic mb-0'>
              National Academy of Agricultural Research Management
            </p>
            {lastUpdated && (
              <p className='small mt-3 opacity-75'>
                <i className='fas fa-clock me-2'></i>
                Last updated: {new Date(lastUpdated).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className='bg-success text-white py-4'>
        <div className='container'>
          <div className='row text-center'>
            <div className='col-md-3 col-6 mb-3'>
              <div className='h2 fw-bold mb-1'>{trainings.length}</div>
              <div className='small'>Total Programs</div>
            </div>
            <div className='col-md-3 col-6 mb-3'>
              <div className='h2 fw-bold mb-1'>
                {trainings.filter(t => t.type === 'Training Program').length}
              </div>
              <div className='small'>Training Programs</div>
            </div>
            <div className='col-md-3 col-6 mb-3'>
              <div className='h2 fw-bold mb-1'>
                {trainings.filter(t => t.type === 'Workshop').length}
              </div>
              <div className='small'>Workshops</div>
            </div>
            <div className='col-md-3 col-6 mb-3'>
              <div className='h2 fw-bold mb-1'>
                {trainings.filter(t => t.type === 'training').length}
              </div>
              <div className='small'>Seminars</div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className='py-4 bg-light'>
        <div className='container'>
          <div className='row justify-content-center'>
            <div className='col-md-6'>
              <div className='input-group'>
                <input
                  type='text'
                  className='form-control'
                  placeholder='Search for training programs...'
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
                <span className='input-group-text'>
                  <i className='fas fa-search'></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trainings Grid */}
      <section className='py-5'>
        <div className='container'>
          <div className='row g-4'>
            {getCurrentItems().map((training, index) => (
              <div className='col-lg-4 col-md-6' key={index}>
                <div className='card h-100 shadow-sm card-hover'>
                  <div className='card-body'>
                    <span className='badge bg-success mb-2'>
                      <i className='fas fa-graduation-cap me-1'></i>
                      {training.type}
                    </span>
                    <h5 className='card-title'>{training.title}</h5>
                    <div className='mb-3'>
                      <div className='d-flex align-items-center mb-1'>
                        <small className='text-muted'>
                          <b>Start Date:</b> {training.duration}
                        </small>
                      </div>
                      <div className='d-flex align-items-center mb-1'>
                        <small className='text-muted'>
                          <b>End Date:</b> {training.location}
                        </small>
                      </div>
                      <div className='d-flex align-items-center'>
                        <i className='fas fa-building text-success me-2'></i>
                        <small className='text-muted'>{training.source}</small>
                      </div>
                    </div>
                    <p className='card-text text-muted'>
                      {training.description}
                    </p>
                    <button
                      className='btn btn-success w-100'
                      onClick={() => handleRegisterClick(training)}
                    >
                      <i className='fas fa-user-plus me-2'></i>
                      Register Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && renderPagination()}
        </div>
      </section>

      {/* Confirmation Modal */}
      {showModal && (
        <div
          className='modal fade show d-block'
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className='modal-dialog modal-dialog-centered'>
            <div className='modal-content'>
              <div className='modal-header bg-success text-white'>
                <h5 className='modal-title'>
                  <i className='fas fa-external-link-alt me-2'></i>
                  Redirect to External Site
                </h5>
                <button
                  type='button'
                  className='btn-close btn-close-white'
                  onClick={handleCloseModal}
                ></button>
              </div>
              <div className='modal-body'>
                <div className='text-center mb-3'>
                  <i
                    className='fas fa-info-circle text-info'
                    style={{ fontSize: '3rem' }}
                  ></i>
                </div>
                <p className='text-center'>
                  You are about to be redirected to the official NAARM website
                  to register for:
                </p>
                <div className='alert alert-info'>
                  <strong>{selectedTraining?.title}</strong>
                </div>
                <p className='text-center small text-muted'>
                  This will open in a new tab. Please ensure you have pop-ups
                  enabled.
                </p>
              </div>
              <div className='modal-footer'>
                <button
                  type='button'
                  className='btn btn-secondary'
                  onClick={handleCloseModal}
                >
                  <i className='fas fa-times me-2'></i>
                  Cancel
                </button>
                <button
                  type='button'
                  className='btn btn-success'
                  onClick={handleConfirmRedirect}
                >
                  <i className='fas fa-external-link-alt me-2'></i>
                  Continue to NAARM
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Training
