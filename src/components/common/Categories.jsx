import {
  Pizza,
  Sandwich,
  Beef,
  Coffee,
  Salad,
  IceCream,
  Flame,
  ArrowRight,
} from "lucide-react";
import "./Categories.css";

function Categories({ selectedCategory, onSelectCategory, onResetFilters }) {
  const categories = [
    { name: "Biryani", description: "Rich & aromatic", icon: Flame },
    { name: "Pizza", description: "Hot & cheesy", icon: Pizza },
    { name: "Burgers", description: "Juicy & delicious", icon: Sandwich },
    { name: "Indian", description: "Authentic flavors", icon: Beef },
    { name: "Drinks", description: "Cold & refreshing", icon: Coffee },
    { name: "Healthy", description: "Fresh & nutritious", icon: Salad },
    { name: "Desserts", description: "Sweet treats", icon: IceCream },
  ];

  return (
    <section className="categories" id="categories">
      <div className="section-container">
        <div className="section-heading">
          <div>
            <span className="section-tag">EXPLORE MENU</span>
            <h2>
              What's on your <span>mind?</span>
            </h2>
            <p>
              Explore delicious food categories and find exactly what you're
              craving.
            </p>
          </div>

          <button
            type="button"
            className="view-all-btn"
            onClick={onResetFilters}
          >
            View all
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="category-grid">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.name;

            return (
              <button
                type="button"
                className="category-card"
                key={category.name}
                onClick={() => onSelectCategory(category.name)}
                style={
                  isActive
                    ? {
                        borderColor: "#ff5a36",
                        background: "#fff1ec",
                        transform: "translateY(-4px)",
                      }
                    : undefined
                }
              >
                <div
                  className="category-icon"
                  style={
                    isActive
                      ? { background: "#ff5a36", color: "#fff" }
                      : undefined
                  }
                >
                  <Icon size={28} />
                </div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Categories;