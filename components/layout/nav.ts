import { canView, isOrganizationWide, type Part } from "@/features/member/permissions"
import {
  ActivityIcon,
  BanknoteIcon,
  BedDoubleIcon,
  BotIcon,
  Building2Icon,
  CalendarDaysIcon,
  CalendarHeartIcon,
  CalendarRangeIcon,
  ChartColumnIcon,
  CoinsIcon,
  CreditCardIcon,
  DoorOpenIcon,
  GlobeIcon,
  InboxIcon,
  LandmarkIcon,
  LayersIcon,
  LayoutDashboardIcon,
  PuzzleIcon,
  ReceiptTextIcon,
  SettingsIcon,
  ShieldIcon,
  BrushCleaningIcon,
  TableIcon,
  TagIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
  ZapIcon,
  type LucideIcon,
  PartyPopperIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
  badge?: number
  /** People need the "view" permission for this. Without it everyone sees the page. */
  part?: Part
  /** Only owners and admins. */
  admin?: boolean
}

export type NavGroup = {
  label?: string
  items: NavItem[]
  /** Starts folded. It opens by itself while one of its pages is showing. */
  folded?: boolean
}

export const ownerNav: NavGroup[] = [
  {
    items: [
      { title: "Overview", href: "/overview", icon: LayoutDashboardIcon },
      { title: "Properties", href: "/properties", icon: Building2Icon },
      { title: "Reservations", href: "/reservations", icon: CalendarDaysIcon, part: "bookings" },
      { title: "Calendar", href: "/calendar", icon: CalendarRangeIcon, part: "bookings" },
      { title: "Inbox", href: "/inbox", icon: InboxIcon, part: "inbox" },
      { title: "Analytics", href: "/analytics", icon: ChartColumnIcon, part: "reports" },
    ],
  },
  {
    label: "Organization",
    items: [
      { title: "Profile", href: "/organization", icon: LandmarkIcon, exact: true, admin: true },
      { title: "Team", href: "/organization/team", icon: UsersIcon, admin: true },
      { title: "Billing", href: "/organization/billing", icon: CreditCardIcon, admin: true },
      { title: "Activity log", href: "/organization/activity", icon: ActivityIcon, admin: true },
      { title: "Security", href: "/account/security", icon: ShieldIcon },
    ],
  },
]

export const adminNav: NavGroup[] = [
  {
    items: [
      { title: "Dashboard", href: "/a/admin/dashboard", icon: LayoutDashboardIcon },
      { title: "Subscriptions", href: "/a/admin/subscriptions", icon: CreditCardIcon },
      { title: "Organizations", href: "/a/admin/hotels", icon: LandmarkIcon },
      { title: "Users", href: "/a/admin/users", icon: UsersIcon },
      { title: "Credits", href: "/a/admin/credits", icon: CoinsIcon },
      { title: "Credit ledger", href: "/a/admin/ledger", icon: ReceiptTextIcon },
      { title: "All data", href: "/a/admin/data", icon: TableIcon },
    ],
  },
]

export function getPropertyNav(propertyId: string): NavGroup[] {
  const base = `/properties/${propertyId}`
  return [
    {
      items: [
        { title: "Overview", href: base, icon: LayoutDashboardIcon, exact: true },
        { title: "Reservations", href: `${base}/reservations`, icon: CalendarDaysIcon, part: "bookings" },
        { title: "Calendar", href: `${base}/calendar`, icon: CalendarRangeIcon, part: "bookings" },
        { title: "Inbox", href: `${base}/inbox`, icon: InboxIcon, part: "inbox" },
      ],
    },
    {
      label: "Rooms and halls",
      items: [
        { title: "Housekeeping", href: `${base}/housekeeping`, icon: BrushCleaningIcon, part: "housekeeping" },
        { title: "Maintenance", href: `${base}/maintenance`, icon: WrenchIcon, part: "housekeeping" },
        { title: "Rooms", href: `${base}/rooms`, icon: DoorOpenIcon, part: "rooms" },
        { title: "Room types", href: `${base}/room-types`, icon: BedDoubleIcon, part: "rooms" },
        { title: "Floors", href: `${base}/floors`, icon: LayersIcon, part: "rooms" },
        { title: "Venues", href: `${base}/venues`, icon: PartyPopperIcon, exact: true, part: "rooms" },
        { title: "Venue bookings", href: `${base}/venues/bookings`, icon: CalendarHeartIcon, part: "bookings" },
      ],
    },
    {
      label: "Prices",
      items: [
        { title: "Prices", href: `${base}/availability`, icon: TableIcon, part: "prices" },
        { title: "Rate plans", href: `${base}/rate-plans`, icon: TagIcon, part: "prices" },
      ],
    },
    {
      label: "Guests and money",
      items: [
        { title: "Guests", href: `${base}/guests`, icon: UserIcon, part: "bookings" },
        { title: "Payments", href: `${base}/payments`, icon: BanknoteIcon, part: "payments" },
        { title: "Invoices", href: `${base}/invoices`, icon: ReceiptTextIcon, part: "payments" },
        { title: "Reports", href: `${base}/reports`, icon: ChartColumnIcon, part: "reports" },
      ],
    },
    {
      label: "Website and tools",
      folded: true,
      items: [
        { title: "Website", href: `${base}/website`, icon: GlobeIcon, part: "website" },
        { title: "Booking assistant", href: `${base}/assistant`, icon: BotIcon, part: "assistant" },
        { title: "Automation", href: `${base}/automation`, icon: ZapIcon, part: "assistant" },
        { title: "Integrations", href: `${base}/integrations`, icon: PuzzleIcon, part: "integrations" },
      ],
    },
    {
      label: "Hotel setup",
      folded: true,
      items: [
        { title: "Staff", href: `${base}/staff`, icon: UsersIcon, part: "staff" },
        { title: "Settings", href: `${base}/settings`, icon: SettingsIcon, part: "settings" },
      ],
    },
  ]
}

export const canOpen = ({ part, admin }: NavItem, person: Parameters<typeof canView>[0], propertyId?: string) => {
  if (admin) return isOrganizationWide(person.role)
  return !part || canView(person, part, propertyId)
}
