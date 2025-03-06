import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function VenderAnalytics() {
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();
  const [totalSales, setTotalSales] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  const [customerDemographics, setCustomerDemographics] = useState({});
  const [ageData, setAgeData] = useState([]);
  const [cityData, setCityData] = useState([]);
  const [provinceData, setProvinceData] = useState([]);
  const [ageRevenue, setAgeRevenue] = useState([]);
  const [cityRevenue, setCityRevenue] = useState([]);
  const [provinceRevenue, setProvinceRevenue] = useState([]);
  
  useEffect(() => {
    if (!userId) {
      navigate('/login');
    } else {
      fetchAnalytics();
    }
  }, [userId, navigate]);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/custorder/vendorOrders/${userId}`);
      const fetchedOrders = response.data.orders || [];
      const completedOrders = fetchedOrders.filter(order => order.orderStatus === 'Completed');
      setTotalSales(completedOrders.length);
      setTotalRevenue(completedOrders.reduce((acc, order) => acc + order.totalPrice, 0));
      
      const productSales = {};
      completedOrders.forEach(order => {
        if (!productSales[order.productName]) {
          productSales[order.productName] = { name: order.productName, quantity: 0, revenue: 0 };
        }
        productSales[order.productName].quantity += order.quantity;
        productSales[order.productName].revenue += order.totalPrice;
      });
      setTopProducts(Object.values(productSales).sort((a, b) => b.quantity - a.quantity).slice(0, 5));

      // Customer demographics (count unique buyers)
      const customerCounts = {};
      fetchedOrders.forEach(order => {
        const buyer = order.buyerID?.username || 'Unknown';
        customerCounts[buyer] = (customerCounts[buyer] || 0) + 1;
      });
  
      // Sort customers by number of orders and take top 5
      const sortedCustomers = Object.entries(customerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5); // Get only top 5 customers
  
      setCustomerDemographics(Object.fromEntries(sortedCustomers));

      // Customer demographics (for quantity)
      const ageCounts = {};
      const cityCounts = {};
      const provinceCounts = {};
      const ageRevenueData = {};
      const cityRevenueData = {};
      const provinceRevenueData = {};

      fetchedOrders.forEach(order => {
        if (order.orderStatus === 'Completed') {
          const buyer = order.buyerID || {};
          if (buyer.age) {
            ageCounts[buyer.age] = (ageCounts[buyer.age] || 0) + order.quantity;
            ageRevenueData[buyer.age] = (ageRevenueData[buyer.age] || 0) + order.totalPrice;
          }
          if (buyer.city) {
            cityCounts[buyer.city] = (cityCounts[buyer.city] || 0) + order.quantity;
            cityRevenueData[buyer.city] = (cityRevenueData[buyer.city] || 0) + order.totalPrice;
          }
          if (buyer.province) {
            provinceCounts[buyer.province] = (provinceCounts[buyer.province] || 0) + order.quantity;
            provinceRevenueData[buyer.province] = (provinceRevenueData[buyer.province] || 0) + order.totalPrice;
          }
        }
      });

      setAgeData(ageCounts);
      setCityData(cityCounts);
      setProvinceData(provinceCounts);

      setAgeRevenue(ageRevenueData);
      setCityRevenue(cityRevenueData);
      setProvinceRevenue(provinceRevenueData);

    } catch (err) {
      console.error('Error fetching analytics data:', err);
    }
  };

  const getSaleChartData = (data) => ({
    labels: Object.keys(data),
    datasets: [
      {
        label: 'Quantity Sold',
        data: Object.values(data),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
      },
    ],
  });
  
  const getRevenueChartData = (data, revenueData = {}) => ({
    labels: Object.keys(data),
    datasets: [
      {
        label: 'Revenue (Rs.)',
        data: Object.keys(data).map(key => revenueData[key] !== undefined ? revenueData[key] : 0),
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
      },
    ],
  });


  return (
    <div className="container mt-5">
      <button className="btn btn-secondary mb-4" onClick={() => navigate('/vendordashboard')}>Back to Dashboard</button>
        <h2>Sales Analytics</h2>
        <div className="row mb-4">
            <div className="col-md-3">
            <div className="card text-white bg-primary mb-3">
                <div className="card-header">Total Sales</div>
                <div className="card-body">
                <h5 className="card-title">{totalSales}</h5>
                </div>
            </div>
            </div>
            <div className="col-md-3">
            <div className="card text-white bg-success mb-3">
                <div className="card-header">Total Revenue</div>
                <div className="card-body">
                <h5 className="card-title">Rs.{totalRevenue.toFixed(2)}</h5>
                </div>
            </div>
            </div>
            <div className="col-md-3">
            <div className="card text-white bg-info mb-3">
                <div className="card-header">Top 5 Products</div>
                <div className="card-body">
                <ul className="list-unstyled">
                    {topProducts.length > 0 ? (
                    topProducts.map((product, index) => (
                        <li key={index}>
                        {product.name} - {product.quantity} sold
                        </li>
                    ))
                    ) : (
                    <li>No data available</li>
                    )}
                </ul>
                </div>
            </div>
            </div>
            <div className="col-md-3">
            <div className="card text-white bg-warning mb-3">
                <div className="card-header">Top 5 Customers</div>
                <div className="card-body">
                <ul className="list-unstyled">
                    {Object.entries(customerDemographics).length > 0 ? (
                    Object.entries(customerDemographics).map(([name, count], index) => (
                        <li key={index}>
                        {name}: {count} orders
                        </li>
                    ))
                    ) : (
                    <li>No data available</li>
                    )}
                </ul>
                </div>
            </div>
            </div>
        </div>
      <h3>Demographics Analytics</h3>
        <div className="row mb-4">
          <div className="col-md-4">
            <div className="card mb-3">
              <div className="card-header">Age Group Sales</div>
              <div className="card-body">
                <Bar data={getSaleChartData(ageData)} />
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card mb-3">
              <div className="card-header">City Sales</div>
              <div className="card-body">
                <Bar data={getSaleChartData(cityData)} />
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card mb-3">
              <div className="card-header">Province Sales</div>
              <div className="card-body">
                <Bar data={getSaleChartData(provinceData)} />
              </div>
            </div>
          </div>
        </div>
        <div className="row mb-4">
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-header">Age Group Sales</div>
            <div className="card-body">
              <Bar data={getRevenueChartData(ageData, ageRevenue)} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-header">City Sales</div>
            <div className="card-body">
              <Bar data={getRevenueChartData(cityData, cityRevenue)} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-header">Province Sales</div>
            <div className="card-body">
              <Bar data={getRevenueChartData(provinceData, provinceRevenue)} />
            </div>
          </div>
        </div>
      </div>
      </div>
  );
}

export default VenderAnalytics;











