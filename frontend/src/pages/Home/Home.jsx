import Footer from "@/components/Components/Footer";
import PopularSections from "@/components/Components/HomeComponents/PopularSearchSections";
import SearchSection from "@/components/Components/HomeComponents/SearchVehicle";
import Header from "@/components/Components/Navigationbar";

export default function HomePage() {
  return (
    <div>
      <Header />
      <SearchSection />
      <PopularSections />
      <Footer />
    </div>
  );
}
