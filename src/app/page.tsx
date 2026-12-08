import Preloader from "@/components/effects/Preloader";
import CustomCursor from "@/components/effects/CustomCursor";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Intro from "@/components/sections/Intro";
import Experience from "@/components/sections/Experience";
import FullBleed from "@/components/sections/FullBleed";
import Layers from "@/components/sections/Layers";
import Catalogue from "@/components/sections/Catalogue";
import FeelTheChange from "@/components/sections/FeelTheChange";

export default function Home() {
  return (
    <>
      <Preloader />
      <CustomCursor />
      <Header />

      <main>
        <Hero />
        <Intro />
        <Experience />
        <FullBleed />
        <Layers />
        <Catalogue />
        <FeelTheChange />
      </main>

      <Footer />
    </>
  );
}
