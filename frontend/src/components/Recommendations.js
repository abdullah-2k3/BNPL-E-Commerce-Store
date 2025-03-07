import React, { useEffect, useState, useCallback } from 'react';
import { Card, Row, Col, Container, Alert } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const Recommendations = ({ maxItems = 4 }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchRecommendations = useCallback(async () => {
        try {
            setError(null);
            const { data } = await axios.get('/api/v1/recommendations');
            setRecommendations(data.slice(0, maxItems));
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Failed to fetch recommendations';
            setError(errorMessage);
            // Don't log in production
            if (process.env.NODE_ENV === 'development') {
                console.error('Error fetching recommendations:', err);
            }
        } finally {
            setLoading(false);
        }
    }, [maxItems]);

    useEffect(() => {
        fetchRecommendations();
    }, [fetchRecommendations]);

    const handleProductClick = useCallback((productId) => {
        navigate(`/product/${productId}`);
    }, [navigate]);

    if (loading) {
        return (
            <Container className="my-4">
                <h2>Loading Recommendations...</h2>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="my-4">
                <Alert variant="danger">
                    {error}
                </Alert>
            </Container>
        );
    }

    if (!recommendations.length) {
        return null;
    }

    return (
        <Container className="my-4">
            <h2 className="mb-4">Recommended for You</h2>
            <Row xs={1} md={2} lg={4} className="g-4">
                {recommendations.map((product) => (
                    <Col key={product._id}>
                        <Card 
                            className="h-100 product-card" 
                            onClick={() => handleProductClick(product._id)}
                            style={{ cursor: 'pointer' }}
                        >
                            {product.images?.[0]?.url && (
                                <Card.Img 
                                    variant="top" 
                                    src={product.images[0].url} 
                                    alt={product.name}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                />
                            )}
                            <Card.Body>
                                <Card.Title>{product.name}</Card.Title>
                                <Card.Text>
                                    <strong>Price: ${product.price}</strong>
                                </Card.Text>
                                <Card.Text>
                                    {product.category} - {product.brand}
                                </Card.Text>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

Recommendations.propTypes = {
    maxItems: PropTypes.number
};

export default Recommendations;
