import React from 'react';
import '../styles/Contact.css'; // ✅ Separate CSS file for styling

const Contact = () => {
  return (
    <div className="contact-container">
      <h2 className="contact-title">Contact Us</h2>

      <div className="contact-form">
        <h3 className="contact-subtitle">Leave a Message</h3>
        <p>If you have any questions, please send us a message using the form below, and we will get back to you as soon as possible.</p>

        <form>
          <div className="form-row">
            <input type="text" placeholder="Name" required />
            <input type="email" placeholder="Email" required />
          </div>
          <div className="form-row">
            <input type="text" placeholder="Address" required />
            <input type="text" placeholder="Phone Number" required />
          </div>
          <textarea placeholder="Message" rows="5" required></textarea>
          <button type="submit" className="btn-primary">Send Message</button>
        </form>
      </div>

      {/* Embedded Google Maps */}
      <div className="contact-map">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d10812.58364403484!2d74.35242533955076!3d31.47173229968553!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391904aab7da6639%3A0xf3b53d88e9e7616e!2sLUMS%20-%20Lahore%20University%20of%20Management%20Sciences!5e0!3m2!1sen!2s!4v1707500000000!5m2!1sen!2s"
          width="100%"
          height="400"
          style={{ border: "0" }}
          allowFullScreen=""
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
};

export default Contact;