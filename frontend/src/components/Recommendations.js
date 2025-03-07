import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Container } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Recommendations = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const { data } = await axios.get('/api/v1/recommendations');
                setRecommendations(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching recommendations:', error);
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    if (loading) {
        return (
            <Container className="my-4">
                <h2>Loading Recommendations...</h2>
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
                            {product.images && product.images[0] && (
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

export default Recommendations;
