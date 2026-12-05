import { useState } from "react";
import { ArrowRight, Search, MapPin, Star } from "lucide-react";
import "./Hero.css";

function Hero({ onSearch }) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(inputValue.trim());
    }
  };

  return (
    <section className="hero">
      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-badge">
            <Star size={16} fill="currentColor" />
            <span>Fast delivery. Fresh food.</span>
          </div>

          <h1>
            Your favorite food,
            <span> delivered fast.</span>
          </h1>

          <p className="hero-description">
            Discover delicious meals from your favorite local restaurants and
            get them delivered straight to your doorstep.
          </p>

          <form className="food-search" onSubmit={handleSubmit}>
            <Search size={21} />
            <input
              type="text"
              placeholder="Search for biryani, pizza, burgers, or restaurants..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit">
              Search
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="hero-location">
            <MapPin size={17} />
            <span>Delivering delicious food near you</span>
          </div>

          <div className="hero-stats">
            <div>
              <strong>500+</strong>
              <span>Restaurants</span>
            </div>
            <div>
              <strong>10K+</strong>
              <span>Happy Customers</span>
            </div>
            <div>
              <strong>30 min</strong>
              <span>Average Delivery</span>
            </div>
          </div>

          <a href="#restaurants" className="hero-explore-btn">
            Start exploring
            <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-visual">
          <div className="hero-glow"></div>
          <div className="food-circle food-circle-one"></div>
          <div className="food-circle food-circle-two"></div>

          <div className="hero-food-card main-food">
            <div className="food-image burger-image" style={{ overflow: "hidden", padding: 0 }}>
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80"
                alt="Classic Burger"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div className="main-food-info">
              <div>
                <span className="food-label">Popular today</span>
                <h3>Classic Burger</h3>
                <div className="food-rating">
                  <Star size={15} fill="currentColor" />
                  <span>4.9</span>
                </div>
              </div>
              <strong>Rs. 249</strong>
            </div>
          </div>

          <div className="floating-card pizza-card">
            <span className="floating-emoji">🍕</span>
            <div>
              <strong>Hot & Fresh</strong>
              <span>Pizza delivery</span>
            </div>
          </div>

          <div className="floating-card delivery-card">
            <div className="delivery-icon">⚡</div>
            <div>
              <strong>Fast delivery</strong>
              <span>At your doorstep</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;