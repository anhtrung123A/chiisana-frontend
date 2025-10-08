import { useState } from "react";

interface DropdownItem {
  label: string;
  href?: string;
}

interface NavItem {
  label: string;
  items: DropdownItem[];
}

const navItems: NavItem[] = [
  {
    label: "New Products",
    items: [
      { label: "This Week", href: "#" },
      { label: "Last Week", href: "#" },
      { label: "Upcoming", href: "#" },
    ],
  },
  {
    label: "Restocked Products",
    items: [
      { label: "Top Sellers", href: "#" },
      { label: "Recently Restocked", href: "#" },
    ],
  },
  {
    label: "By Characters",
    items: [
      { label: "Chiikawa", href: "#" },
      { label: "Hachiware", href: "#" },
      { label: "Usagi", href: "#" },
    ],
  },
  {
    label: "By Series",
    items: [
      { label: "Stationery", href: "#" },
      { label: "Plush", href: "#" },
      { label: "Accessories", href: "#" },
    ],
  },
  {
    label: "By Category",
    items: [
      { label: "Home Goods", href: "#" },
      { label: "Apparel", href: "#" },
      { label: "Toys", href: "#" },
    ],
  },
  {
    label: "User Guide",
    items: [
      { label: "Shipping Info", href: "#" },
      { label: "Return Policy", href: "#" },
      { label: "FAQ", href: "#" },
    ],
  },
];

export default function NavBar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  return (
    <nav className="bg-[#fff9b1] border-b border-yellow-200">
      <div className="flex justify-center items-center gap-6 py-2 text-sm text-gray-700">
        {navItems.map((nav) => (
          <div
            key={nav.label}
            className="relative"
            onMouseEnter={() => setActiveMenu(nav.label)}
            onMouseLeave={() => setActiveMenu(null)}
          >
            <button className="hover:text-blue-600 transition">
              {nav.label} ▾
            </button>
            {activeMenu === nav.label && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-44 bg-white border border-yellow-200 rounded-md shadow-md z-10">
                {nav.items.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="block px-3 py-2 text-gray-700 hover:bg-yellow-100 hover:text-blue-600"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="ml-6">
          <input
            type="text"
            placeholder="Search"
            className="border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
      </div>
    </nav>
  );
}
