import Hero from "../components/Hero";
import About from "../components/About";
import Features from "../components/Features";
import Story from "../components/Story";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import NavBar from "../components/Navbar";

const OriginalAwardPage = () => {
  return (
    <main className="relative min-h-screen w-screen overflow-x-hidden bg-[#dfdff0]">
      <NavBar />
      <Hero />
      <About />
      <Features />
      <Story />
      <Contact />
      <Footer />
    </main>
  );
};

export default OriginalAwardPage;
