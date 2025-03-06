import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/signup.css';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

function Signup() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    surname: '',
    age: '',
    address: '',
    city: '',
    province: '',
    country: '',
    role: 'customer',
    username: '',
    email: '',
    password: '',
    contactNo: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      contactNo: value,
    }));
  };

  const handleNext = () => {
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:8000/user/create', formData);
      if (response.status === 201) {
        console.log('Signup successful');
        navigate('/login');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="signup-page">
      <nav className="custom-navbar">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/contact" className="nav-link">Contact Us</Link>
      </nav>
      
      <section className="signup-form-container">
        <div className="signup-card">
          <h2 className="signup-title">Sign Up</h2>
          {error && <p className="error-message">{error}</p>}
          
          {step === 1 && (
            <div>
              <input type="text" name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} required />
              <input type="text" name="surname" placeholder="Surname" value={formData.surname} onChange={handleChange} required />
              <input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} required />
              <input type="text" name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
              <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
              <input type="text" name="province" placeholder="Province" value={formData.province} onChange={handleChange} required />
              <input type="text" name="country" placeholder="Country" value={formData.country} onChange={handleChange} required />
              <div className="role-container">
                <label>Role</label>
                <select name="role" value={formData.role} onChange={handleChange}>
                  <option value="customer">Customer</option>
                  <option value="vendor">Vendor</option>
                </select>
              </div>
              <button type="button" className="signup-btn" onClick={handleNext}>Next</button>
            </div>
          )}
          
          {step === 2 && (
            <form onSubmit={handleSubmit}>
              <input type="text" name="username" placeholder="Username" value={formData.username} onChange={handleChange} required />
              <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
              <div className="password-container">
                <input type={showPassword ? 'text' : 'password'} name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
                <button type="button" className="toggle-password" onClick={togglePasswordVisibility}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <PhoneInput country={'pk'} value={formData.contactNo} onChange={handlePhoneChange} inputClass="phone-input" required />
              <div className="button-group">
                <button type="button" className="signup-btn" onClick={handleBack}>Back</button>
                <button type="submit" className="signup-btn">Sign Up</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default Signup;