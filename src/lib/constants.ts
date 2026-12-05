export const APP_NAME = "Sport Minute";
export const APP_TAGLINE = "A sport word and whole minutes, summed for the week.";
export const COOKIE = "sport_minute_session";
export const THEME_KEY = "sport-minute-theme";

export const ROLES = ["ADMIN", "STAFF", "USER"] as const;

export const ROLE_LABEL: Record<(typeof ROLES)[number], string> = {
  ADMIN: "Administrator",
  STAFF: "Staff",
  USER: "Member",
};

export const ROLE_BLURB: Record<(typeof ROLES)[number], string> = {
  ADMIN: "Edits roles, deletes users, changes sumEnabled, and runs the lane desk.",
  STAFF: "Reads every lane and can file week sums. Cannot edit roles or delete users.",
  USER: "Logs a sport word and whole minutes, and reads their own filed week sum.",
};
