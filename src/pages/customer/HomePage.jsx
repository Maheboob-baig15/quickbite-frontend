import { useState } from "react";
import Hero from "../../components/common/Hero";
import Categories from "../../components/common/Categories";
import FeaturedRestaurants from "../../components/common/FeaturedRestaurants";

function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const scrollToRestaurants = () => {
    const section = document.getElementById("restaurants");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setSelectedCategory("");
    scrollToRestaurants();
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory((prev) => (prev === category ? "" : category));
    setSearchQuery("");
    scrollToRestaurants();
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
  };

  return (
    <main>
      <Hero onSearch={handleSearch} />
      <Categories
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onResetFilters={handleResetFilters}
      />
      <FeaturedRestaurants
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        onResetFilters={handleResetFilters}
      />
    </main>
  );
}

export default HomePage;