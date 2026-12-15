import Navbar from "../components/layout/Navbar";
import Pillars from "../components/sections/Pillars";
import HowItWorks from "../components/sections/HowItWorks";
import GenerationsConnect from "../components/sections/GenerationsConnect";
import ChristmasTree from "../components/sections/ChristmasTree";
import Impact from "../components/sections/Impact";
import Footer from "../components/layout/Footer";

export default function ImpactPage() {
  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#FAF7F0]">
      <Navbar />
      <Impact />
      <ChristmasTree />
      <Pillars />
      <GenerationsConnect />
      <HowItWorks />
      <Footer />
    </main>
  );
}
