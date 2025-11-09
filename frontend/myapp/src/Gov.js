import React from 'react';

function GovSchemes() {
  return (
    <div className="container py-4">
      <h1 className="mb-3 text-success">Government Schemes</h1>
      <p className="text-muted">Discover subsidies and schemes you may be eligible for.</p>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">PM-KISAN</h5>
              <p className="card-text">Income support to farmer families via direct transfers.</p>
              <a className="btn btn-outline-success" href="https://pmkisan.gov.in/" target="_blank" rel="noreferrer">Learn More</a>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">KCC (Kisan Credit Card)</h5>
              <p className="card-text">Timely credit for cultivation and other needs.</p>
              <a className="btn btn-outline-success" href="https://www.myscheme.gov.in/schemes/kcc" target="_blank" rel="noreferrer">Learn More</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GovSchemes;
