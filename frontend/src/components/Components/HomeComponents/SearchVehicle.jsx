import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, Clock, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getVehicles } from "@/lib/api";
import { useSocket } from "@/components/Chat/useSocket";

export default function SearchSection() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    make: "any",
    model: "",
    type: "any",
    condition: "any",
    priceRange: "any",
    city: "any",
  });
  const [vehicleCount, setVehicleCount] = useState(0);
  const [recentVehicles, setRecentVehicles] = useState([]);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const { socket, isConnected } = useSocket();

  // Load initial vehicle count and recent vehicles
  useEffect(() => {
    loadVehicleData();
  }, []);

  // Real-time updates via WebSocket
  useEffect(() => {
    if (socket && isConnected) {
      // Listen for new vehicle postings
      socket.on("vehicle_posted", (data) => {
        console.log("New vehicle posted:", data);
        setVehicleCount((prev) => prev + 1);
        setRecentVehicles((prev) => [data.vehicle, ...prev.slice(0, 7)]);
        updateSearchSuggestions();
      });

      // Listen for vehicle updates
      socket.on("vehicle_updated", (data) => {
        console.log("Vehicle updated:", data);
        updateSearchSuggestions();
      });

      // Listen for vehicle deletions
      socket.on("vehicle_deleted", (data) => {
        console.log("Vehicle deleted:", data);
        setVehicleCount((prev) => Math.max(0, prev - 1));
        setRecentVehicles((prev) =>
          prev.filter((v) => v._id !== data.vehicleId)
        );
        updateSearchSuggestions();
      });

      return () => {
        socket.off("vehicle_posted");
        socket.off("vehicle_updated");
        socket.off("vehicle_deleted");
      };
    }
  }, [socket, isConnected]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (isConnected) {
        loadVehicleData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected]);

  async function loadVehicleData() {
    try {
      const vehicles = await getVehicles();
      setVehicleCount(vehicles.length);
      setRecentVehicles(vehicles.slice(0, 8));
      updateSearchSuggestions();
    } catch (error) {
      console.error("Failed to load vehicle data:", error);
    }
  }

  function updateSearchSuggestions() {
    // Generate search suggestions based on recent vehicles
    const suggestions = [];
    recentVehicles.forEach((vehicle) => {
      if (vehicle.make && !suggestions.includes(vehicle.make)) {
        suggestions.push(vehicle.make);
      }
      if (vehicle.location && !suggestions.includes(vehicle.location)) {
        suggestions.push(vehicle.location);
      }
    });
    setSearchSuggestions(suggestions.slice(0, 5));
  }

  function handleSearchParamChange(key, value) {
    setSearchParams((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleSearch() {
    setIsSearching(true);

    // Build search query
    const queryParams = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && value !== "any") {
        queryParams.append(key, value);
      }
    });

    // Navigate to results page with search parameters
    const searchQuery = queryParams.toString();
    navigate(`/results?${searchQuery}`);

    setIsSearching(false);
  }

  function handleQuickSearch(suggestion) {
    // Quick search by clicking on suggestions
    navigate(`/results?q=${encodeURIComponent(suggestion)}`);
  }

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Text */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-black mb-4">
            Find The Best Vehicle For You
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Buy and Sell vehicles in Sri Lanka's best online vehicle platform
            with the largest collection of vehicles for sale.
          </p>

          {/* Real-time Stats */}
          <div className="flex justify-center items-center gap-8 mt-6">
            <div className="flex items-center gap-2 text-green-600">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">
                {vehicleCount.toLocaleString()} Vehicles Available
              </span>
            </div>
            <div className="flex items-center gap-2 text-blue-600">
              <Clock className="w-5 h-5" />
              <span className="text-sm font-medium">Live Updates</span>
            </div>
            <div className="flex items-center gap-2 text-purple-600">
              <Users className="w-5 h-5" />
              <span className="text-sm font-medium">Real-time Search</span>
            </div>
          </div>
        </div>

        {/* Search Form */}
        <div className="bg-white border-2 border-black p-6 rounded-none max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            {/* Make */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Make
              </label>
              <Select
                value={searchParams.make}
                onValueChange={(value) =>
                  handleSearchParamChange("make", value)
                }
              >
                <SelectTrigger className="border-black rounded-none">
                  <SelectValue placeholder="Any Make" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Make</SelectItem>
                  <SelectItem value="toyota">Toyota</SelectItem>
                  <SelectItem value="nissan">Nissan</SelectItem>
                  <SelectItem value="honda">Honda</SelectItem>
                  <SelectItem value="suzuki">Suzuki</SelectItem>
                  <SelectItem value="mitsubishi">Mitsubishi</SelectItem>
                  <SelectItem value="mazda">Mazda</SelectItem>
                  <SelectItem value="hyundai">Hyundai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Model */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Model
              </label>
              <Input
                placeholder="Ex: Corolla"
                className="border-black rounded-none"
                value={searchParams.model}
                onChange={(e) =>
                  handleSearchParamChange("model", e.target.value)
                }
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Type
              </label>
              <Select
                value={searchParams.type}
                onValueChange={(value) =>
                  handleSearchParamChange("type", value)
                }
              >
                <SelectTrigger className="border-black rounded-none">
                  <SelectValue placeholder="Any Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Type</SelectItem>
                  <SelectItem value="car">Car</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                  <SelectItem value="suv">SUV / Jeep</SelectItem>
                  <SelectItem value="pickup">Pickup / Double Cab</SelectItem>
                  <SelectItem value="bus">Bus</SelectItem>
                  <SelectItem value="lorry">Lorry / Tipper</SelectItem>
                  <SelectItem value="three-wheel">Three Wheel</SelectItem>
                  <SelectItem value="motorcycle">Motorcycle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Condition
              </label>
              <Select
                value={searchParams.condition}
                onValueChange={(value) =>
                  handleSearchParamChange("condition", value)
                }
              >
                <SelectTrigger className="border-black rounded-none">
                  <SelectValue placeholder="Any Condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Condition</SelectItem>
                  <SelectItem value="brand-new">Brand New</SelectItem>
                  <SelectItem value="registered">Registered (Used)</SelectItem>
                  <SelectItem value="unregistered">
                    Unregistered (Recondition)
                  </SelectItem>
                  <SelectItem value="antique">Antique</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Price Range
              </label>
              <Select
                value={searchParams.priceRange}
                onValueChange={(value) =>
                  handleSearchParamChange("priceRange", value)
                }
              >
                <SelectTrigger className="border-black rounded-none">
                  <SelectValue placeholder="Any Price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Price</SelectItem>
                  <SelectItem value="under-100k">- 100,000</SelectItem>
                  <SelectItem value="100k-500k">100,000 - 500,000</SelectItem>
                  <SelectItem value="500k-1m">500,000 - 1,000,000</SelectItem>
                  <SelectItem value="1m-2m">1,000,000 - 2,000,000</SelectItem>
                  <SelectItem value="2m-3m">2,000,000 - 3,000,000</SelectItem>
                  <SelectItem value="3m-5m">3,000,000 - 5,000,000</SelectItem>
                  <SelectItem value="over-5m">+ 5,000,000</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* City Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                City
              </label>
              <Select
                value={searchParams.city}
                onValueChange={(value) =>
                  handleSearchParamChange("city", value)
                }
              >
                <SelectTrigger className="border-black rounded-none">
                  <SelectValue placeholder="Any City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any City</SelectItem>
                  <SelectItem value="colombo">Colombo</SelectItem>
                  <SelectItem value="gampaha">Gampaha</SelectItem>
                  <SelectItem value="kandy">Kandy</SelectItem>
                  <SelectItem value="negombo">Negombo</SelectItem>
                  <SelectItem value="kurunegala">Kurunegala</SelectItem>
                  <SelectItem value="galle">Galle</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Search Button */}
          <div className="text-center">
            <Button
              className="bg-black text-white hover:bg-gray-800 px-12 py-3 rounded-none font-medium"
              size="lg"
              onClick={handleSearch}
              disabled={isSearching}
            >
              <Search className="w-5 h-5 mr-2" />
              {isSearching ? "Searching..." : "Search Vehicles"}
            </Button>
          </div>

          {/* Real-time Search Suggestions */}
          {searchSuggestions.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-3 text-center">
                Popular Searches (Live Updates)
              </h4>
              <div className="flex flex-wrap justify-center gap-2">
                {searchSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-xs border-gray-300 hover:border-black hover:bg-black hover:text-white rounded-full px-3 py-1"
                    onClick={() => handleQuickSearch(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Connection Status */}
          <div className="text-center mt-4">
            <div
              className={`inline-flex items-center gap-2 text-xs ${
                isConnected ? "text-green-600" : "text-red-600"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-500" : "bg-red-500"
                }`}
              ></div>
              {isConnected
                ? "Live Updates Active"
                : "Live Updates Disconnected"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
