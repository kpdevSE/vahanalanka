import Header from "@/components/Components/Navigationbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createVehicle } from "@/lib/api";
import { useToast } from "@/components/Toast";

export default function PostAdPage() {
  const navigate = useNavigate();
  const { push } = useToast();
  const [form, setForm] = useState({
    title: "",
    price: "",
    city: "",
    fuel: "",
    type: "",
    yom: "",
    model: "",
    mileageKm: "",
    gear: "",
    engineCc: "",
    contact: "",
    details: "",
  });
  const [images, setImages] = useState([]);

  function update(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    const payload = {
      title: form.title,
      price: Number(String(form.price).replace(/[^0-9]/g, "")) || 0,
      location: form.city,
      make: form.type,
      model: form.model,
      year: Number(form.yom || 0),
      description: form.details,
      fuel: form.fuel,
      contact: form.contact,
      mileageKm: Number(form.mileageKm || 0),
      gear: form.gear,
      engineCc: Number(form.engineCc || 0),
      images,
    };
    try {
      const created = await createVehicle(payload);
      push("Ad posted successfully", "success");
      navigate(`/details/${created._id}`);
    } catch (err) {
      push(err.message || "Failed to post ad", "error");
    }
  }

  async function resizeImage(file, maxWidth, maxHeight, quality = 0.8) {
    const dataUrl = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      const reader = new FileReader();
      reader.onload = () => {
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return dataUrl;
  }

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-black mb-6">Post an Ad</h1>
        <form onSubmit={onSubmit} className="space-y-6">
          <Card className="border-black">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-black mb-4">
                Basic Details
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => update("title", e.target.value)}
                    className="border-black rounded-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price (Rs.)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => update("price", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="7450000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                    className="border-black rounded-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fuel">Fuel Type</Label>
                  <Select
                    value={form.fuel}
                    onValueChange={(value) => update("fuel", value)}
                  >
                    <SelectTrigger className="border-black rounded-none">
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Petrol">Petrol</SelectItem>
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                      <SelectItem value="Electric">Electric</SelectItem>
                      <SelectItem value="CNG">CNG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Vehicle Type</Label>
                  <Select
                    value={form.type}
                    onValueChange={(value) => update("type", value)}
                  >
                    <SelectTrigger className="border-black rounded-none">
                      <SelectValue placeholder="Select vehicle type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Car">Car</SelectItem>
                      <SelectItem value="SUV">SUV</SelectItem>
                      <SelectItem value="Van">Van</SelectItem>
                      <SelectItem value="Truck">Truck</SelectItem>
                      <SelectItem value="Motorcycle">Motorcycle</SelectItem>
                      <SelectItem value="Bus">Bus</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yom">Year of Manufacture</Label>
                  <Input
                    id="yom"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    value={form.yom}
                    onChange={(e) => update("yom", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="2016"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    value={form.model}
                    onChange={(e) => update("model", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="Corolla G"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mileageKm">Mileage (km)</Label>
                  <Input
                    id="mileageKm"
                    type="number"
                    min="0"
                    step="1000"
                    value={form.mileageKm}
                    onChange={(e) => update("mileageKm", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="86500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gear">Transmission</Label>
                  <Select
                    value={form.gear}
                    onValueChange={(value) => update("gear", value)}
                  >
                    <SelectTrigger className="border-black rounded-none">
                      <SelectValue placeholder="Select transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Manual">Manual</SelectItem>
                      <SelectItem value="Automatic">Automatic</SelectItem>
                      <SelectItem value="CVT">CVT</SelectItem>
                      <SelectItem value="Semi-Automatic">
                        Semi-Automatic
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="engineCc">Engine (cc)</Label>
                  <Input
                    id="engineCc"
                    type="number"
                    min="0"
                    step="100"
                    value={form.engineCc}
                    onChange={(e) => update("engineCc", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="1500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Number</Label>
                  <Input
                    id="contact"
                    value={form.contact}
                    onChange={(e) => update("contact", e.target.value)}
                    className="border-black rounded-none"
                    placeholder="0771234567"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Label htmlFor="details">Details (description)</Label>
                <textarea
                  id="details"
                  value={form.details}
                  onChange={(e) => update("details", e.target.value)}
                  className="w-full border border-black rounded-none p-3 min-h-40"
                  placeholder="Describe your vehicle..."
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-black">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-black mb-4">Photos</h2>
              <div className="space-y-2">
                <input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []).slice(0, 6);
                    const resized = await Promise.all(
                      files.map((file) => resizeImage(file, 1280, 1280, 0.8))
                    );
                    setImages(resized);
                  }}
                  className="block w-full text-sm"
                />
                {images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                    {images.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt={`preview-${i}`}
                        className="w-full h-24 object-cover border border-gray-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-black text-white hover:bg-gray-800 px-8"
            >
              Submit Ad
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
