import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Components/Navigationbar";
import {
  MapPin,
  Calendar,
  DollarSign,
  User,
  MessageCircle,
  Car,
  Fuel,
  Gauge,
  Settings,
  Star,
  Shield,
  Clock,
} from "lucide-react";
import { getVehicle, deleteVehicle, updateVehicle } from "@/lib/api";
import { getUser } from "@/lib/session";
import { createOrGetChat } from "@/lib/api";
import { useToast } from "@/components/Toast";
import RecentVehicles from "@/components/Components/HomeComponents/RecentVehicles";

export default function DetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contacting, setContacting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const { push } = useToast();
  const user = getUser();

  useEffect(() => {
    loadVehicle();
  }, [id]);

  async function loadVehicle() {
    try {
      setLoading(true);
      setError(null);
      console.log("Loading vehicle with ID:", id);
      const vehicleData = await getVehicle(id);
      console.log("Vehicle data received:", vehicleData);
      setData(vehicleData);
    } catch (err) {
      console.error("Failed to load vehicle:", err);
      setError(err.message);
      push(`Failed to load vehicle details: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleContactSeller() {
    if (!user) {
      push("Please log in to contact the seller", "error");
      return;
    }

    if (user.id === data.postedBy) {
      push("You cannot contact yourself", "error");
      return;
    }

    setContacting(true);
    try {
      const chat = await createOrGetChat(data._id, data.postedBy);
      push("Chat started successfully!", "success");
      navigate(`/chat`);
    } catch (err) {
      console.error("Failed to start chat:", err);
      push("Failed to start chat", "error");
    } finally {
      setContacting(false);
    }
  }

  async function handleDeleteAd() {
    if (!user || user.id !== data.postedBy) {
      push("You can only delete your own ads", "error");
      return;
    }

    if (
      window.confirm(
        "Are you sure you want to delete this ad? This action cannot be undone."
      )
    ) {
      try {
        await deleteVehicle(data._id);
        push("Ad deleted successfully", "success");
        navigate("/results");
      } catch (err) {
        push(err.message || "Failed to delete ad", "error");
      }
    }
  }

  async function toggleStatus() {
    if (!user || user.id !== data.postedBy) {
      push("You can only modify your own ads", "error");
      return;
    }

    const newStatus = data.status === "active" ? "sold" : "active";
    try {
      await updateVehicle(data._id, { status: newStatus });
      push(`Ad marked as ${newStatus}`, "success");
      loadVehicle(); // Reload the vehicle data
    } catch (err) {
      push(err.message || "Failed to update status", "error");
    }
  }

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <Header />
        <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-80 bg-gray-200 rounded"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <Header />
        <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Error Loading Vehicle
            </h1>
            <p className="text-red-600 mb-4">{error}</p>
            <div className="space-x-4">
              <Button onClick={() => loadVehicle()}>Try Again</Button>
              <Button onClick={() => navigate("/results")} variant="outline">
                Back to Results
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <Header />
        <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Vehicle not found
            </h1>
            <Button onClick={() => navigate("/results")}>
              Back to Results
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Debug: Log the data structure
  console.log("Rendering vehicle data:", data);

  return (
    <div className="bg-gray-50 min-h-screen">
      <Header />
      <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Button
            onClick={() => navigate("/results")}
            variant="ghost"
            className="text-gray-600 hover:text-black"
          >
            ← Back to Results
          </Button>
        </div>

        <div className="space-y-8">
          {/* Images Section */}
          <div>
            {/* Main Image */}
            <div className="mb-6">
              {data.images && data.images.length > 0 ? (
                <div className="relative">
                  <img
                    src={data.images[selectedImage]}
                    alt={data.title || "Vehicle"}
                    className="w-full h-72 sm:h-80 lg:h-96 object-cover rounded-xl shadow-lg"
                  />
                  {/* Image Navigation */}
                  {data.images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                      {data.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`w-3 h-3 rounded-full transition-all ${
                            index === selectedImage
                              ? "bg-white scale-125"
                              : "bg-white/50 hover:bg-white/75"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-72 sm:h-80 lg:h-96 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🚗</div>
                    <div className="text-gray-400 text-lg">
                      No Images Available
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {data.images && data.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
                {data.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative overflow-hidden rounded-lg border-2 transition-all hover:scale-105 ${
                      index === selectedImage
                        ? "border-black scale-105"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${data.title || "Vehicle"} ${index + 1}`}
                      className="w-full h-16 sm:h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vehicle Details Section */}
          <div className="max-w-4xl mx-auto">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-3 sm:p-4 lg:p-6">
                {/* Header Section */}
                <div className="mb-4 sm:mb-6 lg:mb-8 pb-4 sm:pb-6 border-b border-gray-200">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3 lg:mb-4 leading-tight">
                    {data.title || "Untitled Vehicle"}
                  </h1>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-3 sm:mb-4 lg:mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 text-gray-600">
                      {data.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="text-xs sm:text-sm">
                            {data.location}
                          </span>
                        </div>
                      )}
                      {data.createdAt && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="text-xs sm:text-sm">
                            Posted{" "}
                            {new Date(data.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600">
                        Rs. {data.price?.toLocaleString() || "N/A"}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        Price
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    {user && data.postedBy && user.id === data.postedBy && (
                      <>
                        <Button
                          onClick={() => navigate(`/edit-ad/${id}`)}
                          className="w-full sm:w-auto bg-blue-600 text-white hover:bg-blue-700 rounded-xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-semibold transition-all hover:scale-105"
                        >
                          Edit Ad
                        </Button>
                        <Button
                          onClick={toggleStatus}
                          variant="outline"
                          className={`w-full sm:w-auto rounded-xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-semibold transition-all hover:scale-105 ${
                            data.status === "active"
                              ? "border-orange-500 text-orange-600 hover:bg-orange-50"
                              : "border-green-500 text-green-600 hover:bg-green-50"
                          }`}
                        >
                          Mark as {data.status === "active" ? "Sold" : "Active"}
                        </Button>
                        <Button
                          onClick={handleDeleteAd}
                          variant="outline"
                          className="w-full sm:w-auto border-red-500 text-red-600 hover:bg-red-50 rounded-xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-semibold transition-all hover:scale-105"
                        >
                          Delete Ad
                        </Button>
                      </>
                    )}
                    {user && data.postedBy && user.id !== data.postedBy && (
                      <Button
                        onClick={handleContactSeller}
                        disabled={contacting}
                        className="w-full sm:w-auto bg-black text-white hover:bg-gray-800 rounded-xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-semibold transition-all hover:scale-105"
                      >
                        <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                        {contacting ? "Starting Chat..." : "Contact Seller"}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Basic Vehicle Info */}
                <div className="mb-4 sm:mb-6 lg:mb-8">
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 lg:mb-6 flex items-center gap-2">
                    <Car className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
                    {data.make && (
                      <div className="bg-gray-50 p-2 sm:p-3 lg:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">
                          Make
                        </div>
                        <div className="text-sm sm:text-base lg:text-lg text-gray-900 font-semibold">
                          {data.make}
                        </div>
                      </div>
                    )}
                    {data.model && (
                      <div className="bg-gray-50 p-2 sm:p-3 lg:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">
                          Model
                        </div>
                        <div className="text-sm sm:text-base lg:text-lg text-gray-900 font-semibold">
                          {data.model}
                        </div>
                      </div>
                    )}
                    {data.year && (
                      <div className="bg-gray-50 p-2 sm:p-3 lg:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">
                          Year
                        </div>
                        <div className="text-sm sm:text-base lg:text-lg text-gray-900 font-semibold">
                          {data.year}
                        </div>
                      </div>
                    )}
                    {data.status && (
                      <div className="bg-gray-50 p-2 sm:p-3 lg:p-4 rounded-lg">
                        <div className="text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">
                          Status
                        </div>
                        <div
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            data.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {data.status.charAt(0).toUpperCase() +
                            data.status.slice(1)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Vehicle Specifications */}
                <div className="mb-4 sm:mb-6 lg:mb-8">
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 lg:mb-6 flex items-center gap-2">
                    <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                    Technical Specifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
                    {data.fuel ? (
                      <div className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Fuel className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                          <span className="font-medium text-gray-700 text-xs sm:text-sm lg:text-base">
                            Fuel Type
                          </span>
                        </div>
                        <span className="text-gray-900 font-semibold text-xs sm:text-sm lg:text-base">
                          {data.fuel}
                        </span>
                      </div>
                    ) : (
                      <div className="p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg text-gray-400 italic text-center text-xs sm:text-sm">
                        Fuel type not specified
                      </div>
                    )}

                    {data.gear ? (
                      <div className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                          <span className="font-medium text-gray-700 text-xs sm:text-sm lg:text-base">
                            Transmission
                          </span>
                        </div>
                        <span className="text-gray-900 font-semibold text-xs sm:text-sm lg:text-base">
                          {data.gear}
                        </span>
                      </div>
                    ) : (
                      <div className="p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg text-gray-400 italic text-center text-xs sm:text-sm">
                        Transmission not specified
                      </div>
                    )}

                    {data.mileageKm ? (
                      <div className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                          <span className="font-medium text-gray-700 text-xs sm:text-sm lg:text-base">
                            Mileage
                          </span>
                        </div>
                        <span className="text-gray-900 font-semibold text-xs sm:text-sm lg:text-base">
                          {data.mileageKm.toLocaleString()} km
                        </span>
                      </div>
                    ) : (
                      <div className="p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg text-gray-400 italic text-center text-xs sm:text-sm">
                        Mileage not specified
                      </div>
                    )}

                    {data.engineCc ? (
                      <div className="flex items-center justify-between p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Car className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                          <span className="font-medium text-gray-700 text-xs sm:text-sm lg:text-base">
                            Engine Size
                          </span>
                        </div>
                        <span className="text-gray-900 font-semibold text-xs sm:text-sm lg:text-base">
                          {data.engineCc} cc
                        </span>
                      </div>
                    ) : (
                      <div className="p-2 sm:p-3 lg:p-4 bg-gray-50 rounded-lg text-gray-400 italic text-center text-xs sm:text-sm">
                        Engine size not specified
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="mb-4 sm:mb-6 lg:mb-8">
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 lg:mb-6 flex items-center gap-2">
                    <Star className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600" />
                    Description
                  </h3>
                  <div className="bg-gray-50 p-3 sm:p-4 lg:p-6 rounded-lg">
                    <p className="text-gray-700 leading-relaxed text-xs sm:text-sm lg:text-base">
                      {data.description ||
                        "No description available for this vehicle."}
                    </p>
                  </div>
                </div>

                {/* Contact Information */}
                {data.contact && (
                  <div className="mb-4 sm:mb-6 lg:mb-8">
                    <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 lg:mb-6 flex items-center gap-2">
                      <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                      Contact Information
                    </h3>
                    <div className="bg-blue-50 p-3 sm:p-4 lg:p-6 rounded-lg border border-blue-200">
                      <p className="text-blue-900 text-xs sm:text-sm lg:text-base">
                        <span className="font-medium">Phone:</span>{" "}
                        {data.contact}
                      </p>
                    </div>
                  </div>
                )}

                {/* Seller Info */}
                <div>
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 lg:mb-6 flex items-center gap-2">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                    Seller Information
                  </h3>
                  <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 p-3 sm:p-4 lg:p-6 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm sm:text-base lg:text-lg">
                        {data.postedBy === user?.id ? "You" : "Seller"}
                      </p>
                      <p className="text-gray-600 text-xs sm:text-sm lg:text-base">
                        Member since{" "}
                        {data.createdAt
                          ? new Date(data.createdAt).getFullYear()
                          : "Unknown"}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Vehicles Section */}
        <RecentVehicles />
      </div>
    </div>
  );
}
