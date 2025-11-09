import React, { useState, useEffect } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@fortawesome/fontawesome-free/css/all.min.css'

function AgroNews () {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [filteredNews, setFilteredNews] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const articlesPerPage = 12

  const API_KEY = '727f534f0d5d4a4a990bebf44e924993'
  const API_URL = `https://newsapi.org/v2/everything?q=agriculture&language=en&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`

  const categories = [
    { id: 'all', name: 'All News', icon: 'fas fa-newspaper' },
    { id: 'farming', name: 'Farming', icon: 'fas fa-tractor' },
    { id: 'crops', name: 'Crops', icon: 'fas fa-seedling' },
    { id: 'markets', name: 'Agri Markets', icon: 'fas fa-chart-line' },
    { id: 'technology', name: 'Agri Tech', icon: 'fas fa-microchip' },
    { id: 'policy', name: 'Policy', icon: 'fas fa-balance-scale' },
    { id: 'climate', name: 'Climate', icon: 'fas fa-cloud-sun' }
  ]



  useEffect(() => {
    fetchNews()
  }, [])

  useEffect(() => {
    const filtered = news.filter(article => {
      const matchesSearch =
        article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.description?.toLowerCase().includes(searchTerm.toLowerCase())

      if (selectedCategory === 'all') return matchesSearch

      // Simple category filtering based on keywords
      const categoryKeywords = {
        farming: [
          'farm',
          'farming',
          'farmer',
          'agriculture',
          'harvest',
          'livestock'
        ],
        crops: [
          'crop',
          'crops',
          'wheat',
          'rice',
          'maize',
          'soybean',
          'cotton',
          'sugarcane',
          'paddy'
        ],
        markets: [
          'market',
          'agri market',
          'mandi',
          'price',
          'commodity',
          'trade',
          'auction'
        ],
        technology: [
          'tech',
          'technology',
          'innovation',
          'drone',
          'sensor',
          'automation',
          'ai',
          'machine learning'
        ],
        policy: [
          'policy',
          'government',
          'scheme',
          'subsidy',
          'regulation',
          'law',
          'bill',
          'act'
        ],
        climate: [
          'climate',
          'weather',
          'rain',
          'drought',
          'flood',
          'monsoon',
          'temperature',
          'environment'
        ]
      }

      const keywords = categoryKeywords[selectedCategory] || []
      const matchesCategory = keywords.some(
        keyword =>
          article.title?.toLowerCase().includes(keyword) ||
          article.description?.toLowerCase().includes(keyword)
      )

      return matchesSearch && matchesCategory
    })

    setFilteredNews(filtered)
    setCurrentPage(1)
    setTotalPages(Math.ceil(filtered.length / articlesPerPage))
  }, [searchTerm, news, selectedCategory])

  const fetchNews = async () => {
    try {
      setLoading(true)
      const res = await fetch(API_URL)
      const data = await res.json()
      if (data.status === 'ok') {
        setNews(data.articles)
        setFilteredNews(data.articles)
        setTotalPages(Math.ceil(data.articles.length / articlesPerPage))
      } else {
        throw new Error(data.message || 'API Error')
      }
    } catch (err) {
      setError('Failed to fetch news. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = dateString => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getCurrentArticles = () => {
    const startIndex = (currentPage - 1) * articlesPerPage
    return filteredNews.slice(startIndex, startIndex + articlesPerPage)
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
          className={`btn ${i === currentPage ? 'btn-success' : 'btn-outline-success'} mx-1`}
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

  if (loading)
    return (
      <div className='min-vh-100 d-flex align-items-center justify-content-center'>
        <div className='text-center'>
          <div className='spinner-border text-success mb-3' role='status'>
            <span className='visually-hidden'>Loading...</span>
          </div>
          <p className='text-success'>Fetching latest Agricultural News...</p>
        </div>
      </div>
    )

  if (error)
    return (
      <div className='min-vh-100 d-flex align-items-center justify-content-center'>
        <div className='text-center'>
          <i className='fas fa-exclamation-triangle text-danger mb-3' style={{fontSize: '3rem'}}></i>
          <p className='text-danger mb-3'>{error}</p>
          <button className='btn btn-danger' onClick={fetchNews}>
            <i className='fas fa-redo me-2'></i> Try Again
          </button>
        </div>
      </div>
    )

  return (
    <div className="bg-light min-vh-100">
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
      <section className="bg-gradient-success text-white py-5">
        <div className="container">
          <div className="text-center">
            <h1 className="display-4 fw-bold mb-3">
              <i className="fas fa-leaf me-3"></i>
              Agricultural News
            </h1>
            <p className="lead mb-2">
              Stay updated with the climate, policies, crops, and agricultural
              developments
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-4 bg-light">
        <div className="container">
          <div className="row justify-content-center mb-4">
            <div className="col-md-6">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search for agricultural news..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-center flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                className={`btn ${
                  selectedCategory === category.id
                    ? "btn-success"
                    : "btn-outline-success"
                } d-flex align-items-center gap-2`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <i className={category.icon}></i>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* News Grid */}
      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {getCurrentArticles().map((article, index) => (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className="card h-100 shadow-sm card-hover">
                  <img
                    src={article.urlToImage || "Agro.jpg"}
                    className="card-img-top"
                    style={{ height: "200px", objectFit: "cover" }}
                    alt={article.title}
                  />
                  <div className="card-body">
                    <span className="badge bg-success mb-2">
                      <i className="fas fa-clock me-1"></i>
                      {formatDate(article.publishedAt)}
                    </span>
                    <h5 className="card-title">{article.title}</h5>
                    <p className="card-text text-muted">
                      {article.description}
                    </p>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-success w-100"
                    >
                      <i className="fas fa-external-link-alt me-2"></i>
                      Read Full Article
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && renderPagination()}
        </div>
      </section>
    </div>
  );
}

export default AgroNews
