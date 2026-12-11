// Closing-report schema for Elev8tion Fitness.
//
// A report is one gym's close-out for one business day. It carries the
// three parts of the close: the walk (checklist rows), the numbers (till
// reconciliation + membership movement), and the handoff (notes for the
// opener). Checklist items are managed per gym; each report snapshots the
// item labels at creation time so later edits never rewrite history.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const gyms = sqliteTable("gyms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  // Special-circumstance notice for the site, pinned at the top of the
  // command board and the night's report. Michael and his manager both
  // edit it from the Admin area; empty text = no notice showing.
  noticeText: text("notice_text").notNull().default(""),
  noticeBy: text("notice_by").notNull().default(""),
  noticeUpdatedAt: integer("notice_updated_at", { mode: "timestamp_ms" }),
  // Who Samantha assigned to run the shift-start equipment
  // inspection: a roster row (name snapshotted alongside). The
  // inspection is that person's job; a run still stamps whoever
  // is signed in when it runs. Null = nobody assigned yet.
  // Migration 0025 backfills Oreste, the current assignee, and
  // declares the foreign key in the database; the reference is
  // not repeated here because employees already references
  // gyms, and the pair would circle the schema's type inference.
  inspectionAssigneeId: integer("inspection_assignee_id"),
  inspectionAssigneeName: text("inspection_assignee_name")
    .notNull()
    .default(""),
  // One known payday date (YYYY-MM-DD), set by Samantha or
  // Michael in Admin: Elev8tion pays biweekly, so every
  // payday is that date plus or minus whole 14-day steps,
  // and the Front desk payday widgets count from it. Null =
  // never set — the widgets say so instead of guessing.
  paydayAnchorDate: text("payday_anchor_date"),
  // The gym's operating hours (Michael, 2026-11-14): one JSON
  // value holding the weekly open/close per weekday (Monday
  // first) plus holiday entries — a date that is closed, or a
  // date with its own hours overriding the weekly ones. Set
  // on the Admin Setup page ("Gym hours"); "" means never
  // saved, and every reader falls back to the seeded hours
  // (Mon–Fri 5 AM–10 PM, Sat 8 AM–8 PM, Sun 8 AM–6 PM). This
  // setting is the single source for operating hours — the
  // schedule's gap checks read it, never hard-coded times.
  hoursJson: text("hours_json").notNull().default(""),
  // The Google OAuth client ID for "Sign in with Google"
  // (Michael, 2026-11-14: sign-in is Google SSO). Set in
  // Admin → The Setup → Google sign-in, from the app's own
  // Google Cloud project. A client ID is a public identifier
  // (it ships in every sign-in page), not a secret. "" =
  // Google sign-in is not switched on for this gym yet, and
  // the sign-in page says so — there is no other way in.
  googleClientId: text("google_client_id").notNull().default(""),
  // How the site's functional copy refers to its management
  // (Michael, 2026-11-15): "role" — the default — speaks of
  // "the manager" and "the admin"; "name" uses the actual
  // people's first names, resolved from the roster at render
  // time, never hard-coded in copy. Per gym, so each site's
  // manager controls their own site's choice when the app
  // rolls out to other Elev8tion sites, and a site with a
  // different manager inherits clean copy with nothing to
  // rewrite. Accountability stamps (who checked, posted,
  // acknowledged, decided) are records, not copy — they
  // always keep the person's real name regardless of this.
  managerRefMode: text("manager_ref_mode", {
    enum: ["role", "name"],
  })
    .notNull()
    .default("role"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The employee roster for the site. One row per person on the team.
// Shifts link to a roster row (employee_id) while keeping the name
// snapshot, so the schedule, the promotion acknowledgement lists, and
// (later) per-employee sign-in all hang off the same person. `email`
// is the Google account the employee will sign in with: permissions
// get attached to the roster row when Google SSO lands, so the field
// exists now and is filled in as each person is linked. Inactive
// rows keep their history but drop out of the pickers.
export const employees = sqliteTable("employees", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  name: text("name").notNull(),
  // The person's staff role, picked by the manager from the five
  // set roles (Michael, 2026-11-15): "General Manager",
  // "Assistant Manager", "Crew Member", "Trainer", or
  // "New Hire" — stored in that canonical form. "Crew Member"
  // is what shows as "Crew" everywhere the role is displayed;
  // the server's employee output carries both the canonical
  // value (staffRole) and the display label (role /
  // displayRole). Legacy values ("GM", "Front Desk") are
  // normalized to the canonical set by migration 0087 and by
  // the role helpers in actions.ts, so no other value should
  // ever be stored here. "" = no role assigned yet.
  role: text("role").notNull().default(""),
  // Admin / webmaster (Michael, 2026-11-15): Michael runs this
  // application. This flag gives its holder access to
  // everything — the same reach as the General Manager (Command
  // board, Admin, manager actions, team hours, equipment pages)
  // — whatever their staff role says. Michael's own role stays
  // "Crew Member", so everywhere his name shows, his role shows
  // as "Crew"; the admin reach comes from this flag alone, never
  // from his displayed role. Off by default; migration 0087
  // switches it on for Michael, and it is changeable from the
  // roster card like the other permissions below.
  isAdmin: integer("is_admin").notNull().default(0),
  // The Google account this person signs in with; "" = not
  // linked yet. It is filled by the Google link approval (or
  // by Samantha ahead of time, so the approver can compare it
  // against the Google account that actually signs in).
  email: text("email").notNull().default(""),
  // The verified Google account ID (the ID token's `sub`)
  // attached to this roster entry when Michael or Samantha
  // approved the person's first-sign-in link request. This
  // attachment is the permanent link: a Google sign-in whose
  // verified account ID matches goes straight in as this
  // person, with no pick and no new request. "" = not linked.
  // Only Michael/Samantha can clear it (Admin → roster card).
  googleSub: text("google_sub").notNull().default(""),
  // Availability / time-off notes the manager plans around, in her
  // own words — "unavailable Fridays", "off Nov 20–24". Free text.
  availabilityNote: text("availability_note").notNull().default(""),
  // The person's color (Michael, 2026-11-14): a palette key
  // ("red", "blue", …) or "" for none. The ONE place a color
  // is set — the Bar color control in the Lineup shift editor
  // saves it here; every shift bar of theirs takes it, every
  // week, and it lives on the roster entry so other areas of
  // the app can use it.
  color: text("color").notNull().default(""),
  // Permission: this person can open the Command board. Off by
  // default — the board is Samantha's and Michael's; they grant it
  // to someone else from the roster card. (Samantha, as GM, and
  // Michael also hold it by default in the app's access check, and
  // migration 0019 backfills the flag on their rows.) When Google
  // sign-in lands, this flag attaches to the account on the row.
  canViewCommand: integer("can_view_command").notNull().default(0),
  // Permission: this person can see the team's hours totals in The
  // Lineup (the "Hours this week" card and the grid's Hours column).
  // Hours are not for the whole team — on for Sammie, Michael, and
  // Oreste by default (migration 0023), off for everyone else, and
  // changeable from the roster card so Samantha can extend it
  // without a rebuild. It governs every hours number in the
  // team-facing app, including a person's own totals in My
  // schedule; shifts, days, and times stay visible to everyone.
  canViewTeamHours: integer("can_view_team_hours").notNull().default(0),
  // Permission: this person can open the Equipment issues page
  // (the all-equipment-issues list the Command board's Equipment
  // issues card leads to, Michael, 2026-11-14). Off by default —
  // Samantha and Michael hold the page as managers in the app's
  // access check; Samantha shares it with anyone else by
  // switching this on, from the page itself or the roster card,
  // the same pattern as canViewCommand.
  canViewEquipmentIssues: integer("can_view_equipment_issues")
    .notNull()
    .default(0),
  // Permission: this person can run the Equipment check — the
  // official shift-start machine inspection, which lives in
  // their My Stuff (Michael, 2026-11-15). Off by default —
  // Samantha and Michael hold it as managers in the app's
  // access check; Samantha grants it to as many people as she
  // likes from the roster card or the Equipment check page
  // itself, the same pattern as canViewEquipmentIssues.
  // Migration 0083 backfills it for whoever currently holds
  // the gym's assigned-inspector pick, so the inspector keeps
  // access the day this lands.
  canRunEquipmentCheck: integer("can_run_equipment_check")
    .notNull()
    .default(0),
  // Access approval (Michael, 2026-11-14): the app is private —
  // signing in at the door is not enough on its own. A roster
  // member's sign-in counts only once Michael or Samantha has
  // approved them; until then they wait on a pending screen with
  // no app data, and a denial keeps them out. New roster rows
  // start "pending"; the rows that already existed when this
  // landed were approved by migration 0078 so the current team
  // was never locked out, and the provided-roster import and
  // the demo seed write "approved" for the people they load.
  // Michael and Samantha themselves are approvers — the app's
  // access check treats them as approved whatever this says.
  accessStatus: text("access_status", {
    enum: ["approved", "pending", "denied"],
  })
    .notNull()
    .default("pending"),
  // When this person first signed in while pending — their
  // access request, stamped by the Google sign-in flow.
  accessRequestedAt: integer("access_requested_at", {
    mode: "timestamp_ms",
  }),
  // Who approved or denied them, and when.
  accessDecidedBy: text("access_decided_by").notNull().default(""),
  accessDecidedAt: integer("access_decided_at", {
    mode: "timestamp_ms",
  }),
  // Work-life balance (Michael, 2026-11-16): the person's own
  // WhatsApp boundary. 1 = the app's person-targeted WhatsApp
  // message buttons (the put-away tap-to-chat) only offer a
  // chat while this person is on a scheduled shift; off shift,
  // the button is replaced with a note naming the boundary and
  // the in-app route. 0 (the default) = messages anytime.
  // Group shares (close summary, announcements, issues,
  // restock, the schedule notice) are not person-targeted and
  // never read this flag. Set by the person themselves in
  // Settings / My Stuff (setWhatsAppOnShiftOnly).
  whatsappOnShiftOnly: integer("whatsapp_on_shift_only")
    .notNull()
    .default(0),
  active: integer("active").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Equipment registry for the site — the section Michael's coworker
// owns. Starts empty on purpose: the gym's real machine list gets
// folded in later, so nothing here is pre-populated.
export const equipment = sqliteTable("equipment", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  name: text("name").notNull(),
  type: text("type").notNull().default(""),
  brand: text("brand").notNull().default(""),
  serial: text("serial").notNull().default(""),
  // Where it lives in the gym, e.g. "Cardio row" or "Free weights".
  zone: text("zone").notNull().default(""),
  // Short random code for a printed label on the machine.
  code: text("code").notNull(),
  status: text("status", {
    enum: ["working", "issue", "out_of_order"],
  })
    .notNull()
    .default("working"),
  // Maintenance cadence; null = no scheduled maintenance tracked.
  serviceIntervalDays: integer("service_interval_days"),
  // Last maintenance date, "YYYY-MM-DD"; null = not serviced since
  // registration (the registration date is the due-date baseline).
  lastServiceDate: text("last_service_date"),
  active: integer("active").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One entry in a machine's history: an issue report (photo attaches
// here), a fix, a maintenance service, a sign-off, or a plain note.
export const equipmentEvents = sqliteTable("equipment_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  equipmentId: integer("equipment_id")
    .notNull()
    .references(() => equipment.id),
  kind: text("kind", {
    enum: ["issue", "fixed", "service", "signoff", "note"],
  })
    .notNull()
    .default("note"),
  note: text("note").notNull().default(""),
  byName: text("by_name").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One run of the coworker's Daily Shift-Start Equipment Checklist
// (his PDF, folded in 2026-11-13): a start-of-shift routine inspection,
// distinct from the closing walk. Header per run — date, shift start
// time, staff member, floor area inspected, time completed — then the
// six inspection items, an open-ended issue log, follow-up notes for
// the handoff, a shift result, and the staff sign-off.
export const equipmentChecks = sqliteTable("equipment_checks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // Business date of the shift, "YYYY-MM-DD", gym-local.
  date: text("date").notNull(),
  // Shift start time, "HH:MM" 24h; "" = not entered yet.
  shiftStartTime: text("shift_start_time").notNull().default(""),
  // Time the check was completed, "HH:MM" 24h; null = not yet.
  timeCompleted: text("time_completed"),
  staffName: text("staff_name").notNull().default(""),
  // The floor area this run inspected.
  floorArea: text("floor_area").notNull().default(""),
  // The one machine this run inspects: a registry link when
  // the machine is registered, and the inspector's own words
  // for it either way (the registry starts empty, so the free
  // text must work from day one). Issues raised in the run
  // attach to this equipment.
  equipmentId: integer("equipment_id").references(() => equipment.id),
  equipmentRef: text("equipment_ref").notNull().default(""),
  status: text("status", { enum: ["draft", "submitted"] })
    .notNull()
    .default("draft"),
  // The shift result from the form, set at sign-off: every item passed
  // with nothing logged, or issues/incomplete checks were recorded.
  result: text("result", { enum: ["all_passed", "issues_recorded"] }),
  // The one-to-two-sentence summary of the run, written by the
  // system at sign-off from the run's own answers (machine,
  // which checks passed / had issues / could not be checked,
  // urgency) — the inspector never types it, and Samantha reads
  // it with the submission.
  resultSummary: text("result_summary").notNull().default(""),
  // Outstanding follow-up / handoff notes from the form — these stay
  // visible to the closing side so they carry into the night's close.
  followUpNotes: text("follow_up_notes").notNull().default(""),
  // 1 = follow-up is still needed after this shift.
  followUpNeeded: integer("follow_up_needed").notNull().default(0),
  // How Samantha was told about this run's issues — taken once
  // for the whole run at the end of the form, not per issue
  // entry. The time is a "YYYY-MM-DD HH:MM" stamp the device
  // fills in itself; the how is a one-tap pick (WhatsApp,
  // Phone call, In person, Text message, Via the app). The
  // per-issue `notified` column on equipment_check_issues stays
  // as history for entries written before this moved.
  notifiedTime: text("notified_time").notNull().default(""),
  notifiedHow: text("notified_how").notNull().default(""),
  // The inspector's sense of urgency for the whole run, 1–10,
  // set on the closing step before submit (1 = can wait,
  // 10 = needs attention now). Null = not rated (runs filed
  // before the slider existed). Samantha sees it with the
  // submitted run and next to the run's issues in the Issue
  // log, which she can sort by it.
  urgency: integer("urgency"),
  // Staff signature, by name — consistent with the app's other
  // sign-offs. "" until signed.
  signedBy: text("signed_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" }),
});

// One of the form's six inspection items on a check run. The label and
// the "what to check" guidance are snapshotted from the form when the
// run starts, so the record reads the way the form read that day.
export const equipmentCheckItems = sqliteTable("equipment_check_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  checkId: integer("check_id")
    .notNull()
    .references(() => equipmentChecks.id),
  label: text("label").notNull(),
  guidance: text("guidance").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  result: text("result", {
    enum: ["pending", "pass", "issue", "unable"],
  })
    .notNull()
    .default("pending"),
  // Who marked this result and when — same identity stamp as the
  // Daily task checks (roster name now, Google SSO account later).
  stampedBy: text("stamped_by").notNull().default(""),
  stampedAt: integer("stamped_at", { mode: "timestamp_ms" }),
  // Why the check could not be done, in the inspector's words —
  // written on the card itself when the result is "unable", and
  // cleared whenever the mark changes to anything else.
  unableReason: text("unable_reason").notNull().default(""),
});

// One entry in a check run's issue log — also used for incomplete
// ("unable to check") items. The paper log is open-ended (numbered
// rows run to 27 across its pages), so entries are never capped.
// `machineRef` is the machine ID or location exactly as written;
// `equipmentId` links the entry to the registry when the machine is
// registered, so the issue also lands in that machine's history.
export const equipmentCheckIssues = sqliteTable("equipment_check_issues", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  checkId: integer("check_id")
    .notNull()
    .references(() => equipmentChecks.id),
  // The inspection item this entry belongs to, when it was
  // opened by marking that item "Issue" in the stepper — the
  // entry presents itself in the log under its check and the
  // inspector writes the notes on it there. Changing the mark
  // away from Issue withdraws the entry while it is still open
  // (fixing the answer takes the alert back); a resolved entry
  // stays as a finished record. Null for entries added
  // free-hand to the open-ended log.
  itemId: integer("item_id").references(() => equipmentCheckItems.id),
  equipmentId: integer("equipment_id").references(() => equipment.id),
  machineRef: text("machine_ref").notNull(),
  condition: text("condition").notNull().default(""),
  actionTaken: text("action_taken").notNull().default(""),
  // 1 = the defect could affect safe use: the check on that machine
  // stops, the club's out-of-service procedure applies, and Samantha
  // is notified immediately.
  safetyDefect: integer("safety_defect").notNull().default(0),
  // How and when Samantha was notified, in the staffer's words —
  // the form's "Samantha notified (time / how)" column.
  notified: text("notified").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  // Samantha's review of a submitted issue, worked in order:
  // she reviews it, submits it to the vendor, the vendor gets
  // scheduled — then the existing resolved close-out is the
  // final step. Shown to all staff on the Equipment page with
  // the estimated fix date so everyone can see where it stands.
  reviewStatus: text("review_status", {
    enum: [
      "not_started",
      "reviewed",
      "vendor_submitted",
      "vendor_scheduled",
    ],
  })
    .notNull()
    .default("not_started"),
  // "YYYY-MM-DD"; null = no estimate set yet.
  estimatedFixDate: text("estimated_fix_date"),
  // When the review reaches "vendor scheduled": the date the
  // vendor is coming, "YYYY-MM-DD"; null until then. Distinct
  // from the estimated fix date — this is the booked visit.
  vendorScheduledDate: text("vendor_scheduled_date"),
  // What the fix cost, in cents, entered by Samantha/Michael
  // at the resolved close-out and editable afterwards when a
  // final invoice differs. Null = not recorded.
  fixCostCents: integer("fix_cost_cents"),
  reviewBy: text("review_by").notNull().default(""),
  reviewUpdatedAt: integer("review_updated_at", { mode: "timestamp_ms" }),
  // Open issues surface as alerts on the manager's board until
  // someone marks them resolved.
  status: text("status", { enum: ["open", "resolved"] })
    .notNull()
    .default("open"),
  resolvedBy: text("resolved_by").notNull().default(""),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Photos attached to a check run itself, added on the closing
// step (anything that doesn't belong to one of the six cards —
// a spill, a broken fountain, the state of the floor). Bytes
// live in blob storage; only the key is kept here.
export const equipmentCheckPhotos = sqliteTable(
  "equipment_check_photos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    checkId: integer("check_id")
      .notNull()
      .references(() => equipmentChecks.id),
    blobKey: text("blob_key").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// A machine issue reported straight from the Issues page,
// outside any shift-start inspection: the staffer picks the
// registered machine (or writes the machine / location in free
// text), says what is wrong, and rates the urgency. Samantha
// works it through the same review pipeline as inspection
// issues; it rides the same Issue log feed.
export const machineIssues = sqliteTable("machine_issues", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  equipmentId: integer("equipment_id").references(() => equipment.id),
  machineRef: text("machine_ref").notNull(),
  condition: text("condition").notNull(),
  photoBlobKey: text("photo_blob_key"),
  urgency: integer("urgency"),
  reportedBy: text("reported_by").notNull().default(""),
  // Where this light report came from: the Issues page's own
  // report form, or a Daily Task report where the problem was
  // equipment (which files BOTH the accountability report and
  // this entry). A Daily Task origin keeps the link back to
  // that report and the shift it came from.
  source: text("source", { enum: ["issues", "daily_task"] })
    .notNull()
    .default("issues"),
  sourceReportId: integer("source_report_id").references(
    () => checkReports.id,
  ),
  sourceShift: text("source_shift").notNull().default(""),
  // The official inspection run the assigned inspector opened
  // from this light report, once he has: from then on the
  // run's own issue entry carries the problem in Samantha's
  // pipeline, and this row stays as the link back to where
  // the report started.
  convertedCheckId: integer("converted_check_id").references(
    () => equipmentChecks.id,
  ),
  status: text("status", { enum: ["open", "resolved"] })
    .notNull()
    .default("open"),
  reviewStatus: text("review_status", {
    enum: [
      "not_started",
      "reviewed",
      "vendor_submitted",
      "vendor_scheduled",
    ],
  })
    .notNull()
    .default("not_started"),
  estimatedFixDate: text("estimated_fix_date"),
  vendorScheduledDate: text("vendor_scheduled_date"),
  fixCostCents: integer("fix_cost_cents"),
  reviewBy: text("review_by").notNull().default(""),
  reviewUpdatedAt: integer("review_updated_at", { mode: "timestamp_ms" }),
  resolvedBy: text("resolved_by").notNull().default(""),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Facilities — the building itself, as the mirror of the
// machine system. The areas are Michael's starter list
// (Bathrooms, Floors, Glass & mirrors, seeded by migration
// 0033 with his example issue types as quick picks), kept as
// ordinary editable rows: Samantha and Michael add or rename
// areas in Admin without a rebuild. `issueTypesJson` is a JSON
// array of the area's quick-pick issue types.
export const facilityAreas = sqliteTable("facility_areas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  name: text("name").notNull(),
  issueTypesJson: text("issue_types_json").notNull().default("[]"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: integer("active").notNull().default(1),
  // 1 = seeded as a suggestion for Michael/Samantha to review
  // in Admin: it stays off the team's report form and statuses
  // page until they tap Keep (which clears the flag); Remove
  // takes it off the list. The assistant-suggested areas were
  // adopted as regular areas on 2026-11-15 (Michael's call):
  // migration 0092 cleared the flag on every existing row and
  // the seed no longer sets it, so areas read as ordinary
  // areas everywhere; the flag remains only so an area seeded
  // as a suggestion by an older build can still be kept.
  suggested: integer("suggested").notNull().default(0),
  // 1 = removed from the list in Admin (migration 0070). A
  // removal is soft — the row, its flags, and its issue
  // history all stay — so the Remove in the Facility Areas
  // manager can offer Undo, exactly like the checklist's
  // removal; restoring clears the flag and the area returns
  // in its old spot. Listings filter removed rows out.
  removed: integer("removed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One facilities report: any staff member files it (area →
// issue type or free text → what they see → optional photo →
// urgency 1–10, identity stamped automatically). It then runs
// Samantha's identical review pipeline as a machine issue —
// reviewed → submitted to vendor → vendor scheduled (+ the
// vendor's date), the expected fix date, and the resolved
// close-out with the cost of the fix — and shows in the same
// Issue log, tagged Facilities with its area.
export const facilityIssues = sqliteTable("facility_issues", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  areaId: integer("area_id").references(() => facilityAreas.id),
  // Snapshot of the area's name, so the record reads right
  // even if the area is later renamed.
  areaName: text("area_name").notNull(),
  // The quick pick chosen, or the reporter's own words when
  // they picked "something else".
  issueType: text("issue_type").notNull(),
  // Which bathroom / where on the floor — the reporter's
  // location detail.
  locationDetail: text("location_detail").notNull().default(""),
  // What they saw, in their words.
  condition: text("condition").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  // The reporter's sense of urgency, 1–10, set at submit.
  urgency: integer("urgency"),
  reportedBy: text("reported_by").notNull().default(""),
  status: text("status", { enum: ["open", "resolved"] })
    .notNull()
    .default("open"),
  reviewStatus: text("review_status", {
    enum: [
      "not_started",
      "reviewed",
      "vendor_submitted",
      "vendor_scheduled",
    ],
  })
    .notNull()
    .default("not_started"),
  // Whose job the fix is, set by Samantha at review: their
  // previous ceiling leak was the landlord's fix, not a
  // vendor's. Defaults to vendor.
  handledBy: text("handled_by", { enum: ["vendor", "landlord"] })
    .notNull()
    .default("vendor"),
  estimatedFixDate: text("estimated_fix_date"),
  vendorScheduledDate: text("vendor_scheduled_date"),
  fixCostCents: integer("fix_cost_cents"),
  reviewBy: text("review_by").notNull().default(""),
  reviewUpdatedAt: integer("review_updated_at", { mode: "timestamp_ms" }),
  resolvedBy: text("resolved_by").notNull().default(""),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The site's locations directory: where things live at the gym, so
// the whole team works from the same page. Starts empty — the real
// list gets built at the site. An item's location only changes
// through a logged move (see moveLog), never a silent edit.
export const locationItems = sqliteTable("location_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  name: text("name").notNull(),
  location: text("location").notNull(),
  note: text("note").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
// Every move, logged: what moved, from where, to where, who, when.
// The manager watches this — nothing relocates quietly.
export const moveLog = sqliteTable("move_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  itemId: integer("item_id")
    .notNull()
    .references(() => locationItems.id),
  // Snapshot of the item's name, so the history reads right even if
  // the directory entry is later renamed.
  itemName: text("item_name").notNull(),
  fromLocation: text("from_location").notNull(),
  toLocation: text("to_location").notNull(),
  movedBy: text("moved_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// SOP documents, visual standards, and onboarding guides for the
// site. Structure only — the documents themselves get written and
// added later, so this starts empty. A "standard" doc is mostly
// its photos (how a setup should look); an "sop" doc is mostly its
// steps; an "onboarding" doc is a new hire's path at this site.
export const sopDocs = sqliteTable("sop_docs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  kind: text("kind", { enum: ["sop", "standard", "onboarding"] })
    .notNull()
    .default("sop"),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  createdBy: text("created_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const sopPhotos = sqliteTable("sop_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  docId: integer("doc_id")
    .notNull()
    .references(() => sopDocs.id),
  blobKey: text("blob_key").notNull(),
  caption: text("caption").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Uploaded PDF files for The Playbook (Michael, 2026-11-14):
// the SOPs, visual standards, and onboarding documents that
// already exist as finished PDFs. The bytes live in blob
// storage; this row is the catalog entry staff read from —
// they open the PDF in the app or download it to their phone.
export const playbookFiles = sqliteTable("playbook_files", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  kind: text("kind", { enum: ["sop", "standard", "onboarding"] })
    .notNull()
    .default("sop"),
  title: text("title").notNull(),
  fileName: text("file_name").notNull().default(""),
  blobKey: text("blob_key").notNull(),
  mimeType: text("mime_type").notNull().default("application/pdf"),
  sizeBytes: integer("size_bytes").notNull().default(0),
  uploadedBy: text("uploaded_by").notNull().default(""),
  body: text("body").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Onboarding acknowledgements in The Playbook (Michael,
// 2026-11-14): an onboarding staff member's completion stamp
// on onboarding material. For a written onboarding document
// the stamp is their Acknowledge tap; for an uploaded
// onboarding file the download itself is the stamp — tapping
// the file downloads it and records that they downloaded it
// and completed the action. Stamped with the person's
// sign-in identity and the time, like the app's other
// acknowledgements; one stamp per person per item.
export const playbookAcknowledgements = sqliteTable(
  "playbook_acknowledgements",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    targetKind: text("target_kind", { enum: ["doc", "file"] })
      .notNull()
      .default("doc"),
    targetId: integer("target_id").notNull(),
    employeeId: integer("employee_id").references(() => employees.id),
    employeeName: text("employee_name").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// "Need additional training" flags on onboarding categories
// (Michael, 2026-11-14): a new hire taps the button on an
// onboarding document or file in The Playbook and the category
// is flagged for pairing. Samantha sees the flag on the Admin
// New Hires step, picks someone from the team, and adds it as
// a task for that team member to train the hire on the
// category — pairing stamps the trainer here and the flag
// flips to "paired".
export const onboardingTrainingRequests = sqliteTable(
  "onboarding_training_requests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    targetKind: text("target_kind", { enum: ["doc", "file"] })
      .notNull()
      .default("doc"),
    targetId: integer("target_id").notNull(),
    employeeId: integer("employee_id").references(() => employees.id),
    employeeName: text("employee_name").notNull().default(""),
    status: text("status", { enum: ["open", "paired"] })
      .notNull()
      .default("open"),
    trainerEmployeeId: integer("trainer_employee_id").references(
      () => employees.id,
    ),
    trainerName: text("trainer_name").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    pairedAt: integer("paired_at", { mode: "timestamp_ms" }),
  },
);

// Onboarding mentors (Michael, 2026-11-15): a manager pairs one
// experienced employee as the mentor for one new hire. One live
// assignment per mentee per gym — assigning again replaces the
// mentor. The mentee's My Onboarding shows the mentor's name and
// how long they've been at Elev8tion (from the mentor's roster
// createdAt), plus the shifts from the calendar where the two
// are scheduled together for shadowing. Names are snapshotted
// like the training pairings, so the card still reads right if
// a name is later corrected on the roster.
export const onboardingMentors = sqliteTable("onboarding_mentors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  menteeEmployeeId: integer("mentee_employee_id")
    .notNull()
    .references(() => employees.id),
  menteeName: text("mentee_name").notNull().default(""),
  mentorEmployeeId: integer("mentor_employee_id")
    .notNull()
    .references(() => employees.id),
  mentorName: text("mentor_name").notNull().default(""),
  assignedBy: text("assigned_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The week's schedule — the live source of truth that replaces the
// screenshot-to-WhatsApp workflow. Employee names are free text for
// now; the roster (and per-employee sign-in) lands later. Any edit
// after creation sets `changed`, so the team can see what moved.
export const shifts = sqliteTable("shifts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeName: text("employee_name").notNull(),
  // The roster row this shift belongs to, when the employee is on
  // the roster; null for one-off names (e.g. a visiting cover typed
  // by hand). employeeName stays as the display snapshot.
  employeeId: integer("employee_id").references(() => employees.id),
  // When this shift is covering a called-out shift, the shift it
  // covers. A called-out shift with no scheduled cover pointing at
  // it is an open shift that still needs someone.
  coversShiftId: integer("covers_shift_id"),
  // Business date "YYYY-MM-DD" and 24h "HH:MM" times, gym-local.
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  // Legacy per-bar color slot (Michael, 2026-11-14): bars no
  // longer carry their own color — a bar takes the person's
  // color from their roster entry, the single setting. The
  // column stays for old rows; updateShift clears it on every
  // save and nothing reads it anymore.
  color: text("color").notNull().default(""),
  note: text("note").notNull().default(""),
  // 1 = a visiting employee from another site covering this shift.
  isCover: integer("is_cover").notNull().default(0),
  // Who they're covering for / which site they're from.
  coverNote: text("cover_note").notNull().default(""),
  status: text("status", {
    enum: ["scheduled", "called_out", "cancelled"],
  })
    .notNull()
    .default("scheduled"),
  // 1 once the shift has been edited after it was first posted.
  changed: integer("changed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per planned week (keyed by its Monday, "YYYY-MM-DD"):
// whether the week is still a draft the manager is working on or
// posted for the team, and who posted it when. A week with no row
// is a draft. Any shift change to a posted week flips it back to
// draft, so nobody acts on a half-finished week unknowingly.
export const scheduleWeeks = sqliteTable("schedule_weeks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  weekStart: text("week_start").notNull(),
  status: text("status", { enum: ["draft", "posted"] })
    .notNull()
    .default("draft"),
  postedBy: text("posted_by").notNull().default(""),
  postedAt: integer("posted_at", { mode: "timestamp_ms" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A time off request from an employee to the manager (Sammie).
// The employee picks themselves from the roster (name-based while
// sign-in is deferred; the roster row is the identity, and the
// Google account on that row takes over when SSO lands). The
// employeeName is a display snapshot, like shifts. A request starts
// pending; the manager approves or denies it, which stamps who
// decided and when. Approved requests surface on the roster card,
// in the planner (so nobody gets scheduled over approved time off),
// and on the employee's own My schedule view.
export const timeOffRequests = sqliteTable("time_off_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The roster row this request belongs to; null only if the person
  // was typed by hand and never matched the roster.
  employeeId: integer("employee_id").references(() => employees.id),
  employeeName: text("employee_name").notNull(),
  // Inclusive date range, "YYYY-MM-DD" gym-local. A single day off
  // has startDate === endDate.
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  note: text("note").notNull().default(""),
  status: text("status", { enum: ["pending", "approved", "denied"] })
    .notNull()
    .default("pending"),
  // Samantha's seen stamp (Michael, 2026-11-14): she acknowledges
  // she has seen this particular request — that acknowledgement is
  // what switches the request's Command board light off, and the
  // employee who sent it sees the stamp on their My schedule, so
  // they know she saw it. The decision stays separate below.
  seenBy: text("seen_by").notNull().default(""),
  seenAt: integer("seen_at", { mode: "timestamp_ms" }),
  decidedBy: text("decided_by").notNull().default(""),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A note pinned to one day at the site — "Delivery coming Tuesday",
// "School group visit Friday". One note per gym per day; setting an
// empty note clears it.
export const scheduleDayNotes = sqliteTable("schedule_day_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // Business date "YYYY-MM-DD", gym-local.
  date: text("date").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Sales & promotions board. The manager writes each promotion once,
// including its official guidelines — the one set of rules for that
// sale — and staff acknowledge they've read them (name-based during
// testing; ties into the roster/SSO later). Starts empty: the example
// deals discussed are NOT promotions until the manager enters them.
export const promotions = sqliteTable("promotions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  title: text("title").notNull(),
  // What the deal is, in one line.
  deal: text("deal").notNull().default(""),
  // What it applies to.
  appliesTo: text("applies_to").notNull().default(""),
  // Who the promotion is available to — picked with radio buttons
  // on the Post / Edit form: Everyone, Members, Non-members,
  // Trainers, Employees, Corporate accounts, or Other. When the
  // pick is Other, audienceCustom carries what the manager typed.
  audience: text("audience", {
    enum: [
      "Everyone",
      "Members",
      "Non-members",
      "Trainers",
      "Employees",
      "Corporate accounts",
      "Other",
    ],
  })
    .notNull()
    .default("Everyone"),
  audienceCustom: text("audience_custom").notNull().default(""),
  // The short line staff can say when offering it.
  staffLine: text("staff_line").notNull().default(""),
  // The official guidelines: exact rules, exclusions, how it works
  // at the register. Shown in full wherever the promotion shows.
  guidelines: text("guidelines").notNull().default(""),
  // Run window, "YYYY-MM-DD"; endDate null = runs until ended by hand.
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  // Set when the manager ends it early; otherwise it ends by endDate.
  endedAt: integer("ended_at", { mode: "timestamp_ms" }),
  createdBy: text("created_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per staff member who marked "I've read the guidelines" on
// a promotion. The manager's accountability list.
export const promotionAcks = sqliteTable("promotion_acks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  promotionId: integer("promotion_id")
    .notNull()
    .references(() => promotions.id),
  staffName: text("staff_name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A quick announcement for one day, posted from the Command
// board's Today card — a last-minute urgent task the team needs to
// see. Distinct from the gym's standing site notice: this one is
// day-specific. Delivery is computed at post time from that day's
// posted schedule (see announcementDeliveries) and is in-app only
// during the testing phase; the delivery rows are shaped so real
// push can plug in when sign-in/push go live.
export const announcements = sqliteTable("announcements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The day the announcement is for, "YYYY-MM-DD" gym-local.
  date: text("date").notNull(),
  // The banner window: while gym-local today falls inside
  // startDate..endDate (inclusive), the announcement also shows
  // as a soft-red banner at the very top of the page, above the
  // header and every view, stamped with the date and time it
  // was posted. Set at post time; rows from before the window
  // existed carry their `date` in both fields.
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  text: text("text").notNull(),
  postedBy: text("posted_by").notNull().default(""),
  // Cancellation (Michael, 2026-11-14): the manager can cancel a
  // posted announcement from its card on the Today card. The
  // stamp takes it off the top banner and out of the team's
  // alerts at once; the row itself stays as the record, and the
  // manager's card shows who cancelled it and when.
  cancelledAt: integer("cancelled_at", { mode: "timestamp_ms" }),
  cancelledBy: text("cancelled_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// An update posted to an announcement after the fact (Michael,
// 2026-11-14) — a follow-up note on the announcement's own card
// ("Update: the cold plunge is done"), kept with the
// announcement instead of replacing its original text, so the
// record shows what was said first and what changed.
export const announcementUpdates = sqliteTable("announcement_updates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  announcementId: integer("announcement_id")
    .notNull()
    .references(() => announcements.id),
  text: text("text").notNull(),
  postedBy: text("posted_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per roster member an announcement was targeted at.
// kind "immediate" = they were on shift when it posted, so it
// alerts them right away; kind "held" = it waits and surfaces at
// the start of their next scheduled shift (nextShiftDate /
// nextShiftStart name that shift; null = no upcoming shift is
// posted for them, so it surfaces the next time they are
// scheduled). seenAt stamps when the person dismissed the alert
// in the app ("Got it"). acknowledgedAt stamps when the person
// tapped Acknowledge on the top strip — their recorded word
// that they read this announcement (stamped under their roster
// identity, the same identity every stamp in the app uses).
export const announcementDeliveries = sqliteTable(
  "announcement_deliveries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    announcementId: integer("announcement_id")
      .notNull()
      .references(() => announcements.id),
    employeeId: integer("employee_id").references(() => employees.id),
    // Name snapshot, like shifts — the roster row is the identity.
    employeeName: text("employee_name").notNull(),
    kind: text("kind", { enum: ["immediate", "held"] })
      .notNull()
      .default("held"),
    nextShiftDate: text("next_shift_date"),
    nextShiftStart: text("next_shift_start"),
    seenAt: integer("seen_at", { mode: "timestamp_ms" }),
    acknowledgedAt: integer("acknowledged_at", { mode: "timestamp_ms" }),
    // When this person dismissed the top strip for this
    // announcement (Michael, 2026-11-14): only possible after
    // acknowledging, hides the strip for them alone, and never
    // touches acknowledgedAt — Samantha's reach view still
    // shows their acknowledgement and its time.
    dismissedAt: integer("dismissed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// A special event at the gym (Michael, 2026-11-14) — a
// Halloween run, a member challenge, anything with a flyer and
// sign-ups. Samantha adds events to a calendar the whole team
// can view (the Events page), and an event landing today also
// shows on the Command board's Today card so she sees it at a
// glance. Cancelling stamps the row instead of deleting it, so
// the calendar keeps the record.
export const gymEvents = sqliteTable("gym_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  title: text("title").notNull(),
  // The day of the event, "YYYY-MM-DD" gym-local.
  date: text("date").notNull(),
  // Optional "HH:MM" start/end, in the gym's time.
  startTime: text("start_time").notNull().default(""),
  endTime: text("end_time").notNull().default(""),
  // Details — where it happens, how sign-ups work, anything
  // from the flyer the team needs to know.
  note: text("note").notNull().default(""),
  createdBy: text("created_by").notNull().default(""),
  cancelledAt: integer("cancelled_at", { mode: "timestamp_ms" }),
  cancelledBy: text("cancelled_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The daily goal — one per gym per day, posted from the Command
// board's Quick Announcement area ("Reach 4 Google reviews",
// "Give away 3 trials"). It rides as a gold banner at the top of
// the board and the Daily Task for that date only. Posting again
// the same day replaces the text/target in place (stamped with
// who changed it); the day's tally lives in dailyGoalEvents, so
// the final count vs target stays on the date's record for the
// closer's submission and the manager's morning review.
export const dailyGoals = sqliteTable("daily_goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // Business date "YYYY-MM-DD", gym-local. Unique per gym (see
  // the daily_goals_gym_date index in migration 0022).
  date: text("date").notNull(),
  // What the goal is, in the manager's words — "Reach Google
  // reviews". The number lives in `target`.
  text: text("text").notNull(),
  target: integer("target").notNull(),
  // The Sammie's line riding under this goal on the gold
  // banner: either the next line in the pool's rotation
  // (linePicked = 0) or a line the poster picked from the pool
  // / wrote themselves (linePicked = 1, and it stays even when
  // the goal is reached). "" = no line (pool empty).
  lineText: text("line_text").notNull().default(""),
  linePicked: integer("line_picked").notNull().default(0),
  createdBy: text("created_by").notNull().default(""),
  updatedBy: text("updated_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One tally tap on a daily goal: +1 as it happens, -1 to undo a
// mistaken tap. The day's count is the sum of its events; each
// row carries who tapped and when, like every other stamp in
// the app.
export const dailyGoalEvents = sqliteTable("daily_goal_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  goalId: integer("goal_id")
    .notNull()
    .references(() => dailyGoals.id),
  delta: integer("delta").notNull(),
  byName: text("by_name").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Sammie's lines: the pool of her own lines (from her public
// Instagram captions and bio, Michael's harvest 2026-11-13) that
// ride under the daily goal on the gold banner. The banner
// rotates through the pool day by day; Samantha and Michael
// edit the pool itself (add / remove), and the seeded nine are
// just the starting set — they live here as ordinary rows.
export const goalLines = sqliteTable("goal_lines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  text: text("text").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A restock request: something someone on shift found running low.
// It lives on its own team-visible page with a five-stage lifecycle
// — submitted → received → ordered → delivered → put away.
// Samantha (or Michael) marks it received (she has the request)
// and ordered (she placed the order, with the expected arrival
// date she gives stored alongside), each stage stamping who set it
// and when. Delivered belongs to whoever physically receives the
// package at the store: they confirm the item and quantity against
// the request and submit it as delivered, stamping them and the
// confirmed quantity — that notifies the whole team in-app
// (Samantha's Command board carries it until she marks it seen,
// deliverySeenBy/At) and puts a put-away task on the team Tasks
// page. Whoever puts the delivery away enters the location they
// put it in and finalizes from that task; the put-away stamp
// (putAwayBy/At/Location) is what closes the request. `status`
// stays as the legacy open/restocked mirror of the stage (anything
// not yet put away is "open"; put away = "restocked", with
// resolvedAt/resolvedBy mirroring the put-away stamp) so the
// Command board tile and the Admin Restock Radar keep reading the
// same records exactly as before. The stamp columns keep their
// original names: acknowledged_* stamps the received stage,
// ordered_* stamps ordered, delivered_* stamps delivered. The
// vendorScheduled_* columns survive from the retired vendor
// lifecycle and are no longer written.
export const restockAlerts = sqliteTable("restock_alerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  item: text("item").notNull(),
  note: text("note").notNull().default(""),
  // How many are on hand right now, and how many are needed to
  // restock — filled in by whoever flags it so the manager can act
  // on the counts without asking. Null = not counted.
  quantityOnHand: integer("quantity_on_hand"),
  quantityNeeded: integer("quantity_needed"),
  flaggedBy: text("flagged_by").notNull().default(""),
  status: text("status", { enum: ["open", "restocked"] })
    .notNull()
    .default("open"),
  // The lifecycle stage on the Restock request page. "submitted"
  // is the flag itself (flaggedBy + createdAt are its stamp).
  stage: text("stage", {
    enum: ["submitted", "received", "ordered", "delivered", "put_away"],
  })
    .notNull()
    .default("submitted"),
  acknowledgedBy: text("acknowledged_by").notNull().default(""),
  acknowledgedAt: integer("acknowledged_at", { mode: "timestamp_ms" }),
  orderedBy: text("ordered_by").notNull().default(""),
  orderedAt: integer("ordered_at", { mode: "timestamp_ms" }),
  // When the shipment is expected at the store — the date Samantha
  // gives when she marks the request ordered (YYYY-MM-DD), shown
  // on the request so the team knows when to watch for the package.
  expectedArrival: text("expected_arrival"),
  // Samantha's other answer to the same question (Michael,
  // 2026-11-14): marking ordered asks her for the estimated time
  // of delivery or Unknown — 1 when she picked Unknown, so the
  // request reads "Delivery time unknown" instead of silently
  // carrying no date. Mutually exclusive with expectedArrival:
  // picking a date clears it, picking Unknown clears the date.
  expectedArrivalUnknown: integer("expected_arrival_unknown")
    .notNull()
    .default(0),
  // The order's paper trail (Michael, 2026-11-15): once Samantha
  // has placed the order she pastes the order number and/or the
  // tracking number from the store into the request on the
  // Restock Radar, with the store's tracking link when she has
  // one. The numbers ride the request's progress bar under the
  // Ordered step, visible to the whole team — anyone wondering
  // where a shipment is reads them there and taps the tracking
  // link to check with the carrier/store. trackingBy/At stamp
  // who pasted them and when; all three value columns clear
  // together when she removes them.
  orderNumber: text("order_number"),
  trackingNumber: text("tracking_number"),
  trackingUrl: text("tracking_url"),
  trackingBy: text("tracking_by").notNull().default(""),
  trackingAt: integer("tracking_at", { mode: "timestamp_ms" }),
  vendorScheduledBy: text("vendor_scheduled_by").notNull().default(""),
  vendorScheduledAt: integer("vendor_scheduled_at", {
    mode: "timestamp_ms",
  }),
  deliveredBy: text("delivered_by").notNull().default(""),
  deliveredAt: integer("delivered_at", { mode: "timestamp_ms" }),
  // Legacy: the unit quantity a receiver once entered in the
  // delivery confirmation. Michael corrected this 2026-11-14 —
  // at receiving they count packages, not units, so the delivery
  // confirmation no longer takes a unit count and this is no
  // longer written; the unit count happens at put-away
  // (putAwayQuantity, compared against the quantity ordered).
  // Kept so deliveries recorded before the correction still
  // read as they were signed.
  deliveredQuantity: integer("delivered_quantity"),
  // How many packages arrived, entered in the delivery
  // confirmation (Michael, 2026-11-14) — the count the receiver
  // actually makes at the door, part of the delivery record they
  // sign for. Worded "packages" everywhere in the UI (it isn't
  // always boxes); the column name predates that wording. Null
  // when no package count was entered.
  deliveredBoxes: integer("delivered_boxes"),
  // What the packages were, picked from a big dropdown in the
  // same confirmation (Michael, 2026-11-14): box, bag, carton,
  // plastic pouch, or something else. Saved with the count.
  deliveredPackageType: text("delivered_package_type", {
    enum: ["box", "bag", "carton", "plastic_pouch", "other"],
  }),
  // The outside contents check from the delivery confirmation
  // (Michael, 2026-11-14): after counting the boxes, the receiver
  // verifies the contents from the OUTSIDE of the package — the
  // brand or label showing on the box, when present — without
  // opening it or counting units. 1 = verified from the outside,
  // 0 = nothing on the outside to check against, null = not
  // recorded (deliveries from before the check existed).
  contentsVerifiedOutside: integer("contents_verified_outside"),
  // Samantha's delivery notification: stamped when she marks the
  // delivery seen from her board or the Restock request page.
  deliverySeenBy: text("delivery_seen_by").notNull().default(""),
  deliverySeenAt: integer("delivery_seen_at", { mode: "timestamp_ms" }),
  // The delivery undo: when a delivery receipt is undone (marked
  // delivered by mistake), the request returns to ordered, the
  // delivered_* and delivery_seen_* stamps clear, and this stamp
  // keeps the record of who undid it and when. It is history —
  // a later re-delivery does not erase it.
  deliveryUndoneBy: text("delivery_undone_by").notNull().default(""),
  deliveryUndoneAt: integer("delivery_undone_at", {
    mode: "timestamp_ms",
  }),
  // The pick-up: on the Tasks page, whoever takes the delivery
  // in hand taps "Picked" to start its put-away — who tapped
  // it and when (Michael, 2026-11-14). The put-away step
  // (location + quantity confirmed) follows from that tap.
  // Clears with the delivery stamps when a receipt is undone,
  // since the pick-up belonged to that receipt.
  pickedBy: text("picked_by").notNull().default(""),
  pickedAt: integer("picked_at", { mode: "timestamp_ms" }),
  // The put-away: who took the delivery from the door to its
  // place, when, and the location they entered on the Tasks page.
  // This stamp closes the request.
  putAwayBy: text("put_away_by").notNull().default(""),
  putAwayAt: integer("put_away_at", { mode: "timestamp_ms" }),
  putAwayLocation: text("put_away_location").notNull().default(""),
  // The quantity the person putting the delivery away counted
  // and confirmed as they shelved it, submitted with the
  // location at finalize (Michael, 2026-11-14). This is the
  // journey's only unit count — receivers count packages at
  // the door, not units. It is compared against the quantity
  // ordered on the request (quantityNeeded; deliveries recorded
  // before that correction use their deliveredQuantity): a
  // difference is a variance, surfaced to Samantha on her
  // Admin side only. Null when the request was put away before
  // put-away counts existed.
  putAwayQuantity: integer("put_away_quantity"),
  // Put-away waiting assignment + pass-off (Michael, 2026-11-15):
  // once a delivered item has waited 24 hours to be picked, it is
  // assigned to the next shift — who that is (roster link + name
  // snapshot), which shift (date + start/end, gym-local), and
  // when the assignment was made. A pass-off to the next incoming
  // shift rewrites these fields to that next shift and stamps
  // the last pass (by / reason / at) here as well; the full
  // history lives in putaway_pass_offs. Empty = not assigned yet.
  assignedToName: text("assigned_to_name").notNull().default(""),
  assignedToEmployeeId: integer("assigned_to_employee_id").references(
    () => employees.id,
  ),
  assignedShiftDate: text("assigned_shift_date"),
  assignedShiftStart: text("assigned_shift_start"),
  assignedShiftEnd: text("assigned_shift_end"),
  assignedAt: integer("assigned_at", { mode: "timestamp_ms" }),
  // End-of-business escalation (Michael, 2026-11-15): stamped
  // when the put-away was still not done at the gym's close (or
  // when the shift holding it ended) and it rolled to the next
  // shift. While it is set and the item is still open, the
  // put-away alert rides at the top of the page as an
  // announcement until the item is put away.
  escalatedAt: integer("escalated_at", { mode: "timestamp_ms" }),
  lastPassReason: text("last_pass_reason").notNull().default(""),
  lastPassBy: text("last_pass_by").notNull().default(""),
  lastPassAt: integer("last_pass_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  resolvedBy: text("resolved_by").notNull().default(""),
});

// The manager's store links (Michael, 2026-11-15): the stores
// Samantha visits to buy what the gym needs, kept as small
// quick-access cards on the Restock Radar so she taps straight
// through to a store instead of digging through bookmarks.
// Hers to add and remove; the whole team can see and use them.
// Nothing but the name she gives the store and the address she
// pastes — no catalog, no prices, no sync with any store.
export const restockStoreLinks = sqliteTable("restock_store_links", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  name: text("name").notNull(),
  url: text("url").notNull(),
  addedBy: text("added_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A surprise delivery (Michael, 2026-11-14): a package that
// arrives at the front desk with NO restock request behind
// it — no request, no progress bar, no lifecycle stages. It
// is logged on the Tasks page through the same receiving
// shape as a requested delivery (how many packages arrived
// and what they came in, the contents check from the outside
// of the package) plus what only a surprise needs: the
// carrier, the tracking number, the receiver's word that the
// address on the package is this gym's, and — only when the
// outside markings make it easy to tell — what it may be.
// Once received it is a put-away on Tasks like any other
// delivery: the Picked stamp starts it, and the location +
// number of units at finalize close it. It never enters the
// restock request flow, so it lives in its own table.
export const surpriseDeliveries = sqliteTable("surprise_deliveries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  carrier: text("carrier").notNull().default(""),
  trackingNumber: text("tracking_number").notNull().default(""),
  // The receiver checked the address on the package against
  // the gym: 1 = verified as this gym's address. Receiving
  // requires it — a package for somewhere else is not this
  // gym's put-away.
  addressVerified: integer("address_verified").notNull().default(0),
  // How many packages arrived, and what they came in — the
  // same pair the requested-delivery confirmation records.
  packages: integer("packages"),
  packageType: text("package_type", {
    enum: ["box", "bag", "carton", "plastic_pouch", "other"],
  }),
  // The outside contents check, same encoding as the
  // requested deliveries: 1 = verified from the outside,
  // 0 = nothing on the outside to check, null = not recorded.
  contentsVerifiedOutside: integer("contents_verified_outside"),
  // What it may be, in the receiver's words from the outside
  // markings — recorded only when the outside made it easy
  // to tell; blank when it didn't.
  maybeItem: text("maybe_item").notNull().default(""),
  // Who received it at the desk, and when — the stamp that
  // stands in for the request flow's "signed for by".
  receivedBy: text("received_by").notNull().default(""),
  receivedAt: integer("received_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  // The put-away stamps, mirroring the restock ones: the
  // Picked tap that starts it, then the finalize.
  pickedBy: text("picked_by").notNull().default(""),
  pickedAt: integer("picked_at", { mode: "timestamp_ms" }),
  putAwayBy: text("put_away_by").notNull().default(""),
  putAwayAt: integer("put_away_at", { mode: "timestamp_ms" }),
  putAwayLocation: text("put_away_location").notNull().default(""),
  putAwayQuantity: integer("put_away_quantity"),
  // Put-away waiting assignment + pass-off, mirroring the
  // restock fields above: assigned to the next shift once the
  // surprise has waited 24 hours to be picked, rewritten on
  // each pass-off, with the last pass stamped here.
  assignedToName: text("assigned_to_name").notNull().default(""),
  assignedToEmployeeId: integer("assigned_to_employee_id").references(
    () => employees.id,
  ),
  assignedShiftDate: text("assigned_shift_date"),
  assignedShiftStart: text("assigned_shift_start"),
  assignedShiftEnd: text("assigned_shift_end"),
  assignedAt: integer("assigned_at", { mode: "timestamp_ms" }),
  // End-of-business escalation, mirroring the restock field.
  escalatedAt: integer("escalated_at", { mode: "timestamp_ms" }),
  lastPassReason: text("last_pass_reason").notNull().default(""),
  lastPassBy: text("last_pass_by").notNull().default(""),
  lastPassAt: integer("last_pass_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One put-away assignment notification for one person
// (Michael, 2026-11-15): when a put-away is assigned — on
// delivery, on a pass-off, or when it rolls to the next shift
// at end of business — a row is written for the assignee: the
// notification telling them to complete the put-away. Today
// the channel is in-app (the assignee's alert on the Tasks
// page); `push_sent_at` is the seam the real push fills when
// push switches on — the same rows go out as pushes then.
export const putawayNotifications = sqliteTable(
  "putaway_notifications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    alertId: integer("alert_id").references(() => restockAlerts.id),
    surpriseId: integer("surprise_id").references(
      () => surpriseDeliveries.id,
    ),
    item: text("item").notNull().default(""),
    employeeId: integer("employee_id").references(() => employees.id),
    recipientName: text("recipient_name").notNull(),
    // assigned = first assignment on delivery; passed = a
    // pass-off handed it to them; escalated = it rolled to
    // them at end of business / shift end.
    kind: text("kind", { enum: ["assigned", "passed", "escalated"] })
      .notNull()
      .default("assigned"),
    channel: text("channel").notNull().default("in_app"),
    pushSentAt: integer("push_sent_at", { mode: "timestamp_ms" }),
    seenAt: integer("seen_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// One put-away pass-off (Michael, 2026-11-15): when the person
// holding a put-away cannot get it done, they pass it to the
// next incoming shift with a reason. One row per pass — the
// item (a restock request or a surprise delivery, exactly one
// of alertId / surpriseId set, with the item name snapshotted),
// who passed it, their reason in their words, and who it went
// to (the next incoming shift's person and that shift's date
// and times, snapshotted so the record reads as it was even
// if the schedule later changes). The manager reads these in
// Flagged: the reasons themselves, and the count per person —
// three or more pass-offs from one person is the habit flag.
export const putawayPassOffs = sqliteTable("putaway_pass_offs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  alertId: integer("alert_id").references(() => restockAlerts.id),
  surpriseId: integer("surprise_id").references(
    () => surpriseDeliveries.id,
  ),
  item: text("item").notNull().default(""),
  passedBy: text("passed_by").notNull().default(""),
  passedByEmployeeId: integer("passed_by_employee_id").references(
    () => employees.id,
  ),
  reason: text("reason").notNull().default(""),
  assignedToName: text("assigned_to_name").notNull().default(""),
  assignedToEmployeeId: integer("assigned_to_employee_id").references(
    () => employees.id,
  ),
  assignedShiftDate: text("assigned_shift_date"),
  assignedShiftStart: text("assigned_shift_start"),
  assignedShiftEnd: text("assigned_shift_end"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One delivery notification for one person: when a restock request
// is marked delivered, a row is written for each of the three
// people who get the delivery notice — Samantha, Michael, and
// Oreste (Michael's call 2026-11-14) — resolved from the gym's
// active roster at delivery time, with the name snapshotted.
// Today the channel is in-app only (the delivered request and its
// Delivered list are what they see); `push_sent_at` is the seam
// real push plugs into when the sign-in/push layer switches on —
// the same rows go out as pushes then, nobody new gets added.
// Undoing the delivery withdraws its rows (withdrawn_at) instead
// of deleting them, so the record keeps what was sent.
export const restockDeliveryNotifications = sqliteTable(
  "restock_delivery_notifications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    alertId: integer("alert_id")
      .notNull()
      .references(() => restockAlerts.id),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    employeeId: integer("employee_id").references(() => employees.id),
    recipientName: text("recipient_name").notNull(),
    channel: text("channel").notNull().default("in_app"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    seenAt: integer("seen_at", { mode: "timestamp_ms" }),
    pushSentAt: integer("push_sent_at", { mode: "timestamp_ms" }),
    withdrawnAt: integer("withdrawn_at", { mode: "timestamp_ms" }),
  },
);

// One delivery notification for one person, for a surprise
// delivery: confirming a surprise writes one row per person
// who gets the delivery notice — the same people a requested
// delivery notifies (Samantha, Michael, and Oreste, resolved
// from the gym's active roster by first name, Michael's call
// 2026-11-14) — with the name snapshotted. Same shape and
// same seam as the restock rows: in-app today, the push goes
// to the same people when push switches on.
export const surpriseDeliveryNotifications = sqliteTable(
  "surprise_delivery_notifications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    surpriseId: integer("surprise_id")
      .notNull()
      .references(() => surpriseDeliveries.id),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    employeeId: integer("employee_id").references(() => employees.id),
    recipientName: text("recipient_name").notNull(),
    channel: text("channel").notNull().default("in_app"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    seenAt: integer("seen_at", { mode: "timestamp_ms" }),
    pushSentAt: integer("push_sent_at", { mode: "timestamp_ms" }),
  },
);

// Samantha's own tasks (Michael, 2026-11-14): jobs she adds
// on her task page, for the day or for the week — downtime
// and urgent matters the whole team can see. When she adds
// one she also chooses who it's for: a specific person, a
// group of people, or the whole team (`audience`; the people
// themselves are rows in manager_task_assignees). Whole-team
// tasks are open for whoever is available; person and group
// tasks read as "My task" to the people they're for. Whoever
// does a task marks it done, stamped with their name like
// every other stamp in the app. `task_date` is the day the
// task is for (scope "day") or the Monday of the week it is
// for (scope "week"). Done is a stamp, not a stage — the row
// keeps who finished it and when.
export const managerTasks = sqliteTable("manager_tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  title: text("title").notNull().default(""),
  note: text("note").notNull().default(""),
  scope: text("scope", { enum: ["day", "week"] })
    .notNull()
    .default("day"),
  audience: text("audience", { enum: ["person", "group", "team"] })
    .notNull()
    .default("team"),
  // The extras Samantha approved (2026-11-14): an optional
  // photo on the instruction note, a due-by (a day, plus an
  // optional time that day) so tasks don't drift, an urgent
  // flag, a free-text location/machine tag, and a repeat —
  // when a repeating task is marked done, the next
  // occurrence is created a day (daily) or a week (weekly)
  // out with the same people and settings.
  photoBlobKey: text("photo_blob_key"),
  dueDate: text("due_date").notNull().default(""),
  dueTime: text("due_time").notNull().default(""),
  urgent: integer("urgent").notNull().default(0),
  tag: text("tag").notNull().default(""),
  repeat: text("repeat", { enum: ["none", "daily", "weekly"] })
    .notNull()
    .default("none"),
  taskDate: text("task_date").notNull(),
  createdBy: text("created_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  doneBy: text("done_by").notNull().default(""),
  doneAt: integer("done_at", { mode: "timestamp_ms" }),
});

// Who one of Samantha's tasks is for, one row per person —
// the delivery-notification pattern: resolved from the gym's
// roster when she adds the task, with the name snapshotted.
// Whole-team tasks have no rows here; their audience column
// says "team" instead.
export const managerTaskAssignees = sqliteTable(
  "manager_task_assignees",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    taskId: integer("task_id")
      .notNull()
      .references(() => managerTasks.id),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    employeeId: integer("employee_id").references(() => employees.id),
    name: text("name").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// Machine registry access grants (Michael, 2026-11-14):
// registering machines is too much for one person, so
// Samantha can hand the job to anyone on the team — the
// delegation lands as one of her tasks for that person, and
// this row is their standing access to the registry page to
// add machines there. Revoking takes the access back; the
// task history stays.
export const registryAccessGrants = sqliteTable(
  "registry_access_grants",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    gymId: integer("gym_id")
      .notNull()
      .references(() => gyms.id),
    employeeId: integer("employee_id").references(() => employees.id),
    employeeName: text("employee_name").notNull().default(""),
    grantedBy: text("granted_by").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

// One person's start on one of Samantha's tasks (Michael,
// 2026-11-14): each assigned person taps Start on a task,
// and a partnered (group) task only counts as started once
// every partner has tapped. Person and team tasks take a
// start the same way — whoever picks the task up starts it.
// Completion is separate and identical for every task type:
// one Mark done, stamped with whoever finished it.
export const managerTaskStarts = sqliteTable("manager_task_starts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  taskId: integer("task_id")
    .notNull()
    .references(() => managerTasks.id),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id").references(() => employees.id),
  name: text("name").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One person's Command board layout: the order the board's
// cards show in for them, and the cards they dismissed from
// their board. Per roster member — Samantha's arrangement is
// hers, Michael's is his. Dismissing a card only hides it from
// that person's view; the card's data and alerts are untouched,
// and the card waits in their Add cards list to come back. No
// row = the standard board, every card in its default order.
export const boardLayouts = sqliteTable("board_layouts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employees.id),
  // JSON arrays of board card keys.
  orderJson: text("order_json").notNull().default("[]"),
  hiddenJson: text("hidden_json").notNull().default("[]"),
  // JSON object: card key → "compact" | "regular" | "wide" —
  // the widget size of every card on the board (Michael,
  // 2026-11-14: the whole board gets the Front desk widget
  // treatment). A tile's size sets its span and how much it
  // shows; Previous close and Today's size stages how many
  // of their sections show.
  sizesJson: text("sizes_json").notNull().default("{}"),
  // The person's Command board theme (Michael, 2026-11-15,
  // superseding the permanently-Calm rule of 2026-11-14):
  // "follow" — the board follows the site-wide Day / Night
  // theme — or "calm" — the pastel Calm board, kept as a
  // per-person opt-in. Null reads as "follow", the default
  // for anyone who has not chosen. A stored "calm" is a real
  // pick from when the choice existed and is honored; the
  // removed Chaos theme ("cockpit", and the first builds'
  // "standard") reads as "follow" — Chaos stays removed.
  theme: text("theme"),
  // The person's site-wide display settings (Michael,
  // 2026-11-14), saved on this same per-person row: the display
  // density — "descriptive" (the tidbits explaining what each
  // panel does) or "compact" (descriptions removed) — and the
  // site theme — "night" (the classic dark) or "day" (light).
  // Both apply across the whole app from the top-right switches.
  // Null reads as descriptive / night.
  displayMode: text("display_mode"),
  siteTheme: text("site_theme"),
  // The person's accent color (Michael, 2026-11-16): one of
  // the curated swatches — "red" (the Elev8tion brand red,
  // the default), "teal", "blue", "violet", "pink", "green".
  // It drives the app's --accent token for that person only:
  // primary buttons, selected states, link hover highlights,
  // rings, the action-confirmation flash. It never touches
  // the semantic status colors (green done, pastel amber
  // needs attention, blue in progress, red urgent). Null
  // reads as "red" — exactly the app as it has always been.
  accentColor: text("accent_color"),
  // Whether the person has dismissed the Front desk page's
  // how-to paragraph (Michael, 2026-11-15): the description
  // shows until they dismiss it; dismissed, the page keeps
  // only a small info icon that brings it back. Its own
  // per-person state, deliberately separate from the display
  // mode — dismissing works the same in Descriptive and
  // Compact, and the reveal icon is present in both. 0 / a
  // missing row reads as not dismissed.
  frontDeskHowtoDismissed: integer("front_desk_howto_dismissed")
    .notNull()
    .default(0),
  // Whether the person has dismissed the widget boards'
  // arranging tip (Michael, 2026-11-15): the tip — hold any
  // widget to move it, drag the corner to resize — shows at
  // the top of the Command board, the Front desk, and the
  // shared card-system pages until they dismiss it; dismissed,
  // only a small info icon remains that brings it back. Its
  // own per-person state on the same row, separate from the
  // display mode like the how-to flag above — it behaves the
  // same in Descriptive and Compact. 0 / a missing row reads
  // as not dismissed.
  arrangeTipDismissed: integer("arrange_tip_dismissed")
    .notNull()
    .default(0),
  // The person's own order for the site's menus (Michael,
  // 2026-11-15): a JSON object keyed by menu — "menu",
  // "myStuff", "admin", "issues" — each value a JSON array of
  // that menu's link keys in the order the person arranged
  // them. Every user arranges the links their own way and it
  // is remembered for them alone. An empty object / missing
  // menu reads as that menu's standard order.
  menuOrdersJson: text("menu_orders_json").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One person's Admin page layout, per Admin page: the order
// that page's cards show in for them, the cards they dismissed
// from that page, and each card's size (compact / regular /
// wide). The Admin counterpart to board_layouts — same personal
// rule: Samantha's arrangement is hers, Michael's is his.
// Dismissing a card only hides it from that person's view of
// that page; nothing is deleted, and the card waits in their
// Add cards list to come back. No row = the standard page,
// every card in its default order at its default size.
export const adminLayouts = sqliteTable("admin_layouts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employees.id),
  // The Admin page key (schedule, roster, site, …).
  page: text("page").notNull(),
  // JSON arrays of that page's card keys.
  orderJson: text("order_json").notNull().default("[]"),
  hiddenJson: text("hidden_json").notNull().default("[]"),
  // JSON object: card key → "compact" | "regular" | "wide".
  sizesJson: text("sizes_json").notNull().default("{}"),
  // The Inventory page's Restock Request form card, for the
  // row saved under page "inventory": 1 once the person has
  // finished the add-more loop and the card minimized into
  // its collapsed header for them (Michael, 2026-11-14) — the
  // page opens that way for them from then on, until they
  // expand it again, which saves 0 the same way. It rides on
  // the layout row so the preference persists per person
  // exactly like the saved layouts do.
  restockFormCollapsed: integer("restock_form_collapsed")
    .notNull()
    .default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The Front desk word game (Michael, 2026-11-14): one row
// per roster member who has joined in. The word is whatever
// word they want; tapping their widget counts a tap — taps
// for the day (tapsToday, meaningful only alongside
// tapsDate, the gym-local date those taps belong to) and a
// lifetime total that never resets. The board is
// team-visible: everyone's Front desk widget reads the
// whole gym's rows, so the table lives on its own rather
// than inside a per-person layout row.
export const frontDeskWords = sqliteTable("front_desk_words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employees.id),
  word: text("word").notNull().default(""),
  tapsToday: integer("taps_today").notNull().default(0),
  // The gym-local date (YYYY-MM-DD) tapsToday belongs to;
  // a read on any other date treats today's taps as zero.
  tapsDate: text("taps_date").notNull().default(""),
  lifetimeTaps: integer("lifetime_taps").notNull().default(0),
  // Taps in the current sitting (session): consecutive taps
  // less than 10 seconds apart — the same window the word
  // game itself uses to decide a sitting is still going.
  // The Coworkers' taps scoreboard reads this beside the
  // all-time count.
  sessionTaps: integer("session_taps").notNull().default(0),
  lastTapAt: integer("last_tap_at", { mode: "timestamp_ms" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const checklistItems = sqliteTable("checklist_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  label: text("label").notNull(),
  // Grouping shown on the walk, e.g. "Every day — the floor".
  section: text("section").notNull().default(""),
  // null = shows on every report; 0–6 (Sunday–Saturday) = only that
  // weekday's report (the weekly rotation).
  dayOfWeek: integer("day_of_week"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: integer("active").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // Business day being closed, "YYYY-MM-DD" in the gym's local calendar.
  date: text("date").notNull(),
  status: text("status", { enum: ["draft", "submitted"] })
    .notNull()
    .default("draft"),
  closerName: text("closer_name").notNull().default(""),
  closerInitials: text("closer_initials").notNull().default(""),
  // Till reconciliation, stored in cents; null = not counted yet.
  tillExpectedCents: integer("till_expected_cents"),
  tillCountedCents: integer("till_counted_cents"),
  // Membership movement for the day; null = not entered yet.
  membersJoined: integer("members_joined"),
  membersCancelled: integer("members_cancelled"),
  equipmentNote: text("equipment_note").notNull().default(""),
  incidentsNote: text("incidents_note").notNull().default(""),
  feedbackNote: text("feedback_note").notNull().default(""),
  handoffNote: text("handoff_note").notNull().default(""),
  // The Handoff Note, one per shift: the personalized message
  // that shift's employee leaves for the next shift, stamped
  // with their sign-in name and the time. The closer's note
  // rides the submitted close to Samantha. Visibility is
  // restricted in the client: the author, the employee on the
  // receiving shift, and Samantha/Michael only.
  morningNote: text("morning_note").notNull().default(""),
  morningNoteBy: text("morning_note_by").notNull().default(""),
  morningNoteAt: integer("morning_note_at", { mode: "timestamp_ms" }),
  middleNote: text("middle_note").notNull().default(""),
  middleNoteBy: text("middle_note_by").notNull().default(""),
  middleNoteAt: integer("middle_note_at", { mode: "timestamp_ms" }),
  closerNote: text("closer_note").notNull().default(""),
  closerNoteBy: text("closer_note_by").notNull().default(""),
  closerNoteAt: integer("closer_note_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" }),
  // The manager's morning review: who acknowledged this submitted
  // close on the Command board and when. Empty/null = not reviewed
  // yet. Cleared whenever the report is (re)submitted or reopened,
  // so a changed close always waits for a fresh review.
  acknowledgedBy: text("acknowledged_by").notNull().default(""),
  acknowledgedAt: integer("acknowledged_at", { mode: "timestamp_ms" }),
});

export const reportChecks = sqliteTable("report_checks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reportId: integer("report_id")
    .notNull()
    .references(() => reports.id),
  itemId: integer("item_id").references(() => checklistItems.id),
  // Snapshot of the checklist label when the report was started.
  label: text("label").notNull(),
  // Snapshot of the item's section ("" = ungrouped; mid-shift additions
  // use "Added during the shift").
  section: text("section").notNull().default(""),
  // Which shift owns this row of the day's task. The every-day floor
  // routine repeats per shift — the morning row and the middle row
  // are separate rows, checked off independently — the bathrooms
  // are cleaned three times a day, so morning, middle, and closer
  // each carry their own bathroom rows, and the rotation (plus the
  // numbers and the handoff) belongs to the closer. Reports filed before
  // the shift split default to "closer", which is how they were
  // worked. Still ONE report per gym per day underneath: the day
  // stays a draft across all three shifts until the closer submits.
  shift: text("shift", { enum: ["morning", "middle", "closer"] })
    .notNull()
    .default("closer"),
  sortOrder: integer("sort_order").notNull().default(0),
  state: text("state", { enum: ["pending", "done", "not_done"] })
    .notNull()
    .default("pending"),
  note: text("note").notNull().default(""),
  // Who checked this row off (or marked it not done) and when —
  // stamped from the staffer's identity: their roster name during
  // testing, their Google SSO account once sign-in is live (the
  // stored format doesn't change). Cleared when a row goes back to
  // pending. "" / null = not checked yet.
  checkedBy: text("checked_by").notNull().default(""),
  checkedAt: integer("checked_at", { mode: "timestamp_ms" }),
});

// An accountability report: a task was marked done, and the next
// shift came in and found it wasn't done — or wasn't done right.
// The report links to the exact check row and snapshots its context
// (task, shift, who marked it done and when) so the record keeps
// BOTH claims: the original "done" and its stamp are never edited
// or unchecked by filing a report. The manager reviews these in
// Admin and on her Command board, and marks them reviewed when
// she's handled it — the report itself stays in the record.
export const checkReports = sqliteTable("check_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The day report and the exact check row being reported.
  reportId: integer("report_id")
    .notNull()
    .references(() => reports.id),
  checkId: integer("check_id")
    .notNull()
    .references(() => reportChecks.id),
  // Snapshots from the check log at filing time.
  taskLabel: text("task_label").notNull(),
  taskDate: text("task_date").notNull(),
  taskShift: text("task_shift").notNull().default("closer"),
  markedDoneBy: text("marked_done_by").notNull().default(""),
  markedDoneAt: integer("marked_done_at", { mode: "timestamp_ms" }),
  // Who filed the report (same identity stamp) and what's wrong.
  reportedBy: text("reported_by").notNull().default(""),
  comment: text("comment").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  status: text("status", { enum: ["open", "reviewed"] })
    .notNull()
    .default("open"),
  resolvedBy: text("resolved_by").notNull().default(""),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Photos attached to a report as proof of the work. Bytes live in blob
// storage; only the key is kept here.
export const reportPhotos = sqliteTable("report_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reportId: integer("report_id")
    .notNull()
    .references(() => reports.id),
  blobKey: text("blob_key").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------- The Agent Doorway / Claude gateway (2026-11-14) ----------
//
// One personal key per person for the doorway Claude knocks on.
// The full key is shown ONCE at creation and never stored: only its
// SHA-256 hash and a short identifying prefix live here. The key maps
// to the person's roster entry, and its scope is the whole permission
// story: "read" can look but never change anything, "manager_write"
// (Samantha) can also make the manager changes, each one stamped with
// her name exactly like an in-app action. Revoking stamps the row —
// the key dies at once and nobody else's access is touched.
export const gatewayKeys = sqliteTable("gateway_keys", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The roster row this key belongs to; null only if the person was
  // never matched to the roster (personName still names them).
  employeeId: integer("employee_id").references(() => employees.id),
  // Name snapshot, like shifts — the roster row is the identity.
  personName: text("person_name").notNull().default(""),
  // What the key is for, in the issuer's words ("Samantha's Claude").
  label: text("label").notNull().default(""),
  scope: text("scope", { enum: ["read", "manager_write"] })
    .notNull()
    .default("read"),
  // The key's public half: the first segment of the key, safe to show
  // in lists so a key can be identified without revealing it.
  keyPrefix: text("key_prefix").notNull().default(""),
  // SHA-256 hex of the full key. The full key itself is never stored.
  keyHash: text("key_hash").notNull().default(""),
  createdBy: text("created_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastUsedAt: integer("last_used_at", { mode: "timestamp_ms" }),
  revokedAt: integer("revoked_at", { mode: "timestamp_ms" }),
  revokedBy: text("revoked_by").notNull().default(""),
});

// Every knock on the doorway, readable by Michael and Samantha: who
// (the key's person), what (the gateway action), a short detail, and
// whether it went through. Key management events (a key created or
// revoked in Admin) are logged here too, with keyId null and the
// acting manager named.
export const gatewayAuditLog = sqliteTable("gateway_audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  keyId: integer("key_id").references(() => gatewayKeys.id),
  personName: text("person_name").notNull().default(""),
  // The AI app the call came through, as the client declared
  // it ("Claude") — Michael, 2026-11-14: actions
  // done through an assistant show in the app as the person's
  // name "· via <client>". Empty = no client declared (an
  // in-app knock, or a client that didn't say) and the
  // attribution stays the plain name.
  client: text("client").notNull().default(""),
  action: text("action").notNull().default(""),
  detail: text("detail").notNull().default(""),
  success: integer("success").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------- Sign-in onboarding (2026-11-14) ----------
//
// One row per person per gym for the app's single onboarding
// flow — the same flow on the live gym and on the demo gym
// (Michael's direction: one app, one onboarding; the demo is a
// deployment of this same version, not a separate variant).
// The flow: (1) SSO sign-in — the person signs in and their
// sign-in resolves to their roster entry, stamped here;
// (2) the Claude question — do they want to use Claude with
// the app; (3) if yes, the simple Claude connect process,
// ending in a confirmed connection (the gateway itself
// re-authenticates their key server-side before this row may
// say "connected"). Declining Claude, confirming the
// connection, or choosing "finish later" stamps completedAt,
// and the app then lands the person on the Command center or
// the Front desk by their role. No row = onboarding not
// started. Reopening onboarding (from Settings) clears
// completedAt only — the sign-in and connection facts stay.
export const onboardingProgress = sqliteTable("onboarding_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employees.id),
  // When the Google sign-in step completed for this person.
  ssoSignedInAt: integer("sso_signed_in_at", { mode: "timestamp_ms" }),
  // The Claude question and where the connect stands:
  // not_asked (not answered yet), declined (said no — straight
  // to the role landing), in_progress (said yes, connecting),
  // connected (connection confirmed through the gateway).
  claudeStatus: text("claude_status", {
    enum: ["not_asked", "declined", "in_progress", "connected"],
  })
    .notNull()
    .default("not_asked"),
  // The gateway key the confirmed connection runs on.
  claudeKeyId: integer("claude_key_id").references(
    () => gatewayKeys.id,
  ),
  claudeConfirmedAt: integer("claude_confirmed_at", {
    mode: "timestamp_ms",
  }),
  // When onboarding finished and the app handed the person to
  // their role landing. Null = still in the flow.
  completedAt: integer("completed_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Google sign-in link requests (Michael, 2026-11-14).
//
// Sign-in is Google SSO: the person signs in with Google,
// the server verifies Google's ID token, and a verified
// account already attached to a roster entry (employees.
// google_sub) goes straight in as that person. A first-time
// Google account lands here instead: the sign-in itself
// creates this request, carrying the Google account's name
// and email. The person then picks their own name from the
// roster names not yet linked to a Google account
// (employee_id + picked_at) — a one-time linking step, never
// a choose/switch-account picker. The Access requests list
// shows approvers BOTH identities — the Google account and
// the picked roster name — so a mismatch is visible before
// anyone approves. Approval attaches the Google identity to
// that roster entry (google_sub + the Google-account field)
// and that attachment is the permanent link; denial keeps
// the account out. A request with no pick approved anyway
// adds the person to the roster under their Google name.
// One row per Google account per gym (unique index).
export const googleLinkRequests = sqliteTable("google_link_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The verified Google account: its stable account ID and
  // the name/email Google reported for it at sign-in.
  googleSub: text("google_sub").notNull().default(""),
  googleName: text("google_name").notNull().default(""),
  googleEmail: text("google_email").notNull().default(""),
  // The roster entry the person picked as themselves; null
  // until they pick (or when they say they are not on the
  // roster — approval then creates their entry).
  employeeId: integer("employee_id").references(() => employees.id),
  status: text("status", {
    enum: ["pending", "approved", "denied"],
  })
    .notNull()
    .default("pending"),
  // When the person submitted their roster-name pick.
  pickedAt: integer("picked_at", { mode: "timestamp_ms" }),
  decidedBy: text("decided_by").notNull().default(""),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Personal sticky notes (Michael, 2026-11-15): one roster
// member's own notes, living under My Stuff → My Notes. Each
// note is a sticky: the person's own words, a date stamp from
// created_at, and an urgency they pick (whenever / soon /
// urgent). Checking a note off stamps done_at; the note stays
// on their list, crossed off at the bottom, until they delete
// it. Notes are PRIVATE to the person who wrote them — the
// list actions only ever return the owner's own notes — with
// one stated exception the page itself names: management
// (Samantha and Michael) can open a member's notes when
// necessary, through a manager-gated read.
export const personalNotes = sqliteTable("personal_notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employees.id),
  text: text("text").notNull().default(""),
  urgency: text("urgency", {
    enum: ["whenever", "soon", "urgent"],
  })
    .notNull()
    .default("whenever"),
  // When the person checked the note off; null = still open.
  doneAt: integer("done_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// An event idea (Michael, 2026-11-15 — the Events pipeline he
// asked for and couldn't find): anyone on the team submits an
// idea from My Events, choosing who sees it — just Samantha
// (sam_only) or the whole team (team). Samantha works it
// through the pipeline — Under review → In progress →
// Approved / Not approved — from the same page (her review
// queue) or the gateway. Approving puts the event on the
// Events calendar (gym_event_id) with the submitter credited;
// the idea stays as the workspace: its estimated cost, its
// marketing uploads (event_idea_files), and its RSVPs
// (event_rsvps) all live against it.
export const eventIdeas = sqliteTable("event_ideas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  title: text("title").notNull(),
  // The idea in the submitter's words — what it is, who it's
  // for, how it would run.
  description: text("description").notNull().default(""),
  // The day they'd like, "YYYY-MM-DD" gym-local; "" = no day
  // in mind yet (Samantha sets the day when she approves).
  proposedDate: text("proposed_date").notNull().default(""),
  proposedStartTime: text("proposed_start_time").notNull().default(""),
  // Estimated cost in cents; null = not estimated yet. The
  // workspace edits it as plans firm up.
  costCents: integer("cost_cents"),
  // Who the event is for, picked on the submit form (the
  // Offers audience pattern): everyone at the gym, members
  // only, new members only, or the submitter's own words in
  // audienceCustom when the pick is "other".
  audience: text("audience", {
    enum: ["everyone", "members_only", "new_members_only", "other"],
  })
    .notNull()
    .default("everyone"),
  audienceCustom: text("audience_custom").notNull().default(""),
  // How much of the team is already in on helping run it.
  teamInterest: text("team_interest", {
    enum: ["just_me", "a_few_of_us", "whole_team", "not_sure"],
  })
    .notNull()
    .default("not_sure"),
  visibility: text("visibility", { enum: ["sam_only", "team"] })
    .notNull()
    .default("team"),
  // "draft" (Michael, 2026-11-15): an idea still taking shape,
  // saved from the submit form before it's sent. A draft is
  // private to its author — it never enters the review queue
  // and nobody else sees it — until the author sends it, when
  // it becomes "under_review" like any fresh submission.
  status: text("status", {
    enum: [
      "draft",
      "under_review",
      "in_progress",
      "approved",
      "not_approved",
    ],
  })
    .notNull()
    .default("under_review"),
  submittedByEmployeeId: integer("submitted_by_employee_id").references(
    () => employees.id,
  ),
  submittedByName: text("submitted_by_name").notNull().default(""),
  decidedBy: text("decided_by").notNull().default(""),
  decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
  // Samantha's note back to the submitter on a decision.
  decisionNote: text("decision_note").notNull().default(""),
  // The calendar event this idea became when approved.
  gymEventId: integer("gym_event_id").references(() => gymEvents.id),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A marketing file for an event idea — a flyer draft, a photo,
// a PDF. Bytes live in blob storage; only the key is kept here.
export const eventIdeaFiles = sqliteTable("event_idea_files", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ideaId: integer("idea_id")
    .notNull()
    .references(() => eventIdeas.id),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  fileName: text("file_name").notNull().default(""),
  blobKey: text("blob_key").notNull(),
  mimeType: text("mime_type").notNull().default(""),
  sizeBytes: integer("size_bytes").notNull().default(0),
  uploadedBy: text("uploaded_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// ---------- Offline mode (Michael, 2026-11-15) ----------
//
// When every other system is down, the gym still has to run:
// members still check in and the front desk still sells drinks
// and food. Offline mode is armed from the dim button at the
// bottom of the app (five taps to arm, a sixth to enter) and
// keeps exactly two records, both written the moment they
// happen so nothing lives only in someone's memory:
//
// - offline_checkins: one row per member check-in — who (the
//   identifier exactly as it was captured: a scanned QR code
//   or barcode, or a phone number typed in), how it was
//   captured, an optional member name when staff entered one,
//   and which staff member logged it.
// - offline_sales: one row per offline POS sale — the member
//   it belongs to (same identifier capture), the items as a
//   JSON list (each with its SKU or description, its price in
//   cents, and whether it came from a UPC scan or a manual
//   entry), the subtotal, the 7% tax, and the total the member
//   confirmed on the focus screen. Every sale is logged
//   "unpaid" — awaiting processing for when systems come back
//   online; nothing here charges anyone.
//
// Member identifiers are stored exactly as captured: the gym's
// membership system is the down system, so there is no member
// directory in this app to match against, and the record must
// read as what was actually scanned or typed at the desk.
export const offlineCheckins = sqliteTable("offline_checkins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  // The member identifier exactly as captured — the QR code /
  // barcode value, or the phone number typed at the desk.
  memberIdentifier: text("member_identifier").notNull(),
  // How the identifier was captured.
  method: text("method", { enum: ["qr", "barcode", "phone"] })
    .notNull()
    .default("phone"),
  // The member's name when staff entered one alongside the
  // identifier; "" when they didn't.
  memberName: text("member_name").notNull().default(""),
  // Whether the crew member deliberately skipped the name
  // at check-in (Michael, 2026-11-15): a name is asked for
  // on every check-in, but when the line is moving the crew
  // can skip it — the skip is allowed, never blocking, and
  // the record shows the name was skipped (1) rather than
  // just left blank. A skipped check-in stores memberName "".
  nameSkipped: integer("name_skipped").notNull().default(0),
  // Which staff member logged the check-in (roster name stamp).
  loggedBy: text("logged_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One offline POS sale (see the offline mode note above).
// itemsJson is a JSON array of
// { sku, priceCents, source: "scan" | "manual" } — the SKU is
// the scanned UPC or the description staff typed for an item
// with no UPC. Money is cents throughout; taxCents is 7% of
// the subtotal, rounded to the nearest cent, computed by the
// server at log time so the record and the member's
// confirmation screen always agree.
export const offlineSales = sqliteTable("offline_sales", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  memberIdentifier: text("member_identifier").notNull(),
  memberMethod: text("member_method", {
    enum: ["qr", "barcode", "phone"],
  })
    .notNull()
    .default("phone"),
  memberName: text("member_name").notNull().default(""),
  itemsJson: text("items_json").notNull().default("[]"),
  subtotalCents: integer("subtotal_cents").notNull().default(0),
  taxCents: integer("tax_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull().default(0),
  // Every offline sale starts "unpaid": it is a record to
  // process when systems come back online, never a charge.
  status: text("status", { enum: ["unpaid"] })
    .notNull()
    .default("unpaid"),
  loggedBy: text("logged_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// An RSVP for an event — taken at the front desk in the
// hand-the-phone mode (first name, phone, and how they want to
// be contacted — nothing else is asked), or added against an
// approved idea from its workspace. It hangs off the calendar
// event when there is one, and off the idea otherwise; either
// way it carries the gym so one read can gather a gym's RSVPs.
export const eventRsvps = sqliteTable("event_rsvps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gymId: integer("gym_id")
    .notNull()
    .references(() => gyms.id),
  ideaId: integer("idea_id").references(() => eventIdeas.id),
  gymEventId: integer("gym_event_id").references(() => gymEvents.id),
  firstName: text("first_name").notNull(),
  phone: text("phone").notNull().default(""),
  // Their email, collected when they pick "Email me" as the
  // contact method (the phone is always collected too).
  email: text("email").notNull().default(""),
  contactMethod: text("contact_method", {
    enum: ["call", "text", "email", "whatsapp"],
  })
    .notNull()
    .default("text"),
  addedBy: text("added_by").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
