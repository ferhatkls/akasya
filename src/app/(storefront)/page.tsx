import "./home.css";
import Hero from "@/components/sections/Hero";
import Categories from "@/components/sections/Categories";
import Bestsellers from "@/components/sections/Bestsellers";
import Story from "@/components/sections/Story";
import Seasonal from "@/components/sections/Seasonal";
import Delivery from "@/components/sections/Delivery";
export default function Home() {
  return (
    <main className="flex-1 akHome">
      <Hero />
      <Categories />
      <Bestsellers />
      <Seasonal />
      <Story />
      <Delivery />
    </main>
  );
}
