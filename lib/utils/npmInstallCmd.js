/**
 * @function npmInstallCmd
 * Build a shell command that installs npm packages without running any
 * dependency lifecycle scripts (preinstall/install/postinstall). Those scripts
 * are the main way a compromised package runs code on a dev machine, so we
 * never let dependencies run them.
 *
 * After the install, the project's OWN postinstall / prepare scripts are run
 * explicitly (only the root package.json, not its dependencies). A project
 * that really needs a dependency's install step opts in from its own
 * postinstall, e.g. "postinstall": "patch-package && npm rebuild cypress".
 *
 * This works whether or not the user has `ignore-scripts=true` in ~/.npmrc.
 *
 * @param {string} [args] extra arguments for `npm install` (flags, packages)
 * @return {string} a `&&` joined shell command
 */
module.exports = function npmInstallCmd(args = "") {
   const install = ["npm install --ignore-scripts --no-fund --no-audit", args]
      .filter(Boolean)
      .join(" ");
   return [
      install,
      "npm run --if-present postinstall",
      "npm run --if-present prepare",
   ].join(" && ");
};

/**
 * Env vars that keep nested npm calls (e.g. a project's own
 * `submoduleNPMInstall` script) from running dependency scripts too.
 * Explicit `npm run <name>` still works with this set.
 */
module.exports.env = { npm_config_ignore_scripts: "true" };
