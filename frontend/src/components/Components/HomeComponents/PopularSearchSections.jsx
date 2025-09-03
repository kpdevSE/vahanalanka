import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export default function PopularSections() {
  const navigate = useNavigate();
  const popularBrands = [
    "Toyota",
    "Nissan",
    "Honda",
    "Suzuki",
    "Mitsubishi",
    "Mazda",
    "Hyundai",
    "Bajaj",
    "Isuzu",
    "Peugeot",
    "Daihatsu",
    "Daewoo",
    "Tata",
    "Yamaha",
    "Tvs",
    "Hero-Honda",
    "Mahindra",
    "Micro",
    "Volkswagen",
    "Ford",
    "All",
  ];

  const fuelTypes = ["Diesel", "Petrol", "Hybrid", "Gas", "Electric"];

  const popularCities = [
    "City by type",
    "Colombo",
    "Gampaha",
    "Kandy",
    "Kurunegala",
    "Kalutara",
    "Galle",
    "Kegalle",
    "Negombo",
    "Matara",
    "Ratnapura",
    "Anuradapura",
    "Kuliyapitiya",
    "Panadura",
    "Chilaw",
    "Puttalam",
    "Matale",
    "Ja-Ela",
    "Kelaniya",
    "Maharagama",
    "Badulla",
    "Ambalangoda",
    "Homagama",
    "Nuwara-Eliya",
    "Hambantota",
    "Gampola",
    "Minuwangoda",
    "Moratuwa",
    "Wattala",
  ];

  const vehicleTypes = [
    "All Type",
    "Car",
    "Van",
    "SUV",
    "Crew Cab",
    "Pickup",
    "Bus",
    "Lorry",
    "Three Wheel",
    "Tractor",
    "Heavy-Duty",
    "Other",
    "Bicycles",
  ];

  const vehicleConditions = [
    "Registered",
    "Brand New",
    "Antique",
    "Unregistered (Recondition)",
  ];

  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Popular Search Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-black mb-6 text-center">
            Popular Search
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {popularBrands.map((brand) => (
              <Button
                key={brand}
                variant="outline"
                className="border-black text-black hover:bg-black hover:text-white rounded-none h-12"
                onClick={() => {
                  if (brand === "All") {
                    navigate("/results");
                  } else {
                    navigate(`/results?brand=${encodeURIComponent(brand)}`);
                  }
                }}
              >
                {brand}
              </Button>
            ))}
          </div>
        </div>

        {/* Search by Fuel Type */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-black mb-6 text-center">
            Search Vehicles by Fuel
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {fuelTypes.map((fuel) => (
              <Button
                key={fuel}
                variant="outline"
                className="border-black text-black hover:bg-black hover:text-white rounded-none px-8 h-12"
                onClick={() =>
                  navigate(`/results?fuel=${encodeURIComponent(fuel)}`)
                }
              >
                {fuel}
              </Button>
            ))}
          </div>
        </div>

        {/* Search by City */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-black mb-6 text-center">
            Search Vehicles by City
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {popularCities.map((city) => (
              <Button
                key={city}
                variant="outline"
                className="border-black text-black hover:bg-black hover:text-white rounded-none h-12 text-xs"
                onClick={() => {
                  if (city === "City by type") {
                    navigate("/results");
                  } else {
                    navigate(`/results?city=${encodeURIComponent(city)}`);
                  }
                }}
              >
                {city}
              </Button>
            ))}
          </div>
        </div>

        {/* Browse by Vehicle Type & Make */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-black mb-6 text-center">
            Browse By Vehicle Type & Make
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {vehicleTypes.map((type) => (
              <Button
                key={type}
                variant="outline"
                className="border-black text-black hover:bg-black hover:text-white rounded-none h-12"
                onClick={() => {
                  if (type === "All Type") {
                    navigate("/results");
                  } else {
                    navigate(`/results?type=${encodeURIComponent(type)}`);
                  }
                }}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        {/* Browse by Condition */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-black mb-6 text-center">
            Browse By Vehicle Condition
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {vehicleConditions.map((condition) => (
              <Button
                key={condition}
                variant="outline"
                className="border-black text-black hover:bg-black hover:text-white rounded-none h-12"
                onClick={() =>
                  navigate(
                    `/results?condition=${encodeURIComponent(condition)}`
                  )
                }
              >
                {condition}
              </Button>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gray-50 border-2 border-black p-8">
          <h3 className="text-3xl font-bold text-black mb-4">
            Welcome to VahanaLanka
          </h3>
          <p className="text-lg text-gray-700 mb-6 max-w-3xl mx-auto">
            The largest automobile marketplace in Sri Lanka. Buy and Sell
            vehicles in Sri Lanka's best online vehicle platform which has the
            largest collection of vehicles for sale.
          </p>
          <p className="text-md text-gray-600 mb-8">
            We have been connecting potential buyers with sellers since 2009 and
            we continue to have the best interests of our users at heart.
          </p>
          <Button
            size="lg"
            className="bg-black text-white hover:bg-gray-800 px-8 py-3 rounded-none font-medium"
          >
            Post your free ad today and sell fast!
          </Button>
        </div>
      </div>
    </div>
  );
}
