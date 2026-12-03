import SidebarNavItem from "./SidebarNavItem";

const navigationGroups = [
  {
    label: "Workspace",
    number: "01",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: "fa-solid fa-house",
        description: "Store overview",
        end: true,
      },
    ],
  },
  {
    label: "Commerce",
    number: "02",
    items: [
      {
        name: "Customers",
        path: "/dashboard/users",
        icon: "fa-solid fa-users",
      },
      {
        name: "Products",
        path: "/dashboard/products",
        icon: "fa-solid fa-box-open",
        end: true,
      },
      {
        name: "Add Product",
        path: "/dashboard/products/new",
        icon: "fa-solid fa-plus",
      },
      {
        name: "Orders",
        path: "/dashboard/orders",
        icon: "fa-solid fa-receipt",
      },
      {
        name: "Carts",
        path: "/dashboard/carts",
        icon: "fa-solid fa-cart-shopping",
      },
      {
        name: "Wishlists",
        path: "/dashboard/wishlists",
        icon: "fa-solid fa-heart",
      },
    ],
  },
  {
    label: "Intelligence",
    number: "03",
    items: [
      {
        name: "Analytics",
        path: "/dashboard/analytics",
        icon: "fa-solid fa-chart-line",
      },
      {
        name: "Settings",
        path: "/dashboard/settings",
        icon: "fa-solid fa-sliders",
      },
    ],
  },
];

function SidebarNavigation({ closeSidebar }) {
  return (
    <nav
      aria-label="Main navigation"
      className="
        min-h-0 flex-1 overflow-y-auto
        px-4 pb-5 pt-3
        [scrollbar-width:none]
        [-ms-overflow-style:none]
        [&::-webkit-scrollbar]:hidden
      "
    >
      {navigationGroups.map((group) => (
        <section key={group.number} className="mb-7 last:mb-2">
          <div className="mb-3 flex items-center gap-2.5 px-2">
            <span className="text-[9px] font-black tracking-widest text-(--nc-primary)">
              {group.number}
            </span>

            <h2 className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-(--nc-text-secondary)">
              {group.label}
            </h2>

            <span className="h-px flex-1 bg-gradient-to-r from-(--nc-border-color) to-transparent" />
          </div>

          <div className="space-y-1.5">
            {group.items.map((item) => (
              <SidebarNavItem
                key={item.path}
                item={item}
                closeSidebar={closeSidebar}
              />
            ))}
          </div>
        </section>
      ))}
    </nav>
  );
}

export default SidebarNavigation;
