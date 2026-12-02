/**
 * source
 * Where AppBuilder code and images come from.
 *
 * Defaults point at the CruGlobal-AI fork of the stack. Override with:
 *    AB_GITHUB_ORG      GitHub org to clone repos from (eg CruGlobal)
 *    AB_IMAGE_REGISTRY  Image prefix for service images (eg docker.io/digiserve)
 */
const GITHUB_ORG = process.env.AB_GITHUB_ORG || "CruGlobal-AI";
const IMAGE_REGISTRY = (
   process.env.AB_IMAGE_REGISTRY || "ghcr.io/cruglobal-ai"
).replace(/\/+$/, "");

module.exports = {
   GITHUB_ORG,
   IMAGE_REGISTRY,

   /**
    * @param {string} repo repository name, eg "ab_runtime"
    * @param {string} [auth] optional "token@" prefix for private clones
    * @return {string} https clone url
    */
   gitURL(repo, auth = "") {
      return `https://${auth}github.com/${GITHUB_ORG}/${repo}.git`;
   },

   /**
    * @param {string} name image name, eg "ab-migration-manager"
    * @param {string} tag
    * @return {string} full image reference
    */
   image(name, tag) {
      return `${IMAGE_REGISTRY}/${name}:${tag}`;
   },

   /**
    * Our helper images (ab-code-developer, ab-migration-manager) are only
    * built for linux/amd64, so a pull on an arm64 host (Apple Silicon) fails
    * with "no matching manifest" unless we ask for amd64. Docker Desktop runs
    * them under emulation. Override with AB_IMAGE_PLATFORM (or Docker's own
    * DOCKER_DEFAULT_PLATFORM).
    * @return {string} the platform, eg "linux/amd64"
    */
   platform() {
      const platform =
         process.env.AB_IMAGE_PLATFORM ||
         process.env.DOCKER_DEFAULT_PLATFORM ||
         "linux/amd64";
      // it ends up in shell commands, so only allow platform-like values
      if (!/^[a-z0-9]+\/[a-z0-9]+(\/[a-z0-9]+)?$/i.test(platform)) {
         throw new Error(`Invalid image platform: "${platform}"`);
      }
      return platform;
   },

   /**
    * @return {string} a `--platform` flag for docker/podman pull and run
    */
   platformFlag() {
      return `--platform ${this.platform()}`;
   },
};
