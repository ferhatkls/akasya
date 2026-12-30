import "./home.css";
import { homePage } from "@/lib/site-pages";
import Hero from "@/components/sections/Hero";
import Categories from "@/components/sections/Categories";
import Bestsellers from "@/components/sections/Bestsellers";
import Story from "@/components/sections/Story";
import Seasonal from "@/components/sections/Seasonal";
import Delivery from "@/components/sections/Delivery";

export default async function Home() {
  const content = await homePage();
  return (
    <main className="flex-1 akHome">
      <Hero slides={content.slides} />
      <Categories
        tag={content.categoriesTag}
        title={content.categoriesTitle}
      />
      <Bestsellers
        tag={content.featuredTag}
        title={content.featuredTitle}
        linkLabel={content.featuredLinkLabel}
      />
      <Seasonal
        tag={content.seasonalTag}
        buttonLabel={content.seasonalButton}
      />
      <Story content={content} />
      <Delivery
        tag={content.visitTag}
        title={content.visitTitle}
        buttonLabel={content.visitButton}
        linkLabel={content.visitLinkLabel}
      />
    </main>
  );
}
