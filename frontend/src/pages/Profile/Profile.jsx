import { useState, useEffect } from "react";
import Header from "@/components/Components/Navigationbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit, Save, X, Eye, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUser, subscribe, refreshMe } from "@/lib/session";
import { updateProfile, deleteVehicle } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [user, setUser] = useState(getUser());
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [myAds, setMyAds] = useState([]);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    city: "",
    address: "",
  });

  useEffect(() => {
    const unsub = subscribe(setUser);
    if (!user) {
      refreshMe().then((u) => {
        if (u) {
          setEditForm({
            name: u.name || "",
            phone: u.phone || "",
            city: u.city || "",
            address: u.address || "",
          });
        }
      });
    } else {
      setEditForm({
        name: user.name || "",
        phone: user.phone || "",
        city: user.city || "",
        address: user.address || "",
      });
    }
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (user) {
      loadMyAds();
    }
  }, [user]);

  async function loadMyAds() {
    try {
      const { getVehicles } = await import("@/lib/api");
      const vehicles = await getVehicles();
      console.log("All vehicles:", vehicles);
      console.log("Current user ID:", user.id);
      console.log("User object:", user);

      // Filter vehicles posted by the current user
      const filtered = vehicles.filter((v) => {
        console.log(
          "Vehicle postedBy:",
          v.postedBy,
          "User ID:",
          user.id,
          "Match:",
          v.postedBy === user.id
        );
        return v.postedBy === user.id;
      });
      console.log("Filtered ads:", filtered);
      setMyAds(filtered);
    } catch (err) {
      console.error("Failed to load ads:", err);
    }
  }

  async function handleSave() {
    setLoading(true);
    try {
      const updatedUser = await updateProfile(editForm);
      await refreshMe();
      setEditing(false);
      push("Profile updated successfully", "success");
    } catch (err) {
      push(err.message || "Failed to update profile", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    setEditForm({
      name: user?.name || "",
      phone: user?.phone || "",
      city: user?.city || "",
      address: user?.address || "",
    });
    setEditing(false);
  }

  async function handleDeleteAd(adId) {
    if (
      window.confirm(
        "Are you sure you want to delete this ad? This action cannot be undone."
      )
    ) {
      try {
        await deleteVehicle(adId);
        push("Ad deleted successfully", "success");
        loadMyAds(); // Reload the ads list
      } catch (err) {
        push(err.message || "Failed to delete ad", "error");
      }
    }
  }

  if (!user) {
    return (
      <div className="bg-white min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-center text-gray-600">
            Please log in to view your profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-black mb-8">My Profile</h1>

        {/* Profile Info */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Profile Information</CardTitle>
            {!editing ? (
              <Button
                onClick={() => setEditing(true)}
                variant="outline"
                size="sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={loading} size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? "Saving..." : "Save"}
                </Button>
                <Button onClick={handleCancel} variant="outline" size="sm">
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={user.username} disabled className="bg-gray-50" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user.email} disabled className="bg-gray-50" />
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                {editing ? (
                  <Input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                ) : (
                  <Input
                    value={user.name || "Not set"}
                    disabled
                    className="bg-gray-50"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                {editing ? (
                  <Input
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                ) : (
                  <Input
                    value={user.phone || "Not set"}
                    disabled
                    className="bg-gray-50"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                {editing ? (
                  <Input
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, city: e.target.value }))
                    }
                  />
                ) : (
                  <Input
                    value={user.city || "Not set"}
                    disabled
                    className="bg-gray-50"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                {editing ? (
                  <Input
                    value={editForm.address}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                  />
                ) : (
                  <Input
                    value={user.address || "Not set"}
                    disabled
                    className="bg-gray-50"
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* My Advertisements */}
        <Card>
          <CardHeader>
            <CardTitle>My Advertisements ({myAds.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {myAds.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>You haven't posted any advertisements yet.</p>
                <Button
                  onClick={() => navigate("/post-ad")}
                  className="mt-4 bg-black text-white hover:bg-gray-800"
                >
                  Post Your First Ad
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {myAds.map((ad) => (
                  <div
                    key={ad._id}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-black">
                          {ad.title}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {ad.location} • {ad.year} • {ad.make} {ad.model}
                        </p>
                        <p className="text-black font-medium mt-1">
                          Rs. {ad.price?.toLocaleString() || "Price not set"}
                        </p>
                        <p className="text-gray-500 text-xs mt-1">
                          Posted: {new Date(ad.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/details/${ad._id}`)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/edit-ad/${ad._id}`)}
                          className="border-blue-500 text-blue-600 hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAd(ad._id)}
                          className="border-red-500 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
