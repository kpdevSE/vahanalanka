import { Button } from "@/components/ui/button";
import { Car, Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const quickLinks = [
    "Buy Vehicles",
    "Sell Vehicles",
    "Post Free Ad",
    "Leasing Options",
    "Vehicle Reviews",
    "Price Guide",
    "Insurance",
    "Help Center",
  ];

  const locations = [
    "Colombo",
    "Gampaha",
    "Kandy",
    "Kurunegala",
    "Kalutara",
    "Galle",
    "Negombo",
    "Matara",
    "Ratnapura",
    "Anuradapura",
  ];

  const categories = [
    "Toyota Cars",
    "Nissan Cars",
    "Honda Cars",
    "Suzuki Cars",
    "Honda Motorbikes",
    "Yamaha Motorbikes",
    "Commercial Vehicles",
    "Three Wheelers",
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand Section */}
            <div className="md:col-span-1">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-white flex items-center justify-center">
                  <Car className="w-6 h-6 text-black" />
                </div>
                <div>
                  <h3 className="text-2xl font-black">VahanaLanka</h3>
                  <p className="text-xs text-gray-400">Vehicle Marketplace</p>
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                Sri Lanka's most trusted vehicle marketplace. Connecting buyers
                and sellers since 2024 with thousands of verified listings
                nationwide.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <Phone className="w-4 h-4" />
                  <span>+94 77 123 4567</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <Mail className="w-4 h-4" />
                  <span>hello@vahanalanka.lk</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-300">
                  <MapPin className="w-4 h-4" />
                  <span>Colombo, Sri Lanka</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">Quick Links</h4>
              <div className="space-y-3">
                {quickLinks.map((link) => (
                  <Button
                    key={link}
                    variant="ghost"
                    className="text-gray-300 hover:text-white  hover:bg-black justify-start p-0 h-auto text-sm"
                  >
                    {link}
                  </Button>
                ))}
              </div>
            </div>

            {/* Popular Categories */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">
                Popular Categories
              </h4>
              <div className="space-y-3">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant="ghost"
                    className="text-gray-300 hover:text-white  hover:bg-black justify-start p-0 h-auto text-sm"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>

            {/* Locations */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">
                Popular Locations
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {locations.map((location) => (
                  <Button
                    key={location}
                    variant="ghost"
                    className="text-gray-300 hover:text-white hover:bg-black justify-start p-0 h-auto text-sm"
                  >
                    {location}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="border-t border-gray-800 py-12">
          <div className="text-center">
            <h4 className="text-2xl font-bold text-white mb-4">Stay Updated</h4>
            <p className="text-gray-300 mb-6 max-w-md mx-auto">
              Get notified about new listings and special deals delivered to
              your inbox.
            </p>
            <div className="flex flex-col sm:flex-row max-w-md mx-auto gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-white"
              />
              <Button className="bg-white text-black hover:bg-gray-100 px-6 py-3 font-semibold">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              © 2024 VahanaLanka (Pvt) Ltd. All rights reserved.
            </div>
            <div className="flex space-x-6 text-sm">
              <Button
                variant="ghost"
                className="text-gray-400 hover:text-white p-0 h-auto"
              >
                Privacy Policy
              </Button>
              <Button
                variant="ghost"
                className="text-gray-400 hover:text-white p-0 h-auto"
              >
                Terms of Service
              </Button>
              <Button
                variant="ghost"
                className="text-gray-400 hover:text-white p-0 h-auto"
              >
                Support
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
