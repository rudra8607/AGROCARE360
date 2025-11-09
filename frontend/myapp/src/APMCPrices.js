import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Spinner,
  Alert,
  Badge
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const APMCPrices = () => {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [sortField, setSortField] = useState("CommodityName");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchAPMCPrices();
  }, []);

  const fetchAPMCPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        "http://localhost:8000/core/get-apmc-rates/"
      );
      const responseData = response.data.CommodityData || [];
      setData(responseData);
      setFiltered(responseData);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      console.error("Error fetching APMC data:", err);
      setError("Failed to fetch market prices. Please try again later.");
      // Fallback data
      const fallbackData = [
        {
          CommodityName: "Wheat",
          MinRate: "2200",
          MaxRate: "2400",
          ModalRate: "2300"
        },
        {
          CommodityName: "Rice",
          MinRate: "1800",
          MaxRate: "2000",
          ModalRate: "1900"
        },
        {
          CommodityName: "Cotton",
          MinRate: "6500",
          MaxRate: "7000",
          ModalRate: "6750"
        },
        {
          CommodityName: "Soybean",
          MinRate: "4200",
          MaxRate: "4500",
          ModalRate: "4350"
        },
        {
          CommodityName: "Maize",
          MinRate: "1800",
          MaxRate: "2000",
          ModalRate: "1900"
        },
        {
          CommodityName: "Pulses",
          MinRate: "5500",
          MaxRate: "6000",
          ModalRate: "5750"
        },
        {
          CommodityName: "Vegetables",
          MinRate: "1500",
          MaxRate: "2000",
          ModalRate: "1750"
        },
        {
          CommodityName: "Fruits",
          MinRate: "3000",
          MaxRate: "4000",
          ModalRate: "3500"
        }
      ];
      setData(fallbackData);
      setFiltered(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  // SEARCH
  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    const filteredData = data.filter((item) =>
      item.CommodityName.toLowerCase().includes(lower)
    );
    setFiltered(filteredData);
    setCurrentPage(1);
  }, [searchTerm, data]);

  // SORT
  const sortData = (field) => {
    const order = field === sortField && sortOrder === "asc" ? "desc" : "asc";
    const sorted = [...filtered].sort((a, b) => {
      let x = a[field];
      let y = b[field];
      if (!isNaN(x) && !isNaN(y)) {
        x = Number(x);
        y = Number(y);
      }
      return order === "asc" ? (x > y ? 1 : -1) : x < y ? 1 : -1;
    });
    setSortField(field);
    setSortOrder(order);
    setFiltered(sorted);
  };

  // PAGINATION
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentData = filtered.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const date = new Date().toLocaleDateString();

  const getPriceChange = (minRate, maxRate) => {
    const min = parseFloat(minRate);
    const max = parseFloat(maxRate);
    const avg = (min + max) / 2;
    const change = ((max - min) / avg) * 100;
    return change.toFixed(1);
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <Container>
        <Row className="justify-content-center mb-4">
          <Col md={10}>
            <Card className="shadow">
              <Card.Header className="bg-success text-white text-center">
                <h2 className="mb-0">🌾 Today's APMC Market Rates</h2>
                <small>
                  Real-time commodity prices from Agricultural Produce Market
                  Committee
                </small>
              </Card.Header>
              <Card.Body>
                {error && (
                  <Alert variant="danger" className="mb-3">
                    <strong>⚠️ Error:</strong> {error}
                    <Button
                      variant="outline-danger"
                      size="sm"
                      className="ms-3"
                      onClick={fetchAPMCPrices}
                    >
                      Retry
                    </Button>
                  </Alert>
                )}

                <Row className="mb-3 align-items-center">
                  <Col md={3}>
                    <Badge bg="success" className="p-2">
                      📅 {date}
                    </Badge>
                  </Col>
                  <Col md={6}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="🔍 Search Commodity..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Col>
                  <Col md={3} className="text-end">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={fetchAPMCPrices}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Spinner
                            animation="border"
                            size="sm"
                            className="me-2"
                          />
                          Refreshing...
                        </>
                      ) : (
                        "🔄 Refresh"
                      )}
                    </Button>
                  </Col>
                </Row>

                {lastUpdated && (
                  <div className="text-muted text-center mb-3">
                    <small>Last updated: {lastUpdated}</small>
                  </div>
                )}

                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead className="bg-success text-white">
                      <tr>
                        <th
                          onClick={() => sortData("CommodityName")}
                          className="text-center"
                          style={{ cursor: "pointer" }}
                        >
                          Commodity Name{" "}
                          {sortField === "CommodityName" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th
                          onClick={() => sortData("MinRate")}
                          className="text-center"
                          style={{ cursor: "pointer" }}
                        >
                          Min Rate (₹){" "}
                          {sortField === "MinRate" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th
                          onClick={() => sortData("MaxRate")}
                          className="text-center"
                          style={{ cursor: "pointer" }}
                        >
                          Max Rate (₹){" "}
                          {sortField === "MaxRate" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th
                          onClick={() => sortData("ModalRate")}
                          className="text-center"
                          style={{ cursor: "pointer" }}
                        >
                          Modal Rate (₹){" "}
                          {sortField === "ModalRate" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th
                          onClick={() => sortData("PriceRange")}
                          className="text-center"
                          style={{ cursor: "pointer" }}
                        >
                          Price Range{" "}
                          {sortField === "PriceRange" &&
                            (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentData.length > 0 ? (
                        currentData.map((item, idx) => (
                          <tr key={idx} className="align-middle">
                            <td className="text-primary fw-bold">
                              {item.CommodityName}
                            </td>
                            <td className="text-center text-success">
                              ₹{item.MinRate}
                            </td>
                            <td className="text-center text-danger">
                              ₹{item.MaxRate}
                            </td>
                            <td className="text-center text-dark">
                              ₹
                              {Math.round(
                                (parseFloat(item.MinRate) +
                                  parseFloat(item.MaxRate)) /
                                  2
                              )}
                            </td>
                            <td className="text-center">
                              <Badge
                                bg={
                                  getPriceChange(item.MinRate, item.MaxRate) >
                                  10
                                    ? "warning"
                                    : "info"
                                }
                                text="dark"
                              >
                                {!isNaN(
                                  getPriceChange(item.MinRate, item.MaxRate)
                                )
                                  ? `${getPriceChange(
                                      item.MinRate,
                                      item.MaxRate
                                    )}%`
                                  : "N/A"}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="5"
                            className="text-center text-muted py-4"
                          >
                            {loading ? (
                              <>
                                <Spinner
                                  animation="border"
                                  variant="success"
                                  className="me-2"
                                />
                                Loading market data...
                              </>
                            ) : (
                              "No data found"
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-center mt-4">
                    <Button
                      variant="outline-success"
                      className="mx-1"
                      onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    
                    {[...Array(totalPages)].map((_, i) => (
                      <Button
                        key={i}
                        variant={currentPage === i + 1 ? "success" : "outline-success"}
                        className="mx-1"
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </Button>
                    ))}
                    
                    <Button
                      variant="outline-success"
                      className="mx-1"
                      onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}

                {/* Market Insights */}
                <Row className="mt-4">
                  <Col md={6}>
                    <Card className="text-center border-success">
                      <Card.Body>
                        <h5 className="text-success">📈 Highest Price</h5>
                        <p className="mb-0">
                          {data.length > 0
                            ? data.reduce((max, item) =>
                                parseFloat(item.MaxRate) >
                                parseFloat(max.MaxRate)
                                  ? item
                                  : max
                              ).CommodityName
                            : "N/A"}
                        </p>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="text-center border-info">
                      <Card.Body>
                        <h5 className="text-info">📊 Total Commodities</h5>
                        <p className="mb-0">{data.length}</p>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default APMCPrices;
