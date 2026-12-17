// logic.js - Kezek business rules. Functions only: no page code, no database code.

const MINUTES_PER_PERSON = 10; // wait = people Waiting before you x 10 minutes
const LONG_QUEUE_LIMIT = 10;   // more than 10 Waiting = red "Long queue" banner
const SERVICES = [
  "Open an account",
  "Cash deposit or withdrawal",
  "Money transfer",
  "Currency exchange",
  "Loan consultation",
  "Card issue or replacement",
];

// Waiting tickets in queue order (smallest number first).
function getWaiting(tickets) {
  return tickets.filter((t) => t.status === "Waiting").sort((a, b) => a.number - b.number);
}

// Next number is 1, 2, 3... (never reused, even after Served or Cancelled).
function nextTicketNumber(tickets) {
  return tickets.reduce((max, t) => Math.max(max, t.number), 0) + 1;
}

// How many Waiting people stand before this ticket.
function peopleBefore(ticket, tickets) {
  return getWaiting(tickets).filter((t) => t.number < ticket.number).length;
}

// Wait in minutes for a given number of people ahead.
function waitMinutes(peopleAhead) {
  return peopleAhead * MINUTES_PER_PERSON;
}

function formatWait(minutes) {
  if (minutes < 60) return minutes + " min";
  const m = minutes % 60;
  return Math.floor(minutes / 60) + " h" + (m ? " " + m + " min" : "");
}

function isLongQueue(tickets) {
  return getWaiting(tickets).length > LONG_QUEUE_LIMIT;
}

// "Now serving" = the Waiting ticket with the smallest number (or null).
function nowServing(tickets) {
  return getWaiting(tickets)[0] || null;
}

function countByStatus(tickets, status) {
  return tickets.filter((t) => t.status === status).length;
}

// Served and Cancel work only on a Waiting ticket.
function canChangeStatus(ticket) {
  return !!ticket && ticket.status === "Waiting";
}

// Returns an error text, or "" when the input is valid.
function validateTicket(name, service) {
  if (!name || name.trim().length < 2) return "Enter your name (at least 2 letters).";
  if (name.trim().length > 40) return "Name is too long (max 40 characters).";
  if (!SERVICES.includes(service)) return "Choose a service from the list.";
  return "";
}
