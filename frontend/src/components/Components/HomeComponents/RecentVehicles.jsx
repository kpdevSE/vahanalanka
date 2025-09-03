import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { getVehicles } from "@/lib/api";
import {
  Eye,
  MapPin,
  Calendar,
  DollarSign,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import ChatButton from "@/components/Chat/ChatButton";
import { useSocket } from "@/components/Chat/useSocket";

export default function RecentVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();

  // Load initial vehicles
  useEffect(() => {
    loadRecentVehicles();
  }, []);

  // Real-time updates via WebSocket
  useEffect(() => {
    if (socket && isConnected) {
      // Listen for new vehicle postings
      socket.on("vehicle_posted", (data) => {
        console.log("New vehicle posted in RecentVehicles:", data);
        setVehicles((prev) => {
          const newVehicle = data.vehicle;
          // Add new vehicle at the beginning and keep only 8
          return [newVehicle, ...prev.slice(0, 7)];
        });
        setLastUpdate(new Date());
      });

      // Listen for vehicle updates
      socket.on("vehicle_updated", (data) => {
        console.log("Vehicle updated in RecentVehicles:", data);
        setVehicles((prev) =>
          prev.map((vehicle) =>
            vehicle._id === data.vehicle._id ? data.vehicle : vehicle
          )
        );
        setLastUpdate(new Date());
      });

      // Listen for vehicle deletions
      socket.on("vehicle_deleted", (data) => {
        console.log("Vehicle deleted in RecentVehicles:", data);
        setVehicles((prev) => prev.filter((v) => v._id !== data.vehicleId));
        setLastUpdate(new Date());
      });

      return () => {
        socket.off("vehicle_posted");
        socket.off("vehicle_updated");
        socket.off("vehicle_deleted");
      };
    }
  }, [socket, isConnected]);

  // Auto-refresh every 30 seconds if WebSocket is disconnected
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isConnected && !loading) {
        loadRecentVehicles();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected, loading]);

  async function loadRecentVehicles() {
    try {
      setLoading(true);
      const data = await getVehicles();
      // Show most recent 8 vehicles
      setVehicles(data.slice(0, 8));
      setLastUpdate(new Date());
    } catch (err) {
      console.error("Failed to load recent vehicles:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadRecentVehicles();
    setRefreshing(false);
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

  if (loading) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-black">Recent Vehicles</h2>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">Loading...</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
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

  if (vehicles.length === 0) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-black mb-8 text-center">
            Recent Vehicles
          </h2>
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">
              No vehicles available yet. Be the first to post an advertisement!
            </p>
            <Button
              onClick={() => navigate("/post-ad")}
              className="bg-black text-white hover:bg-gray-800 px-8 py-3 rounded-none"
            >
              Post Your First Ad
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold text-black">Recent Vehicles</h2>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <TrendingUp className="w-4 h-4" />
              <span>{vehicles.length} vehicles</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Live Update Status */}
            <div className="flex items-center gap-2 text-sm">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-500" : "bg-red-500"
                }`}
              ></div>
              <span className={isConnected ? "text-green-600" : "text-red-600"}>
                {isConnected ? "Live" : "Offline"}
              </span>
            </div>

            {/* Last Update Time */}
            {lastUpdate && (
              <div className="text-sm text-gray-500">
                Updated {formatTimeAgo(lastUpdate)}
              </div>
            )}

            {/* Refresh Button */}
            <Button
              onClick={handleRefresh}
              disabled={refreshing}
              variant="outline"
              size="sm"
              className="border-gray-300 hover:border-black"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>

            <Button
              onClick={() => navigate("/results")}
              variant="outline"
              className="border-black text-black hover:bg-black hover:text-white rounded-none"
            >
              View All Vehicles
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {vehicles.map((vehicle) => (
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

                  <div className="space-y-2 text-sm text-gray-600">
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

                  <div className="mt-4 flex items-center justify-between">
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
      </div>
    </div>
  );
}
