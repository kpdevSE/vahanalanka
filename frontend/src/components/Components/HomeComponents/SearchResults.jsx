import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  MapPin,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
} from "lucide-react";
import { getVehicles } from "@/lib/api";
import ChatButton from "@/components/Chat/ChatButton";
import { useSocket } from "@/components/Chat/useSocket";

export default function SearchResults({ searchParams, maxResults = 6 }) {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const { socket, isConnected } = useSocket();

  // Check if there are any active search parameters
  const hasActiveSearch =
    searchParams &&
    Object.values(searchParams).some(
      (value) => value && value !== "any" && value.trim() !== ""
    );

  // Load vehicles on component mount only if there's an active search
  useEffect(() => {
    if (hasActiveSearch) {
      loadVehicles();
    } else {
      setLoading(false);
    }
  }, [hasActiveSearch]);

  // Real-time updates via WebSocket only when there's an active search
  useEffect(() => {
    if (socket && isConnected && hasActiveSearch) {
      socket.on("vehicle_posted", (data) => {
        console.log("New vehicle posted in SearchResults:", data);
        setVehicles((prev) => [data.vehicle, ...prev]);
        setLastUpdate(new Date());
      });

      socket.on("vehicle_updated", (data) => {
        console.log("Vehicle updated in SearchResults:", data);
        setVehicles((prev) =>
          prev.map((vehicle) =>
            vehicle._id === data.vehicle._id ? data.vehicle : vehicle
          )
        );
        setLastUpdate(new Date());
      });

      socket.on("vehicle_deleted", (data) => {
        console.log("Vehicle deleted in SearchResults:", data);
        setVehicles((prev) => prev.filter((v) => v._id !== data.vehicleId));
        setLastUpdate(new Date());
      });

      return () => {
        socket.off("vehicle_posted");
        socket.off("vehicle_updated");
        socket.off("vehicle_deleted");
      };
    }
  }, [socket, isConnected, hasActiveSearch]);

  // Apply filters when vehicles or search params change
  useEffect(() => {
    if (hasActiveSearch) {
      applyFilters();
    }
  }, [vehicles, searchParams, hasActiveSearch]);

  async function loadVehicles() {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(data);
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Failed to load vehicles:", error);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...vehicles];

    // Apply search filters
    if (searchParams) {
      // Make filter
      if (searchParams.make && searchParams.make !== "any") {
        filtered = filtered.filter(
          (v) => v.make?.toLowerCase() === searchParams.make.toLowerCase()
        );
      }

      // Model filter
      if (searchParams.model && searchParams.model.trim()) {
        const modelQuery = searchParams.model.toLowerCase().trim();
        filtered = filtered.filter(
          (v) =>
            v.model?.toLowerCase().includes(modelQuery) ||
            v.title?.toLowerCase().includes(modelQuery)
        );
      }

      // Type filter
      if (searchParams.type && searchParams.type !== "any") {
        filtered = filtered.filter(
          (v) => v.make?.toLowerCase() === searchParams.type.toLowerCase()
        );
      }

      // Condition filter
      if (searchParams.condition && searchParams.condition !== "any") {
        switch (searchParams.condition.toLowerCase()) {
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
      if (searchParams.priceRange && searchParams.priceRange !== "any") {
        switch (searchParams.priceRange) {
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
      if (searchParams.city && searchParams.city !== "any") {
        filtered = filtered.filter((v) =>
          v.location?.toLowerCase().includes(searchParams.city.toLowerCase())
        );
      }
    }

    // Limit results and sort by newest first
    filtered = filtered
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, maxResults);

    setFilteredVehicles(filtered);
  }

  function formatTimeAgo(date) {
    if (!date) return "";
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  }

  // Show message when no search is performed
  if (!hasActiveSearch) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-3xl font-bold text-black mb-4">
              Ready to Search?
            </h2>
            <p className="text-gray-600 text-lg mb-6">
              Use the search form above to find your perfect vehicle.
            </p>
            <p className="text-gray-500 text-sm">
              Search by make, model, type, condition, price range, or city to
              see real-time results.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-black">
              Searching Vehicles...
            </h2>
            <div className="mt-4 text-gray-600">Loading results...</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(maxResults)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (filteredVehicles.length === 0) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-3xl font-bold text-black mb-4">
              No Vehicles Found
            </h2>
            <p className="text-gray-600 text-lg mb-6">
              No vehicles match your current search criteria.
            </p>
            <Button
              onClick={() => navigate("/results")}
              className="bg-black text-white hover:bg-gray-800 px-8 py-3 rounded-none"
            >
              Browse All Vehicles
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-black">Search Results</h2>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <TrendingUp className="w-4 h-4" />
                <span>{filteredVehicles.length} vehicles found</span>
              </div>
              {lastUpdate && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Updated {formatTimeAgo(lastUpdate)}</span>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={() => navigate("/results")}
            variant="outline"
            className="border-black text-black hover:bg-black hover:text-white rounded-none"
          >
            View All Results
          </Button>
        </div>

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

        {/* Results Grid */}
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

        {/* View More Button */}
        {filteredVehicles.length >= maxResults && (
          <div className="text-center mt-8">
            <Button
              onClick={() => navigate("/results")}
              className="bg-black text-white hover:bg-gray-800 px-8 py-3 rounded-none"
            >
              View All {vehicles.length} Vehicles
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
