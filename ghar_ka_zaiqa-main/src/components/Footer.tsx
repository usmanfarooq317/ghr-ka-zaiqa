import { ChefHat, Facebook, Instagram, Twitter } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <ChefHat size={32} className="text-brand-500" />
              <span className="font-montserrat font-bold text-xl">
                Ghar Ka Zaiqa
              </span>
            </div>
            <p className="text-gray-400 mb-6">
              Connecting food lovers with talented home chefs for authentic
              homemade culinary experiences.
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.instagram.com/am______shani?igsh=aDhhajFlOTZncjB6"
                className="text-gray-400 hover:text-brand-500 transition-colors"
              >
                <Facebook />
              </a>
              <a
                href="https://www.instagram.com/am______shani?igsh=aDhhajFlOTZncjB6"
                className="text-gray-400 hover:text-brand-500 transition-colors"
              >
                <Instagram />
              </a>
              <a
                href="https://www.instagram.com/am______shani?igsh=aDhhajFlOTZncjB6"
                className="text-gray-400 hover:text-brand-500 transition-colors"
              >
                <Twitter />
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Company</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Chef Partners
                </a>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Support</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Safety
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Community Guidelines
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
