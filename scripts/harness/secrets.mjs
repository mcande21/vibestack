// The one place a made-up secret is built. It is put together at run time, so that no
// key-shaped literal is in the repository (root guide, "Testing"; the secret scan fails on one).

/** A value shaped like a key, which opens nothing. */
export function keyShaped() {
  return ["sb", "secret", "x".repeat(12), "9".repeat(8)].join("_");
}
