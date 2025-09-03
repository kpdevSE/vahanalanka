import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/Components/Navigationbar";
import {
  Eye,
  MapPin,
  Calendar,
  DollarSign,
  Filter,
  X,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { getVehicles } from "@/lib/api";
import ChatButton from "@/components/Chat/ChatButton";
import { useSocket } from "@/components/Chat/useSocket";
import SearchResults from "@/components/Components/HomeComponents/SearchResults";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const query = useQuery();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const { socket, isConnected } = useSocket();

  // Get search parameters from URL
  const make = query.get("make");
  const model = query.get("model");
  const type = query.get("type");
  const condition = query.get("condition");
  const priceRange = query.get("priceRange");
  const city = query.get("city");
  const searchQuery = query.get("q"); // For quick search suggestions

  // Check if there are any active search parameters
  const hasActiveSearch = make || model || type || condition || priceRange || city || searchQuery;

  useEffect(() => {
    loadVehicles();
  }, []);

  // Real-time updates via WebSocket
  useEffect(() => {
    if (socket && isConnected) {
      socket.on("vehicle_posted", (data) => {
        console.log("New vehicle posted in Results:", data);
        setVehicles((prev) => [data.vehicle, ...prev]);
        applyFilters();
      });

      socket.on("vehicle_updated", (data) => {
        console.log("Vehicle updated in Results:", data);
        setVehicles((prev) =>
          prev.map((vehicle) =>
            vehicle._id === data.vehicle._id ? data.vehicle : vehicle
          )
        );
        applyFilters();
      });

      socket.on("vehicle_deleted", (data) => {
        console.log("Vehicle deleted in Results:", data);
        setVehicles((prev) => prev.filter((v) => v._id !== data.vehicleId));
        applyFilters();
      });

      return () => {
        socket.off("vehicle_posted");
        socket.off("vehicle_updated");
        socket.off("vehicle_deleted");
      };
    }
  }, [socket, isConnected]);

  useEffect(() => {
    applyFilters();
  }, [vehicles, make, model, type, condition, priceRange, city, searchQuery]);

  async function loadVehicles() {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(data);
    } catch (err) {
      console.error("Failed to load vehicles:", err);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...vehicles];

    // Text search (for quick search suggestions)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.title?.toLowerCase().includes(query) ||
          v.make?.toLowerCase().includes(query) ||
          v.model?.toLowerCase().includes(query) ||
          v.location?.toLowerCase().includes(query) ||
          v.description?.toLowerCase().includes(query)
      );
    }

    // Make filter
    if (make && make !== "any") {
      filtered = filtered.filter(
        (v) => v.make?.toLowerCase() === make.toLowerCase()
      );
    }

    // Model filter
    if (model && model.trim()) {
      const modelQuery = model.toLowerCase().trim();
      filtered = filtered.filter(
        (v) =>
          v.model?.toLowerCase().includes(modelQuery) ||
          v.title?.toLowerCase().includes(modelQuery)
      );
    }

    // Type filter
    if (type && type !== "any") {
      filtered = filtered.filter(
        (v) => v.make?.toLowerCase() === type.toLowerCase()
      );
    }

    // Condition filter
    if (condition && condition !== "any") {
      switch (condition.toLowerCase()) {
        case "brand-new":
          filtered = filtered.filter(
            (v) => v.year === new Date().getFullYear()
          );
          break;
        case "registered":
          filtered = filtered.filter(
            (v) => v.year && v.year < new Date().getFullYear()
          );
          break;
        case "unregistered":
          filtered = filtered.filter(
            (v) => v.year && v.year < new Date().getFullYear() - 5
          );
          break;
        case "antique":
          filtered = filtered.filter((v) => v.year && v.year < 1990);
          break;
        default:
          break;
      }
    }

    // Price range filter
    if (priceRange && priceRange !== "any") {
      switch (priceRange) {
        case "under-100k":
          filtered = filtered.filter((v) => v.price && v.price < 100000);
          break;
        case "100k-500k":
          filtered = filtered.filter(
            (v) => v.price && v.price >= 100000 && v.price < 500000
          );
          break;
        case "500k-1m":
          filtered = filtered.filter(
            (v) => v.price && v.price >= 500000 && v.price < 1000000
          );
          break;
        case "1m-2m":
          filtered = filtered.filter(
            (v) => v.price && v.price >= 1000000 && v.price < 2000000
          );
          break;
        case "2m-3m":
          filtered = filtered.filter(
            (v) => v.price && v.price >= 2000000 && v.price < 3000000
          );
          break;
        case "3m-5m":
          filtered = filtered.filter(
            (v) => v.price && v.price >= 3000000 && v.price < 5000000
          );
          break;
        case "over-5m":
          filtered = filtered.filter((v) => v.price && v.price >= 5000000);
          break;
        default:
          break;
      }
    }

    // City filter
    if (city && city !== "any") {
      filtered = filtered.filter((v) =>
        v.location?.toLowerCase().includes(city.toLowerCase())
      );
    }

    setFilteredVehicles(filtered);
  }

  function clearFilters() {
    navigate("/results");
  }

  function getPriceRangeLabel(range) {
    switch (range) {
      case "under-100k":
        return "Under Rs. 100,000";
      case "100k-500k":
        return "Rs. 100,000 - 500,000";
      case "500k-1m":
        return "Rs. 500,000 - 1,000,000";
      case "1m-2m":
        return "Rs. 1,000,000 - 2,000,000";
      case "2m-3m":
        return "Rs. 2,000,000 - 3,000,000";
      case "3m-5m":
        return "Rs. 3,000,000 - 5,000,000";
      case "over-5m":
        return "Over Rs. 5,000,000";
      default:
        return range;
    }
  }

  const activeFilters = [
    make && make !== "any" ? `Make: ${make}` : null,
    model ? `Model: ${model}` : null,
    type && type !== "any" ? `Type: ${type}` : null,
    condition && condition !== "any" ? `Condition: ${condition}` : null,
    priceRange && priceRange !== "any"
      ? `Price: ${getPriceRangeLabel(priceRange)}`
      : null,
    city && city !== "any" ? `City: ${city}` : null,
    searchQuery ? `Search: "${searchQuery}"` : null,
  ].filter(Boolean);

  if (loading) {
    return (
      <div className="bg-white min-h-screen">
        <Header />
        <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-36 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2">
              Search Results
            </h1>
            {activeFilters.length > 0 ? (
              <p className="text-gray-600">{activeFilters.join(" · ")}</p>
            ) : (
              <p className="text-gray-600">Showing all vehicles</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              {filteredVehicles.length} vehicle
              {filteredVehicles.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              size="sm"
              className="border-black text-black hover:bg-black hover:text-white rounded-none"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              {showFilters ? "Hide" : "Show"} Filters
            </Button>

            {activeFilters.length > 0 && (
              <Button
                onClick={clearFilters}
                variant="outline"
                size="sm"
                className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white rounded-none"
              >
                <X className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>
        </div>

        {/* Filters Summary */}
        {activeFilters.length > 0 && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-gray-600" />
              <span className="font-medium text-gray-700">Active Filters:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((filter, index) => (
                <span
                  key={index}
                  className="bg-white border border-gray-300 text-gray-700 text-sm px-3 py-1 rounded-full"
                >
                  {filter}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Connection Status */}
        <div className="text-center mb-6">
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
            {isConnected ? "Live Updates Active" : "Live Updates Disconnected"}
          </div>
        </div>

        {/* Show SearchResults component when there are active filters */}
        {hasActiveSearch ? (
          <SearchResults 
            searchParams={{
              make: make || "any",
              model: model || "",
              type: type || "any",
              condition: condition || "any",
              priceRange: priceRange || "any",
              city: city || "any",
              q: searchQuery || ""
            }}
            maxResults={12}
          />
        ) : (
          /* Show all vehicles when no filters are applied */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle) => (
              <Card
                key={vehicle._id}
                className="border border-gray-200 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(`/details/${vehicle._id}`)}
              >
                <CardContent className="p-0">
                  {/* Vehicle Image */}
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    {vehicle.images && vehicle.images.length > 0 ? (
                      <img
                        src={vehicle.images[0]}
                        alt={vehicle.title}
                        className="w-full h-full object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🚗</div>
                          <div className="text-sm">No Image</div>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                      {vehicle.status || "Active"}
                    </div>
                    {/* New Vehicle Badge */}
                    {vehicle.createdAt &&
                      new Date(vehicle.createdAt) >
                        new Date(Date.now() - 24 * 60 * 60 * 1000) && (
                        <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                          New
                        </div>
                      )}
                  </div>

                  {/* Vehicle Details */}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-black mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {vehicle.title}
                    </h3>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {vehicle.location || "Location not specified"}
                        </span>
                      </div>

                      {vehicle.year && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{vehicle.year}</span>
                        </div>
                      )}

                      {vehicle.price && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-semibold text-black">
                            Rs. {vehicle.price.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        {vehicle.make && (
                          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                            {vehicle.make}
                          </span>
                        )}
                        {vehicle.fuel && (
                          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                            {vehicle.fuel}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <ChatButton vehicle={vehicle} />
                        <Button
                          className="bg-black text-white hover:bg-gray-800 rounded-none"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/details/${vehicle._id}`);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
