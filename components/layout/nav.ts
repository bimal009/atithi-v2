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
      { title: "Reservations", href: "/reservations", icon: CalendarDaysIcon },
      { title: "Calendar", href: "/calendar", icon: CalendarRangeIcon },
      { title: "Inbox", href: "/inbox", icon: InboxIcon, badge: 7 },
      { title: "Analytics", href: "/analytics", icon: ChartColumnIcon },
    ],
  },
  {
    label: "Organization",
    items: [
      { title: "Profile", href: "/organization", icon: LandmarkIcon, exact: true },
      { title: "Team", href: "/organization/team", icon: UsersIcon },
      { title: "Billing", href: "/organization/billing", icon: CreditCardIcon },
      { title: "Activity log", href: "/organization/activity", icon: ActivityIcon },
      { title: "Security", href: "/account/security", icon: ShieldIcon },
    ],
  },
]

export function getPropertyNav(propertyId: string): NavGroup[] {
  const base = `/properties/${propertyId}`
  return [
    {
      items: [
        { title: "Overview", href: base, icon: LayoutDashboardIcon, exact: true },
        { title: "Reservations", href: `${base}/reservations`, icon: CalendarDaysIcon },
        { title: "Calendar", href: `${base}/calendar`, icon: CalendarRangeIcon },
        { title: "Inbox", href: `${base}/inbox`, icon: InboxIcon, badge: 4 },
      ],
    },
    {
      label: "Rooms and halls",
      items: [
        { title: "Housekeeping", href: `${base}/housekeeping`, icon: BrushCleaningIcon },
        { title: "Maintenance", href: `${base}/maintenance`, icon: WrenchIcon },
        { title: "Rooms", href: `${base}/rooms`, icon: DoorOpenIcon },
        { title: "Room types", href: `${base}/room-types`, icon: BedDoubleIcon },
        { title: "Floors", href: `${base}/floors`, icon: LayersIcon },
        { title: "Venues", href: `${base}/venues`, icon: PartyPopperIcon, exact: true },
        { title: "Venue bookings", href: `${base}/venues/bookings`, icon: CalendarHeartIcon },
      ],
    },
    {
      label: "Prices",
      items: [
        { title: "Prices", href: `${base}/availability`, icon: TableIcon },
        { title: "Rate plans", href: `${base}/rate-plans`, icon: TagIcon },
      ],
    },
    {
      label: "Guests and money",
      items: [
        { title: "Guests", href: `${base}/guests`, icon: UserIcon },
        { title: "Payments", href: `${base}/payments`, icon: BanknoteIcon },
        { title: "Invoices", href: `${base}/invoices`, icon: ReceiptTextIcon },
        { title: "Reports", href: `${base}/reports`, icon: ChartColumnIcon },
      ],
    },
    {
      label: "Website and tools",
      folded: true,
      items: [
        { title: "Website", href: `${base}/website`, icon: GlobeIcon },
        { title: "Booking assistant", href: `${base}/assistant`, icon: BotIcon },
        { title: "Automation", href: `${base}/automation`, icon: ZapIcon },
        { title: "Integrations", href: `${base}/integrations`, icon: PuzzleIcon },
      ],
    },
    {
      label: "Hotel setup",
      folded: true,
      items: [
        { title: "Staff", href: `${base}/staff`, icon: UsersIcon },
        { title: "Settings", href: `${base}/settings`, icon: SettingsIcon },
      ],
    },
  ]
}
