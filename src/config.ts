/**
 * Where the site sends people, and the one switch that changes the join steps.
 * Every outside link on the site comes from here.
 */

const REPO = "https://github.com/bitMessages/bitMessages";

export const links = {
  repo: REPO,
  license: `${REPO}/blob/main/LICENSE`,
  privacy: `${REPO}/blob/main/PRIVACY.md`,
  issues: `${REPO}/issues`,
  /** The latest GitHub release, with the APK for phones without Google Play. */
  apk: `${REPO}/releases/latest`,
  /** Android testers join this Google group first, then the test track below. */
  testersGroup: "https://groups.google.com/g/bitmessages",
  playOptIn: "https://play.google.com/apps/testing/com.yet1other.bit",
  playStore: "https://play.google.com/store/apps/details?id=com.yet1other.bit",
  testFlight: "https://testflight.apple.com/join/V98KYF3M",
} as const;

/**
 * False while Apple reviews the first external build: the iPhone step then says
 * "Link coming soon" and its TestFlight badge does nothing.
 * Set it to true once the TestFlight link lets people in.
 */
export const TESTFLIGHT_OPEN = false;
