import { delay } from "@/lib/delay"

import type { CleaningStatus, CleaningTask } from "../schema"

const tasks: CleaningTask[] = [
  { room: 304, roomType: "Twin Mountain View", status: "Dirty", note: "Arrival 19:30", guest: "Emma Lindqvist", cleaner: "Laxmi Pariyar", urgent: true },
  { room: 104, roomType: "Standard Garden", status: "Dirty", note: "Checked out 10:41", cleaner: "Laxmi Pariyar", urgent: false },
  { room: 206, roomType: "Deluxe Lake View", status: "Dirty", note: "Asked for towels", guest: "Anita Gurung", cleaner: null, urgent: false },
  { room: 214, roomType: "Deluxe Lake View", status: "Cleaning", note: "Started 17:58", guest: "Tenzin Sherpa", cleaner: "Maya Thapa Magar", urgent: false },
  { room: 110, roomType: "Standard Garden", status: "Cleaning", note: "Started 18:06", cleaner: "Ramila BK", urgent: false },
  { room: 211, roomType: "Deluxe Lake View", status: "Clean", note: "Arrival 20:15", guest: "Nisha Shrestha", cleaner: "Maya Thapa Magar", urgent: false },
  { room: 109, roomType: "Standard Garden", status: "Clean", note: "Free tonight", cleaner: "Ramila BK", urgent: false },
  { room: 203, roomType: "Deluxe Lake View", status: "Clean", note: "Free tonight", cleaner: "Maya Thapa Magar", urgent: false },
  { room: 310, roomType: "Family Suite", status: "Inspected", note: "Arrival 19:00", guest: "Prakash Adhikari", cleaner: "Sarita Poudel", urgent: false },
  { room: 312, roomType: "Family Suite", status: "Inspected", note: "Free tonight", cleaner: "Sarita Poudel", urgent: false },
]

const team = [
  { name: "Laxmi Pariyar", assigned: 9, done: 7, now: "Break until 18:30", average: "27 min" },
  { name: "Maya Thapa Magar", assigned: 10, done: 8, now: "Room 214", average: "24 min" },
  { name: "Ramila BK", assigned: 8, done: 7, now: "Room 110", average: "29 min" },
]

export const getHousekeeping = () =>
  delay({ tasks: tasks.map((task) => ({ ...task })), team })

export function updateCleaningStatus(room: number, status: CleaningStatus) {
  const task = tasks.find((item) => item.room === room)!
  task.status = status
  task.urgent = false
  return delay(task)
}
