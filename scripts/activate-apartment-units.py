from pathlib import Path
from datetime import datetime
import shutil

navigation = Path("lib/dashboard/navigation.ts")
shell = Path("components/dashboard/DashboardShell.tsx")
page = Path("app/dashboard/apartment-units/page.tsx")

for file in [navigation, shell, page]:
    if not file.exists():
        raise SystemExit(f"STOP: Missing {file}")

nav = navigation.read_text()
source = shell.read_text()

timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")

backup = Path("backups") / f"module08-navigation-{timestamp}"
backup.mkdir(parents=True, exist_ok=True)

shutil.copy2(navigation, backup / "navigation.ts.bak")
shutil.copy2(shell, backup / "DashboardShell.tsx.bak")

print("Backups created:", backup)

# Activate Apartment Units

old_navigation = '''      ...future("Apartments", Building2, [
        "Apartment Units",
        "Availability",
        "Pricing & Rates",
        "Amenities",
      ]).items,'''

new_navigation = '''      {
        label: "Apartment Units",
        enabled: true,
        href: "/dashboard/apartment-units/",
      },
      ...future("Apartments", Building2, [
        "Availability",
        "Pricing & Rates",
        "Amenities",
      ]).items,'''

if 'href: "/dashboard/apartment-units/"' not in nav:
    if old_navigation not in nav:
        raise SystemExit(
            "STOP: Expected navigation structure not found."
        )

    nav = nav.replace(
        old_navigation,
        new_navigation,
        1
    )

    print("Apartment Units navigation activated.")
else:
    print("Apartment Units navigation already active.")

# Keep Apartments submenu expanded

old_open = '''path.includes("apartment-categories") ? "Apartments" : ""'''

new_open = '''path.includes("apartment-categories") ||
    path.includes("apartment-units")
      ? "Apartments"
      : ""'''

if old_open in source:
    source = source.replace(
        old_open,
        new_open,
        1
    )
    print("Apartment submenu expansion updated.")
elif new_open not in source:
    raise SystemExit(
        "STOP: Sidebar expansion pattern not found."
    )

# Update page title and breadcrumb

old_title = '''const title = path.includes("apartment-categories")
    ? "Apartment Categories"
    : accountLinks.find(([slug]) => path.split("/")[2] === slug)?.[1] ||
      "Overview";'''

new_title = '''const title = path.includes("apartment-units")
    ? "Apartment Units"
    : path.includes("apartment-categories")
      ? "Apartment Categories"
      : accountLinks.find(([slug]) => path.split("/")[2] === slug)?.[1] ||
        "Overview";'''

if old_title in source:
    source = source.replace(
        old_title,
        new_title,
        1
    )
    print("Page title and breadcrumb updated.")
elif new_title not in source:
    raise SystemExit(
        "STOP: Dashboard title pattern not found."
    )

navigation.write_text(nav)
shell.write_text(source)

print("")
print("==========================================")
print("MODULE 08 NAVIGATION UPDATED SUCCESSFULLY")
print("==========================================")
print("Apartment Categories: Active")
print("Apartment Units: Active")
print("Availability: Coming soon")
print("Pricing & Rates: Coming soon")
print("Amenities: Coming soon")
print("==========================================")
