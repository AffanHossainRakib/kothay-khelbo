import assert from "node:assert/strict";
import { test } from "node:test";
import { afterLogin, guard, safeNext } from "../../../lib/auth/routes.ts";

const player = { role: "PLAYER" as const, mustChangePassword: false };
const owner = { role: "OWNER" as const, mustChangePassword: false };
const tempAdmin = { role: "ADMIN" as const, mustChangePassword: true };

test("T10 (account): logged-out visitors go to login with next", () => {
  assert.equal(
    guard("/owner/venues", "?page=2", null),
    "/login?next=%2Fowner%2Fvenues%3Fpage%3D2",
  );
  assert.equal(guard("/dashboard", "", null), "/login?next=%2Fdashboard");
  assert.equal(
    guard("/change-password", "", null),
    "/login?next=%2Fchange-password",
  );
  assert.equal(guard("/venues", "", null), null);
  assert.equal(guard("/login", "", null), null);
  // "/ownerx" is not the owner area.
  assert.equal(guard("/ownerx", "", null), null);
});

test("T10 (account): each role stays in its own area", () => {
  assert.equal(guard("/owner", "", player), "/dashboard");
  assert.equal(guard("/admin/users", "", owner), "/owner");
  assert.equal(guard("/dashboard/profile", "", player), null);
  assert.equal(guard("/owner/bookings", "", owner), null);
  assert.equal(guard("/venues", "", owner), null);
});

test("T10 (account): logged-in users skip login, register and change-password", () => {
  assert.equal(guard("/login", "", owner), "/owner");
  assert.equal(guard("/register", "", player), "/dashboard");
  assert.equal(guard("/forgot-password", "", player), "/dashboard");
  assert.equal(guard("/change-password", "", player), "/dashboard");
});

test("T10 (account): a temporary password allows only change-password and public pages", () => {
  assert.equal(guard("/admin", "", tempAdmin), "/change-password");
  assert.equal(guard("/dashboard", "", tempAdmin), "/change-password");
  assert.equal(guard("/login", "", tempAdmin), "/change-password");
  assert.equal(guard("/change-password", "", tempAdmin), null);
  assert.equal(guard("/about", "", tempAdmin), null);
});

test("T10 (account): safeNext keeps only paths on this site", () => {
  assert.equal(safeNext("/venues?area=wari"), "/venues?area=wari");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "venues",
    "",
    null,
    undefined,
  ]) {
    assert.equal(safeNext(bad), null, String(bad));
  }
});

test("T10 (account): after login: forced change, then next, then home", () => {
  assert.equal(afterLogin(tempAdmin, "/admin/users"), "/change-password");
  assert.equal(afterLogin(player, "/venues/abc"), "/venues/abc");
  assert.equal(afterLogin(player, "/owner"), "/dashboard");
  assert.equal(afterLogin(owner, "//evil.com"), "/owner");
  assert.equal(afterLogin(owner, null), "/owner");
});
