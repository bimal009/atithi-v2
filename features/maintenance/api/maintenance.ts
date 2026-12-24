import { delay } from "@/lib/delay"

import type { Issue, IssueFormValues } from "../schema"

const issues: Issue[] = [
  { id: "MT-212", title: "Geyser not heating", place: "Room 307", priority: "Urgent", status: "In progress", assignee: "Krishna Sunar", reported: "Today, 15:20", reportedBy: "Laxmi Pariyar", description: "No hot water since the morning. Fuse is fine. Heating element looks burnt." },
  { id: "MT-209", title: "Window leaking in rain", place: "Room 108", priority: "High", status: "In progress", assignee: "Krishna Sunar", reported: "22 Dec", reportedBy: "Sabin Karki", description: "Water comes in at the lower left corner of the window." },
  { id: "MT-207", title: "Pool light flickering", place: "Pool", priority: "Normal", status: "Open", assignee: null, reported: "21 Dec", reportedBy: "Pooja Gurung", description: "The light next to the steps turns off every few minutes." },
  { id: "MT-205", title: "Loose balcony rail", place: "Room 209", priority: "High", status: "Open", assignee: "Pokhara Metal Works", reported: "20 Dec", reportedBy: "Maya Thapa Magar", description: "The rail moves when you lean on it. Keep guests off the balcony." },
  { id: "MT-201", title: "Lobby printer jams", place: "Reception", priority: "Normal", status: "Open", assignee: null, reported: "18 Dec", reportedBy: "Sabin Karki", description: "Paper jams on every third page." },
  { id: "MT-198", title: "Tap dripping", place: "Room 305", priority: "Normal", status: "Resolved", assignee: "Krishna Sunar", reported: "15 Dec", reportedBy: "Ramila BK", description: "Washer replaced." },
]

export const getIssues = () => delay(issues.map((issue) => ({ ...issue })))

export function createIssue(values: IssueFormValues) {
  const issue: Issue = {
    ...values,
    id: `MT-${213 + issues.length}`,
    status: "Open",
    assignee: null,
    reported: "Just now",
    reportedBy: "Bimal Pandey",
  }
  issues.unshift(issue)
  return delay(issue)
}

export function resolveIssue(issueId: string) {
  const issue = issues.find((item) => item.id === issueId)!
  issue.status = "Resolved"
  return delay(issue)
}
